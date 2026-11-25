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

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const record = await prisma.opportunity.findUnique({ where: { id } });
    if (!record) {
      return NextResponse.json({ error: "Opportunity not found." }, { status: 404 });
    }
    return NextResponse.json({ opportunity: serializeOpportunity(record) });
  } catch (error) {
    console.error("GET /api/opportunities/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch opportunity." }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();

    const data: Record<string, unknown> = {};
    if (typeof body.company === "string") data.company = body.company.trim();
    if (typeof body.role === "string") data.role = body.role.trim();
    if ("packageLpa" in body) data.packageLpa = parseNumberOrNull(body.packageLpa);
    if ("packageText" in body)
      data.packageText = typeof body.packageText === "string" ? body.packageText.trim() || null : null;
    if ("eligibleBranches" in body)
      data.eligibleBranches = JSON.stringify(parseBranches(body.eligibleBranches));
    if ("minCgpa" in body) data.minCgpa = parseNumberOrNull(body.minCgpa);
    if ("maxBacklogs" in body) {
      data.maxBacklogs =
        body.maxBacklogs === null || body.maxBacklogs === undefined || body.maxBacklogs === ""
          ? null
          : Math.max(0, Math.floor(Number(body.maxBacklogs)));
    }
    if ("registrationDeadline" in body)
      data.registrationDeadline = parseDateOrNull(body.registrationDeadline);
    if ("driveDate" in body) data.driveDate = parseDateOrNull(body.driveDate);
    if ("location" in body)
      data.location = typeof body.location === "string" ? body.location.trim() || null : null;
    if ("applyLink" in body)
      data.applyLink = typeof body.applyLink === "string" ? body.applyLink.trim() || null : null;
    if ("summary" in body)
      data.summary = typeof body.summary === "string" ? body.summary.trim() || null : null;
    if ("rawEmail" in body)
      data.rawEmail = typeof body.rawEmail === "string" ? body.rawEmail.trim() || null : null;
    if (body.status === "DRAFT" || body.status === "PUBLISHED") data.status = body.status;

    const updated = await prisma.opportunity.update({
      where: { id },
      data,
    });

    return NextResponse.json({ opportunity: serializeOpportunity(updated) });
  } catch (error) {
    console.error("PATCH /api/opportunities/[id] error:", error);
    return NextResponse.json({ error: "Failed to update opportunity." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.opportunity.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/opportunities/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete opportunity." }, { status: 500 });
  }
}
