import { prisma } from "@/lib/prisma";
import { serializeOpportunity } from "@/lib/types";
import { StudentDashboard } from "@/components/StudentDashboard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const records = await prisma.opportunity.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ registrationDeadline: "asc" }, { createdAt: "desc" }],
  });

  const opportunities = records.map(serializeOpportunity);

  return <StudentDashboard initialOpportunities={opportunities} />;
}
