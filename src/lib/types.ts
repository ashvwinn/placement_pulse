export const BRANCH_OPTIONS = [
  "CSE",
  "IT",
  "AI/DS",
  "ECE",
  "EE",
  "ME",
  "CE",
] as const;

export type BranchCode = (typeof BRANCH_OPTIONS)[number];

export interface OpportunityDTO {
  id: string;
  company: string;
  role: string;
  packageLpa: number | null;
  packageText: string | null;
  eligibleBranches: string[];
  minCgpa: number | null;
  maxBacklogs: number | null;
  registrationDeadline: string | null;
  driveDate: string | null;
  location: string | null;
  applyLink: string | null;
  summary: string | null;
  rawEmail: string | null;
  status: "DRAFT" | "PUBLISHED";
  createdAt: string;
  updatedAt: string;
}

export interface StudentProfile {
  name: string;
  branch: string;
  cgpa: number;
  backlogs: number;
}

export interface EligibilityResult {
  eligible: boolean;
  reasons: string[];
}

export const DEFAULT_STUDENT_PROFILE: StudentProfile = {
  name: "Student",
  branch: "CSE",
  cgpa: 7.5,
  backlogs: 0,
};

export function parseBranches(raw: string | string[] | null | undefined): string[] {
  if (Array.isArray(raw)) return raw.filter(Boolean);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
}

export function serializeOpportunity(record: {
  id: string;
  company: string;
  role: string;
  packageLpa: number | null;
  packageText: string | null;
  eligibleBranches: string;
  minCgpa: number | null;
  maxBacklogs: number | null;
  registrationDeadline: Date | null;
  driveDate: Date | null;
  location: string | null;
  applyLink: string | null;
  summary: string | null;
  rawEmail: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}): OpportunityDTO {
  return {
    id: record.id,
    company: record.company,
    role: record.role,
    packageLpa: record.packageLpa,
    packageText: record.packageText,
    eligibleBranches: parseBranches(record.eligibleBranches),
    minCgpa: record.minCgpa,
    maxBacklogs: record.maxBacklogs,
    registrationDeadline: record.registrationDeadline
      ? record.registrationDeadline.toISOString()
      : null,
    driveDate: record.driveDate ? record.driveDate.toISOString() : null,
    location: record.location,
    applyLink: record.applyLink,
    summary: record.summary,
    rawEmail: record.rawEmail,
    status: record.status === "DRAFT" ? "DRAFT" : "PUBLISHED",
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

export function checkEligibility(
  opp: OpportunityDTO,
  profile: StudentProfile
): EligibilityResult {
  const reasons: string[] = [];

  if (
    opp.eligibleBranches.length > 0 &&
    !opp.eligibleBranches.includes("ALL") &&
    !opp.eligibleBranches.includes(profile.branch)
  ) {
    reasons.push(`Requires ${opp.eligibleBranches.join(", ")}`);
  }

  if (opp.minCgpa !== null && profile.cgpa < opp.minCgpa) {
    reasons.push(`Min ${opp.minCgpa} CGPA required`);
  }

  if (opp.maxBacklogs !== null && profile.backlogs > opp.maxBacklogs) {
    reasons.push(
      opp.maxBacklogs === 0
        ? "No active backlogs allowed"
        : `Max ${opp.maxBacklogs} backlog(s) allowed`
    );
  }

  return {
    eligible: reasons.length === 0,
    reasons,
  };
}

export function getDeadlineStatus(deadlineIso: string | null): {
  label: string;
  state: "open" | "closing" | "closed" | "unknown";
  daysLeft: number | null;
} {
  if (!deadlineIso) {
    return { label: "No deadline listed", state: "unknown", daysLeft: null };
  }
  const now = new Date();
  const deadline = new Date(deadlineIso);
  const diffMs = deadline.getTime() - now.getTime();
  const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffMs < 0) {
    return { label: "Closed", state: "closed", daysLeft };
  }
  if (daysLeft <= 3) {
    return {
      label: daysLeft <= 1 ? "Closes today / tomorrow" : `Closes in ${daysLeft} days`,
      state: "closing",
      daysLeft,
    };
  }
  return { label: `${daysLeft} days left`, state: "open", daysLeft };
}

export function formatDateShort(iso: string | null): string {
  if (!iso) return "TBA";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "TBA";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
