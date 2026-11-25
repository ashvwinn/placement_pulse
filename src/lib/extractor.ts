import { GoogleGenAI, Type } from "@google/genai";
import { BRANCH_OPTIONS } from "./types";

export interface ExtractedOpportunity {
  company: string;
  role: string;
  packageLpa: number | null;
  packageText: string | null;
  eligibleBranches: string[];
  minCgpa: number | null;
  maxBacklogs: number | null;
  registrationDeadline: string | null; // YYYY-MM-DD
  driveDate: string | null; // YYYY-MM-DD
  location: string | null;
  applyLink: string | null;
  summary: string | null;
}

export interface ExtractionResponse {
  data: ExtractedOpportunity;
  source: "gemini" | "fallback";
  model?: string;
  warning?: string;
}

const VALID_BRANCHES = new Set<string>(BRANCH_OPTIONS);

function normalizeBranches(branches: string[] | undefined): string[] {
  if (!branches || !Array.isArray(branches)) return [];
  const mapped = branches
    .map((b) => b.trim().toUpperCase())
    .map((b) => {
      if (b.includes("AI") || b.includes("DS") || b.includes("DATA")) return "AI/DS";
      if (b.includes("CS") || b.includes("COMP")) return "CSE";
      if (b === "IT" || b.includes("INFO")) return "IT";
      if (b.includes("ECE") || b.includes("ELECTRONICS")) return "ECE";
      if (b === "EE" || b.includes("ELECTRICAL")) return "EE";
      if (b === "ME" || b.includes("MECH")) return "ME";
      if (b === "CE" || b.includes("CIVIL")) return "CE";
      return b;
    })
    .filter((b) => VALID_BRANCHES.has(b));

  return Array.from(new Set(mapped));
}

function fallbackExtract(rawEmail: string): ExtractedOpportunity {
  const text = rawEmail.trim();

  // Company
  const companyMatch =
    text.match(/(?:Company|Organization)\s*[:\-]\s*([^\n]+)/i) ||
    text.match(/Subject\s*[:\-].*?[–\-:]\s*([A-Z][A-Za-z0-9 &().]+?)(?:\s*\(|\s*\||\n|$)/i);
  const company = companyMatch ? companyMatch[1].trim() : "Unknown Company";

  // Role
  const roleMatch = text.match(/(?:Job\s*Role|Role|Position|Profile)\s*[:\-]\s*([^\n]+)/i);
  const role = roleMatch ? roleMatch[1].trim() : "Software Engineer";

  // Package
  const pkgLineMatch = text.match(/(?:CTC|Package|Compensation|Salary)[^\n:]*[:\-]\s*([^\n]+)/i);
  const packageText = pkgLineMatch ? pkgLineMatch[1].trim() : null;
  const lpaMatch = (packageText || text).match(/(\d+(?:\.\d+)?)\s*LPA/i);
  const packageLpa = lpaMatch ? parseFloat(lpaMatch[1]) : null;

  // Branches
  const foundBranches: string[] = [];
  if (/\bCSE\b|Computer Science/i.test(text)) foundBranches.push("CSE");
  if (/\bIT\b|Information Technology/i.test(text)) foundBranches.push("IT");
  if (/\bAI\/?DS\b|Artificial Intelligence|Data Science/i.test(text)) foundBranches.push("AI/DS");
  if (/\bECE\b|Electronics/i.test(text)) foundBranches.push("ECE");
  if (/\bEE\b|Electrical/i.test(text)) foundBranches.push("EE");
  if (/\bME\b|Mechanical/i.test(text)) foundBranches.push("ME");
  if (/\bCE\b|Civil/i.test(text)) foundBranches.push("CE");

  // CGPA
  const cgpaMatch = text.match(/(\d(?:\.\d+)?)\s*CGPA/i) || text.match(/CGPA\s*[:\-]?\s*(\d(?:\.\d+)?)/i);
  const minCgpa = cgpaMatch ? parseFloat(cgpaMatch[1]) : null;

  // Backlogs
  let maxBacklogs: number | null = null;
  if (/no\s+(?:active\s+)?backlogs?|zero\s+backlogs?|0\s+(?:active\s+)?backlogs?/i.test(text)) {
    maxBacklogs = 0;
  } else {
    const backlogMatch = text.match(/(?:max(?:imum)?|up\s*to)\s*(\d+)\s*(?:active\s+)?backlogs?/i);
    if (backlogMatch) maxBacklogs = parseInt(backlogMatch[1], 10);
  }

  // Dates (YYYY-MM-DD)
  const deadlineMatch = text.match(
    /(?:Registration\s*Deadline|Last\s*Date(?:\s*to\s*(?:Apply|Register))?|Deadline[^\n:]*)\s*[:\-]\s*(\d{4}-\d{2}-\d{2})/i
  );
  const driveMatch = text.match(
    /(?:Drive\s*Date|Assessment\s*Date|Interview\s*Date|Tentative\s*Drive\s*Date)\s*[:\-]\s*(\d{4}-\d{2}-\d{2})/i
  );

  // Location
  const locMatch = text.match(/(?:Job\s*Location|Location)\s*[:\-]\s*([^\n]+)/i);
  const location = locMatch ? locMatch[1].trim() : null;

  // Link
  const linkMatch = text.match(/https?:\/\/[^\s)>\]]+/i);
  const applyLink = linkMatch ? linkMatch[0].trim() : null;

  // Summary
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 25 && !/^Subject:/i.test(l) && !/^Dear/i.test(l));
  const summary = lines.slice(0, 2).join(" ").slice(0, 240) || null;

  return {
    company,
    role,
    packageLpa,
    packageText,
    eligibleBranches: foundBranches,
    minCgpa,
    maxBacklogs,
    registrationDeadline: deadlineMatch ? deadlineMatch[1] : null,
    driveDate: driveMatch ? driveMatch[1] : null,
    location,
    applyLink,
    summary,
  };
}

export async function extractPlacementEmail(
  rawEmail: string
): Promise<ExtractionResponse> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    return {
      data: fallbackExtract(rawEmail),
      source: "fallback",
      warning:
        "GEMINI_API_KEY is not set in .env. Used the built-in rule-based parser instead. Add a free Gemini API key to .env for full AI extraction.",
    };
  }

  const candidateModels = [
    process.env.GEMINI_MODEL?.trim(),
    "gemini-3.5-flash",
    "gemini-3.5-flash-lite",
  ].filter((m, idx, arr): m is string => Boolean(m) && arr.indexOf(m) === idx);

  const ai = new GoogleGenAI({ apiKey });
  const today = new Date().toISOString().slice(0, 10);
  let lastError: unknown = null;

  for (const model of candidateModels) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: `You are an information extraction assistant for Poornima University's Placement Cell.
Today's date is ${today}.
Extract structured campus placement drive details from the email below.
- For eligibleBranches, use only standard codes from: CSE, IT, AI/DS, ECE, EE, ME, CE.
- For dates (registrationDeadline, driveDate), return ISO date format YYYY-MM-DD (or null if not mentioned).
- For packageLpa, return the primary numeric CTC in LPA (e.g., 6.5) or null.
- For summary, write a concise 1-2 sentence overview of the role and selection process.

Email:
"""
${rawEmail}
"""`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              company: { type: Type.STRING },
              role: { type: Type.STRING },
              packageLpa: { type: Type.NUMBER, nullable: true },
              packageText: { type: Type.STRING, nullable: true },
              eligibleBranches: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              minCgpa: { type: Type.NUMBER, nullable: true },
              maxBacklogs: { type: Type.INTEGER, nullable: true },
              registrationDeadline: { type: Type.STRING, nullable: true },
              driveDate: { type: Type.STRING, nullable: true },
              location: { type: Type.STRING, nullable: true },
              applyLink: { type: Type.STRING, nullable: true },
              summary: { type: Type.STRING, nullable: true },
            },
            required: ["company", "role", "eligibleBranches"],
          },
        },
      });

      const rawText = response.text;
      if (!rawText) {
        throw new Error(`Empty response from ${model}`);
      }

      const parsed = JSON.parse(rawText) as Partial<ExtractedOpportunity>;

      return {
        data: {
          company: parsed.company?.trim() || "Unknown Company",
          role: parsed.role?.trim() || "Software Engineer",
          packageLpa:
            typeof parsed.packageLpa === "number" ? parsed.packageLpa : null,
          packageText: parsed.packageText ?? null,
          eligibleBranches: normalizeBranches(parsed.eligibleBranches),
          minCgpa: typeof parsed.minCgpa === "number" ? parsed.minCgpa : null,
          maxBacklogs:
            typeof parsed.maxBacklogs === "number" ? parsed.maxBacklogs : null,
          registrationDeadline: parsed.registrationDeadline ?? null,
          driveDate: parsed.driveDate ?? null,
          location: parsed.location ?? null,
          applyLink: parsed.applyLink ?? null,
          summary: parsed.summary ?? null,
        },
        source: "gemini",
        model,
      };
    } catch (err) {
      lastError = err;
      console.error(`Gemini extraction error (${model}):`, err);
    }
  }

  console.error("All Gemini models failed:", lastError);
  return {
    data: fallbackExtract(rawEmail),
    source: "fallback",
    warning:
      "Gemini API call failed (check your GEMINI_API_KEY or quota). Fell back to the built-in parser.",
  };
}
