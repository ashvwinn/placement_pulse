import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
import {
  formatDateShort,
  getDeadlineStatus,
  serializeOpportunity,
} from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function OpportunityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const record = await prisma.opportunity.findUnique({ where: { id } });

  if (!record) {
    notFound();
  }

  const opp = serializeOpportunity(record);
  const dl = getDeadlineStatus(opp.registrationDeadline);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5B6474] hover:text-[#142447]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to drives
      </Link>

      <article className="overflow-hidden rounded-lg border border-[#E2E4E9] bg-white">
        {/* Top Banner */}
        <div className="border-b border-[#E2E4E9] p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded px-2 py-0.5 text-xs font-semibold ${
                    dl.state === "closed"
                      ? "bg-[#F1F2F4] text-[#5B6474]"
                      : dl.state === "closing"
                      ? "bg-[#FEF3C7] text-[#92400E]"
                      : "bg-[#E8F5EF] text-[#15694B]"
                  }`}
                >
                  {dl.label}
                </span>
                {opp.status === "DRAFT" && (
                  <span className="rounded bg-[#FEF3C7] px-2 py-0.5 text-xs font-semibold text-[#92400E]">
                    Draft
                  </span>
                )}
              </div>

              <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#142447] sm:text-3xl">
                {opp.company}
              </h1>
              <p className="mt-1 text-base font-medium text-[#4B5565]">{opp.role}</p>
            </div>

            {opp.applyLink && (
              <a
                href={opp.applyLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#142447] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1E3361]"
              >
                Apply on portal
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>

        {/* Structured Register */}
        <dl className="grid grid-cols-1 divide-y divide-[#E2E4E9] border-b border-[#E2E4E9] sm:grid-cols-2 sm:divide-x">
          <div className="p-5">
            <dt className="text-xs text-[#5B6474]">Compensation</dt>
            <dd className="mt-1 text-base font-bold tabular-nums text-[#142447]">
              {opp.packageText || (opp.packageLpa ? `${opp.packageLpa} LPA` : "Not specified")}
            </dd>
          </div>
          <div className="p-5">
            <dt className="text-xs text-[#5B6474]">Location</dt>
            <dd className="mt-1 text-base font-semibold text-[#142447]">
              {opp.location || "Not specified"}
            </dd>
          </div>
          <div className="p-5">
            <dt className="text-xs text-[#5B6474]">Registration deadline</dt>
            <dd className="mt-1 text-base font-semibold tabular-nums text-[#142447]">
              {formatDateShort(opp.registrationDeadline)}
            </dd>
          </div>
          <div className="p-5">
            <dt className="text-xs text-[#5B6474]">Tentative drive date</dt>
            <dd className="mt-1 text-base font-semibold tabular-nums text-[#142447]">
              {formatDateShort(opp.driveDate)}
            </dd>
          </div>
        </dl>

        {/* Eligibility & Summary */}
        <div className="space-y-6 p-6 sm:p-8">
          <div>
            <h2 className="text-sm font-bold text-[#142447]">Eligibility criteria</h2>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {opp.eligibleBranches.length > 0 ? (
                opp.eligibleBranches.map((b) => (
                  <span
                    key={b}
                    className="rounded border border-[#D4D8E0] bg-[#F7F7F5] px-2.5 py-1 text-xs font-semibold text-[#142447]"
                  >
                    {b}
                  </span>
                ))
              ) : (
                <span className="text-xs text-[#5B6474]">All branches</span>
              )}
            </div>
            <div className="mt-3 flex flex-wrap gap-6 text-sm text-[#3F4858]">
              <span>
                Minimum CGPA:{" "}
                <strong className="font-semibold tabular-nums text-[#142447]">
                  {opp.minCgpa !== null ? opp.minCgpa : "Not specified"}
                </strong>
              </span>
              <span>
                Active backlogs:{" "}
                <strong className="font-semibold text-[#142447]">
                  {opp.maxBacklogs !== null
                    ? opp.maxBacklogs === 0
                      ? "None allowed"
                      : `Up to ${opp.maxBacklogs} allowed`
                    : "Not specified"}
                </strong>
              </span>
            </div>
          </div>

          {opp.summary && (
            <div className="border-t border-[#E2E4E9] pt-6">
              <h2 className="text-sm font-bold text-[#142447]">Role overview</h2>
              <p className="mt-2 max-w-prose text-sm leading-relaxed text-[#3F4858]">
                {opp.summary}
              </p>
            </div>
          )}

          {opp.rawEmail && (
            <div className="border-t border-[#E2E4E9] pt-6">
              <h2 className="text-sm font-bold text-[#142447]">Original placement email</h2>
              <pre className="mt-3 whitespace-pre-wrap rounded-md border border-[#E2E4E9] bg-[#F7F7F5] p-4 font-mono text-xs leading-relaxed text-[#2C3444]">
                {opp.rawEmail}
              </pre>
            </div>
          )}
        </div>
      </article>
    </div>
  );
}
