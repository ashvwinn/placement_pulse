"use client";

import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { formatDateShort } from "@/lib/types";

export interface AnalyticsData {
  summary: {
    totalDrives: number;
    openDrives: number;
    avgPackageLpa: number;
    highestPackageLpa: number;
    draftCount: number;
  };
  drivesByBranch: Array<{ branch: string; count: number }>;
  packageDistribution: Array<{ range: string; count: number }>;
  topCompanies: Array<{
    id: string;
    company: string;
    role: string;
    packageLpa: number | null;
    location: string | null;
    deadline: string | null;
  }>;
}

export function AnalyticsDashboard({ data }: { data: AnalyticsData }) {
  const { summary, drivesByBranch, packageDistribution, topCompanies } = data;

  return (
    <div className="space-y-6">
      <section className="border-b border-[#E2E4E9] pb-5">
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#142447] sm:text-3xl">
          Placement analytics
        </h1>
        <p className="mt-1 text-sm text-[#5B6474]">
          Hiring volume, branch demand, and compensation benchmarks across published campus drives.
        </p>
      </section>

      {/* Unified Horizontal Stat Register */}
      <section className="grid grid-cols-2 divide-y divide-[#E2E4E9] overflow-hidden rounded-lg border border-[#E2E4E9] bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div className="p-5">
          <div className="text-xs font-medium text-[#5B6474]">Published drives</div>
          <div className="mt-1 font-display text-3xl font-extrabold tabular-nums text-[#142447]">
            {summary.totalDrives}
          </div>
          <div className="mt-1 text-xs text-[#5B6474]">
            {summary.draftCount} draft{summary.draftCount === 1 ? "" : "s"} in review
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-[#5B6474]">Open for registration</div>
          <div className="mt-1 font-display text-3xl font-extrabold tabular-nums text-[#15694B]">
            {summary.openDrives}
          </div>
          <div className="mt-1 text-xs text-[#5B6474]">Active deadlines</div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-[#5B6474]">Average package</div>
          <div className="mt-1 font-display text-3xl font-extrabold tabular-nums text-[#142447]">
            {summary.avgPackageLpa ? `${summary.avgPackageLpa}` : "—"}
            {summary.avgPackageLpa ? (
              <span className="ml-1 text-sm font-semibold text-[#5B6474]">LPA</span>
            ) : null}
          </div>
          <div className="mt-1 text-xs text-[#5B6474]">Mean across published roles</div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-[#5B6474]">Highest package</div>
          <div className="mt-1 font-display text-3xl font-extrabold tabular-nums text-[#C87A14]">
            {summary.highestPackageLpa ? `${summary.highestPackageLpa}` : "—"}
            {summary.highestPackageLpa ? (
              <span className="ml-1 text-sm font-semibold text-[#5B6474]">LPA</span>
            ) : null}
          </div>
          <div className="mt-1 text-xs text-[#5B6474]">Top campus offer</div>
        </div>
      </section>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-[#E2E4E9] bg-white p-5">
          <h2 className="font-display text-sm font-bold text-[#142447]">
            Eligible drives by branch
          </h2>
          <p className="mt-0.5 text-xs text-[#5B6474]">
            How many published drives each engineering branch can sit for
          </p>
          <div className="mt-5 h-64 w-full">
            {drivesByBranch.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={drivesByBranch}
                  margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E4E9" vertical={false} />
                  <XAxis
                    dataKey="branch"
                    tick={{ fontSize: 12, fill: "#4B5565" }}
                    axisLine={{ stroke: "#E2E4E9" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 12, fill: "#5B6474" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "#F2F5FA" }}
                    contentStyle={{
                      borderColor: "#E2E4E9",
                      borderRadius: "6px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="count" name="Drives" fill="#142447" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-[#5B6474]">
                No branch data available yet
              </div>
            )}
          </div>
        </section>

        <section className="rounded-lg border border-[#E2E4E9] bg-white p-5">
          <h2 className="font-display text-sm font-bold text-[#142447]">
            Package distribution
          </h2>
          <p className="mt-0.5 text-xs text-[#5B6474]">
            Published companies grouped by CTC bracket
          </p>
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={packageDistribution}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E4E9" vertical={false} />
                <XAxis
                  dataKey="range"
                  tick={{ fontSize: 12, fill: "#4B5565" }}
                  axisLine={{ stroke: "#E2E4E9" }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: "#5B6474" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "#FEF7E6" }}
                  contentStyle={{
                    borderColor: "#E2E4E9",
                    borderRadius: "6px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count" name="Companies" fill="#C87A14" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Ranked Top Offers */}
      <section className="overflow-hidden rounded-lg border border-[#E2E4E9] bg-white">
        <div className="border-b border-[#E2E4E9] px-5 py-3.5">
          <h2 className="font-display text-sm font-bold text-[#142447]">
            Highest packages on campus
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E2E4E9] bg-[#FAFAFA] text-xs font-semibold text-[#5B6474]">
              <tr>
                <th className="px-5 py-2.5">Company</th>
                <th className="px-4 py-2.5">Role</th>
                <th className="px-4 py-2.5">Location</th>
                <th className="px-4 py-2.5">Deadline</th>
                <th className="px-5 py-2.5 text-right">Package</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E4E9]">
              {topCompanies.map((c) => (
                <tr key={c.id} className="hover:bg-[#FAFBFD]">
                  <td className="px-5 py-3 font-semibold text-[#142447]">
                    <Link href={`/opportunities/${c.id}`} className="hover:underline">
                      {c.company}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-[#3F4858]">{c.role}</td>
                  <td className="px-4 py-3 text-xs text-[#5B6474]">
                    {c.location || "TBA"}
                  </td>
                  <td className="px-4 py-3 text-xs tabular-nums text-[#5B6474]">
                    {formatDateShort(c.deadline)}
                  </td>
                  <td className="px-5 py-3 text-right font-display font-bold tabular-nums text-[#142447]">
                    {c.packageLpa ? `${c.packageLpa} LPA` : "TBA"}
                  </td>
                </tr>
              ))}
              {topCompanies.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-xs text-[#5B6474]">
                    No published opportunities with package data yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
