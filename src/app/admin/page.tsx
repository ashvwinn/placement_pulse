import { prisma } from "@/lib/prisma";
import { serializeOpportunity } from "@/lib/types";
import { AdminPanel } from "@/components/AdminPanel";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const records = await prisma.opportunity.findMany({
    orderBy: { createdAt: "desc" },
  });

  const opportunities = records.map(serializeOpportunity);

  return <AdminPanel initialOpportunities={opportunities} />;
}
