import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseBranches, serializeOpportunity } from "@/lib/types";

function parseDateOrNull(val: unknown): Date | null {
  if (!val || typeof val !== "string") return null;
  const trimmed = val.trim();
  if (!trimmed) return null;
  const d = new Date(trimmed.length === 10 ? `${trimmed}T23:59:00.000Z` : trimmed);
  return Number.isNaN(d.getTime()) ? null : d;
}

function parseNumberOrNull(val: unknown): number | null {
  if (val === null || val === undefined || val === "") return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const statusParam = searchParams.get("status") || "PUBLISHED";
    const search = (searchParams.get("search") || "").trim().toLowerCase();
    const branch = (searchParams.get("branch") || "").trim();
    const minPackageParam = searchParams.get("minPackage");
    const minPackage = minPackageParam ? Number(minPackageParam) : null;

    const where =
      statusParam === "ALL" ? {} : { status: statusParam === "DRAFT" ? "DRAFT" : "PUBLISHED" };

    const records = await prisma.opportunity.findMany({
      where,
      orderBy: [{ registrationDeadline: "asc" }, { createdAt: "desc" }],
    });

    let items = records.map(serializeOpportunity);

    if (search) {
      items = items.filter(
        (o) =>
          o.company.toLowerCase().includes(search) ||
          o.role.toLowerCase().includes(search) ||
          (o.location && o.location.toLowerCase().includes(search)) ||
          (o.summary && o.summary.toLowerCase().includes(search))
      );
    }

    if (branch && branch !== "ALL") {
      items = items.filter((o) => o.eligibleBranches.includes(branch));
    }

    if (minPackage !== null && Number.isFinite(minPackage) && minPackage > 0) {
      items = items.filter((o) => o.packageLpa !== null && o.packageLpa >= minPackage);
    }

    return NextResponse.json({ opportunities: items });
  } catch (error) {
    console.error("GET /api/opportunities error:", error);
    return NextResponse.json(
      { error: "Failed to load opportunities." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const company = typeof body.company === "string" ? body.company.trim() : "";
    const role = typeof body.role === "string" ? body.role.trim() : "";

    if (!company || !role) {
      return NextResponse.json(
        { error: "Company and Role are required." },
        { status: 400 }
      );
    }

    const branches = parseBranches(body.eligibleBranches);
    const status = body.status === "DRAFT" ? "DRAFT" : "PUBLISHED";

    const created = await prisma.opportunity.create({
      data: {
        company,
        role,
        packageLpa: parseNumberOrNull(body.packageLpa),
        packageText: typeof body.packageText === "string" ? body.packageText.trim() || null : null,
        eligibleBranches: JSON.stringify(branches),
        minCgpa: parseNumberOrNull(body.minCgpa),
        maxBacklogs:
          body.maxBacklogs === null || body.maxBacklogs === undefined || body.maxBacklogs === ""
            ? null
            : Math.max(0, Math.floor(Number(body.maxBacklogs))),
        registrationDeadline: parseDateOrNull(body.registrationDeadline),
        driveDate: parseDateOrNull(body.driveDate),
        location: typeof body.location === "string" ? body.location.trim() || null : null,
        applyLink: typeof body.applyLink === "string" ? body.applyLink.trim() || null : null,
        summary: typeof body.summary === "string" ? body.summary.trim() || null : null,
        rawEmail: typeof body.rawEmail === "string" ? body.rawEmail.trim() || null : null,
        status,
      },
    });

    return NextResponse.json(
      { opportunity: serializeOpportunity(created) },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/opportunities error:", error);
    return NextResponse.json(
      { error: "Failed to create opportunity." },
      { status: 500 }
    );
  }
}
