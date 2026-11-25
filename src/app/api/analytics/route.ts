import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { BRANCH_OPTIONS, serializeOpportunity } from "@/lib/types";

export async function GET() {
  try {
    const allRecords = await prisma.opportunity.findMany({
      orderBy: { createdAt: "desc" },
    });

    const all = allRecords.map(serializeOpportunity);
    const published = all.filter((o) => o.status === "PUBLISHED");
    const draftCount = all.length - published.length;

    const now = Date.now();
    const openDrives = published.filter(
      (o) => !o.registrationDeadline || new Date(o.registrationDeadline).getTime() >= now
    ).length;

    const packages = published
      .map((o) => o.packageLpa)
      .filter((p): p is number => typeof p === "number" && p > 0);

    const avgPackageLpa =
      packages.length > 0
        ? Number((packages.reduce((a, b) => a + b, 0) / packages.length).toFixed(2))
        : 0;

    const highestPackageLpa = packages.length > 0 ? Math.max(...packages) : 0;

    // Drives by branch
    const branchCounts: Record<string, number> = {};
    for (const b of BRANCH_OPTIONS) branchCounts[b] = 0;
    for (const opp of published) {
      for (const b of opp.eligibleBranches) {
        branchCounts[b] = (branchCounts[b] || 0) + 1;
      }
    }
    const drivesByBranch = Object.entries(branchCounts)
      .map(([branch, count]) => ({ branch, count }))
      .filter((item) => item.count > 0);

    // Package distribution buckets
    const buckets = [
      { range: "< 4 LPA", min: 0, max: 4, count: 0 },
      { range: "4 - 7 LPA", min: 4, max: 7, count: 0 },
      { range: "7 - 12 LPA", min: 7, max: 12, count: 0 },
      { range: "12+ LPA", min: 12, max: Infinity, count: 0 },
    ];
    for (const pkg of packages) {
      const bucket = buckets.find((b) => pkg >= b.min && pkg < b.max);
      if (bucket) bucket.count += 1;
    }
    const packageDistribution = buckets.map(({ range, count }) => ({ range, count }));

    // Top companies by package
    const topCompanies = [...published]
      .filter((o) => o.packageLpa !== null)
      .sort((a, b) => (b.packageLpa || 0) - (a.packageLpa || 0))
      .slice(0, 6)
      .map((o) => ({
        id: o.id,
        company: o.company,
        role: o.role,
        packageLpa: o.packageLpa,
        location: o.location,
        deadline: o.registrationDeadline,
      }));

    return NextResponse.json({
      summary: {
        totalDrives: published.length,
        openDrives,
        avgPackageLpa,
        highestPackageLpa,
        draftCount,
      },
      drivesByBranch,
      packageDistribution,
      topCompanies,
    });
  } catch (error) {
    console.error("GET /api/analytics error:", error);
    return NextResponse.json({ error: "Failed to load analytics." }, { status: 500 });
  }
}
