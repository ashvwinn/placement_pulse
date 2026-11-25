"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Loader2,
  Check,
  AlertTriangle,
  Trash2,
  Eye,
  Pencil,
  RotateCcw,
} from "lucide-react";
import { BRANCH_OPTIONS, OpportunityDTO, formatDateShort } from "@/lib/types";
import { SAMPLE_EMAILS } from "@/lib/sample-emails";

interface Props {
  initialOpportunities: OpportunityDTO[];
}

interface FormState {
  id: string | null;
  company: string;
  role: string;
  packageLpa: string;
  packageText: string;
  eligibleBranches: string[];
  minCgpa: string;
  maxBacklogs: string;
  registrationDeadline: string;
  driveDate: string;
  location: string;
  applyLink: string;
  summary: string;
}

const EMPTY_FORM: FormState = {
  id: null,
  company: "",
  role: "",
  packageLpa: "",
  packageText: "",
  eligibleBranches: ["CSE", "IT"],
  minCgpa: "",
  maxBacklogs: "0",
  registrationDeadline: "",
  driveDate: "",
  location: "",
  applyLink: "",
  summary: "",
};

function isoToDateInput(iso: string | null): string {
  if (!iso) return "";
  return iso.slice(0, 10);
}

export function AdminPanel({ initialOpportunities }: Props) {
  const [opportunities, setOpportunities] =
    useState<OpportunityDTO[]>(initialOpportunities);
  const [rawEmail, setRawEmail] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [saving, setSaving] = useState(false);

  const [extractInfo, setExtractInfo] = useState<{
    source: "gemini" | "fallback";
    model?: string;
    warning?: string;
  } | null>(null);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  const refreshOpportunities = async () => {
    const res = await fetch("/api/opportunities?status=ALL");
    if (res.ok) {
      const json = await res.json();
      setOpportunities(json.opportunities || []);
    }
  };

  const handleLoadSample = (sampleId: string) => {
    const sample = SAMPLE_EMAILS.find((s) => s.id === sampleId);
    if (sample) {
      setRawEmail(sample.content);
      setExtractInfo(null);
      setMessage(null);
    }
  };

  const handleExtract = async () => {
    if (!rawEmail.trim()) {
      setMessage({
        type: "error",
        text: "Paste a placement email or pick a sample email before extracting.",
      });
      return;
    }

    setExtracting(true);
    setMessage(null);
    setExtractInfo(null);

    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawEmail }),
      });
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || "Extraction failed");
      }

      const d = json.data;
      setForm({
        id: null,
        company: d.company || "",
        role: d.role || "",
        packageLpa:
          d.packageLpa !== null && d.packageLpa !== undefined
            ? String(d.packageLpa)
            : "",
        packageText: d.packageText || "",
        eligibleBranches: Array.isArray(d.eligibleBranches)
          ? d.eligibleBranches
          : [],
        minCgpa:
          d.minCgpa !== null && d.minCgpa !== undefined ? String(d.minCgpa) : "",
        maxBacklogs:
          d.maxBacklogs !== null && d.maxBacklogs !== undefined
            ? String(d.maxBacklogs)
            : "",
        registrationDeadline: d.registrationDeadline || "",
        driveDate: d.driveDate || "",
        location: d.location || "",
        applyLink: d.applyLink || "",
        summary: d.summary || "",
      });

      setExtractInfo({ source: json.source, model: json.model, warning: json.warning });
      setMessage({
        type: "success",
        text: "Details extracted. Verify the fields on the right, then publish.",
      });
    } catch (err) {
      setMessage({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Could not extract details from this email.",
      });
    } finally {
      setExtracting(false);
    }
  };

  const toggleBranch = (branch: string) => {
    setForm((prev) => ({
      ...prev,
      eligibleBranches: prev.eligibleBranches.includes(branch)
        ? prev.eligibleBranches.filter((b) => b !== branch)
        : [...prev.eligibleBranches, branch],
    }));
  };

  const handleSave = async (status: "PUBLISHED" | "DRAFT") => {
    if (!form.company.trim() || !form.role.trim()) {
      setMessage({
        type: "error",
        text: "Enter both a company name and a role before saving.",
      });
      return;
    }

    setSaving(true);
    setMessage(null);

    try {
      const payload = {
        company: form.company,
        role: form.role,
        packageLpa: form.packageLpa === "" ? null : Number(form.packageLpa),
        packageText: form.packageText || null,
        eligibleBranches: form.eligibleBranches,
        minCgpa: form.minCgpa === "" ? null : Number(form.minCgpa),
        maxBacklogs: form.maxBacklogs === "" ? null : Number(form.maxBacklogs),
        registrationDeadline: form.registrationDeadline || null,
        driveDate: form.driveDate || null,
        location: form.location || null,
        applyLink: form.applyLink || null,
        summary: form.summary || null,
        rawEmail: rawEmail.trim() || null,
        status,
      };

      const isEdit = Boolean(form.id);
      const url = isEdit ? `/api/opportunities/${form.id}` : "/api/opportunities";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Save failed");

      await refreshOpportunities();
      setForm(EMPTY_FORM);
      setRawEmail("");
      setExtractInfo(null);
      setMessage({
        type: "success",
        text:
          status === "PUBLISHED"
            ? `Published ${json.opportunity.company} to the student drives board.`
            : `Saved ${json.opportunity.company} as a draft.`,
      });
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Could not save this drive.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleEditRow = (opp: OpportunityDTO) => {
    setForm({
      id: opp.id,
      company: opp.company,
      role: opp.role,
      packageLpa: opp.packageLpa !== null ? String(opp.packageLpa) : "",
      packageText: opp.packageText || "",
      eligibleBranches: opp.eligibleBranches,
      minCgpa: opp.minCgpa !== null ? String(opp.minCgpa) : "",
      maxBacklogs: opp.maxBacklogs !== null ? String(opp.maxBacklogs) : "",
      registrationDeadline: isoToDateInput(opp.registrationDeadline),
      driveDate: isoToDateInput(opp.driveDate),
      location: opp.location || "",
      applyLink: opp.applyLink || "",
      summary: opp.summary || "",
    });
    setRawEmail(opp.rawEmail || "");
    setExtractInfo(null);
    setMessage({
      type: "success",
      text: `Loaded ${opp.company} for editing.`,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggleStatus = async (opp: OpportunityDTO) => {
    const nextStatus = opp.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    const res = await fetch(`/api/opportunities/${opp.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      await refreshOpportunities();
    }
  };

  const handleDelete = async (opp: OpportunityDTO) => {
    if (!confirm(`Delete ${opp.company} (${opp.role})?`)) return;
    const res = await fetch(`/api/opportunities/${opp.id}`, { method: "DELETE" });
    if (res.ok) {
      await refreshOpportunities();
      if (form.id === opp.id) setForm(EMPTY_FORM);
    }
  };

  return (
    <div className="space-y-8">
      <section className="border-b border-[#E2E4E9] pb-5">
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#142447] sm:text-3xl">
          Import placement email
        </h1>
        <p className="mt-1 text-sm text-[#5B6474]">
          Paste a placement-cell notice, extract structured fields with Gemini, verify the details, and publish to students.
        </p>
      </section>

      {message && (
        <div
          className={`flex items-start gap-2.5 rounded-md border px-4 py-3 text-sm ${
            message.type === "success"
              ? "border-[#15694B]/30 bg-[#E8F5EF] text-[#15694B]"
              : "border-[#B83232]/30 bg-[#FDECEC] text-[#B83232]"
          }`}
        >
          {message.type === "success" ? (
            <Check className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span className="font-medium">{message.text}</span>
        </div>
      )}

      {extractInfo?.warning && (
        <div className="flex items-start gap-2.5 rounded-md border border-[#C87A14]/30 bg-[#FEF7E6] px-4 py-3 text-xs text-[#8A510B]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#C87A14]" />
          <span>{extractInfo.warning}</span>
        </div>
      )}

      {/* Two-step Sequential Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Step 1: Paste Email */}
        <section className="lg:col-span-5 flex flex-col rounded-lg border border-[#E2E4E9] bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-[#142447]">
              1. Paste email text
            </h2>
            <span className="text-xs text-[#5B6474]">
              {extractInfo
                ? extractInfo.source === "gemini"
                  ? `Parsed with ${extractInfo.model || "Gemini 3.5 Flash"}`
                  : "Parsed with fallback"
                : "Gemini 3.5 Flash"}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-[#5B6474] mr-1">Try sample:</span>
            {SAMPLE_EMAILS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => handleLoadSample(s.id)}
                className="rounded border border-[#D4D8E0] bg-[#F7F7F5] px-2.5 py-1 text-xs font-medium text-[#142447] hover:border-[#142447] hover:bg-white"
              >
                {s.id === "accenture"
                  ? "Accenture"
                  : s.id === "metacube"
                  ? "Metacube"
                  : "Wipro"}
              </button>
            ))}
          </div>

          <textarea
            value={rawEmail}
            onChange={(e) => setRawEmail(e.target.value)}
            rows={16}
            placeholder="Paste the placement notice email here..."
            className="mt-3 w-full flex-1 rounded-md border border-[#E2E4E9] bg-[#F7F7F5] p-3 font-mono text-xs leading-relaxed text-[#142447] placeholder:text-[#7A8394] focus:border-[#142447] focus:bg-white focus:outline-none"
          />

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={handleExtract}
              disabled={extracting || !rawEmail.trim()}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#142447] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E3361] disabled:opacity-50"
            >
              {extracting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              {extracting ? "Extracting..." : "Extract details"}
            </button>
          </div>
        </section>

        {/* Step 2: Review & Publish */}
        <section className="lg:col-span-7 rounded-lg border border-[#E2E4E9] bg-white p-5">
          <div className="flex items-center justify-between border-b border-[#E2E4E9] pb-3.5">
            <h2 className="font-display text-sm font-bold text-[#142447]">
              2. Review and publish {form.id ? "(editing existing drive)" : ""}
            </h2>
            <button
              type="button"
              onClick={() => {
                setForm(EMPTY_FORM);
                setExtractInfo(null);
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#5B6474] hover:text-[#142447]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear form
            </button>
          </div>

          <div className="mt-4 space-y-5">
            {/* Group A: Role & Pay */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-[#3F4858]">Company</span>
                <input
                  type="text"
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  placeholder="Accenture"
                  className="rounded-md border border-[#D4D8E0] px-3 py-1.5 text-sm text-[#142447] focus:border-[#142447] focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-[#3F4858]">Role</span>
                <input
                  type="text"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  placeholder="Associate Software Engineer"
                  className="rounded-md border border-[#D4D8E0] px-3 py-1.5 text-sm text-[#142447] focus:border-[#142447] focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-[#3F4858]">Package (LPA)</span>
                <input
                  type="number"
                  step="0.1"
                  value={form.packageLpa}
                  onChange={(e) => setForm({ ...form, packageLpa: e.target.value })}
                  placeholder="6.5"
                  className="rounded-md border border-[#D4D8E0] px-3 py-1.5 text-sm tabular-nums text-[#142447] focus:border-[#142447] focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-[#3F4858]">Package note</span>
                <input
                  type="text"
                  value={form.packageText}
                  onChange={(e) => setForm({ ...form, packageText: e.target.value })}
                  placeholder="6.5 LPA + 20k/mo internship"
                  className="rounded-md border border-[#D4D8E0] px-3 py-1.5 text-sm text-[#142447] focus:border-[#142447] focus:outline-none"
                />
              </label>
            </div>

            {/* Group B: Eligibility */}
            <div className="border-t border-[#E2E4E9] pt-4 space-y-3.5">
              <div>
                <span className="text-xs font-medium text-[#3F4858]">Eligible branches</span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {BRANCH_OPTIONS.map((b) => {
                    const active = form.eligibleBranches.includes(b);
                    return (
                      <button
                        key={b}
                        type="button"
                        onClick={() => toggleBranch(b)}
                        className={`rounded border px-2.5 py-1 text-xs font-semibold transition-colors ${
                          active
                            ? "border-[#142447] bg-[#142447] text-white"
                            : "border-[#D4D8E0] bg-[#F7F7F5] text-[#4B5565] hover:border-[#142447]"
                        }`}
                      >
                        {b}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-[#3F4858]">Minimum CGPA</span>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={form.minCgpa}
                    onChange={(e) => setForm({ ...form, minCgpa: e.target.value })}
                    placeholder="7.0"
                    className="rounded-md border border-[#D4D8E0] px-3 py-1.5 text-sm tabular-nums text-[#142447] focus:border-[#142447] focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-[#3F4858]">Max active backlogs</span>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    value={form.maxBacklogs}
                    onChange={(e) => setForm({ ...form, maxBacklogs: e.target.value })}
                    placeholder="0"
                    className="rounded-md border border-[#D4D8E0] px-3 py-1.5 text-sm tabular-nums text-[#142447] focus:border-[#142447] focus:outline-none"
                  />
                </label>
              </div>
            </div>

            {/* Group C: Schedule & Link */}
            <div className="border-t border-[#E2E4E9] pt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-[#3F4858]">Registration deadline</span>
                <input
                  type="date"
                  value={form.registrationDeadline}
                  onChange={(e) =>
                    setForm({ ...form, registrationDeadline: e.target.value })
                  }
                  className="rounded-md border border-[#D4D8E0] px-3 py-1.5 text-sm tabular-nums text-[#142447] focus:border-[#142447] focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-[#3F4858]">Tentative drive date</span>
                <input
                  type="date"
                  value={form.driveDate}
                  onChange={(e) => setForm({ ...form, driveDate: e.target.value })}
                  className="rounded-md border border-[#D4D8E0] px-3 py-1.5 text-sm tabular-nums text-[#142447] focus:border-[#142447] focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-[#3F4858]">Location</span>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="Jaipur / Bengaluru"
                  className="rounded-md border border-[#D4D8E0] px-3 py-1.5 text-sm text-[#142447] focus:border-[#142447] focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-[#3F4858]">Registration link</span>
                <input
                  type="url"
                  value={form.applyLink}
                  onChange={(e) => setForm({ ...form, applyLink: e.target.value })}
                  placeholder="https://..."
                  className="rounded-md border border-[#D4D8E0] px-3 py-1.5 text-sm text-[#142447] focus:border-[#142447] focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="text-xs font-medium text-[#3F4858]">Summary</span>
                <textarea
                  rows={2}
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  placeholder="Brief overview of role and selection rounds..."
                  className="rounded-md border border-[#D4D8E0] px-3 py-1.5 text-sm text-[#142447] focus:border-[#142447] focus:outline-none"
                />
              </label>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E2E4E9] pt-4">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave("DRAFT")}
              className="rounded-md border border-[#D4D8E0] bg-white px-4 py-2 text-xs font-semibold text-[#142447] hover:bg-[#F7F7F5] disabled:opacity-50"
            >
              Save draft
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave("PUBLISHED")}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#15694B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#11543C] disabled:opacity-50"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {form.id ? "Save and publish" : "Publish drive"}
            </button>
          </div>
        </section>
      </div>

      {/* Manage Drives Ledger */}
      <section className="overflow-hidden rounded-lg border border-[#E2E4E9] bg-white">
        <div className="border-b border-[#E2E4E9] px-5 py-3.5 flex items-center justify-between">
          <h2 className="font-display text-sm font-bold text-[#142447]">
            All drives ({opportunities.length})
          </h2>
          <span className="text-xs text-[#5B6474]">Click a status to toggle draft or published</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E2E4E9] bg-[#FAFAFA] text-xs font-semibold text-[#5B6474]">
              <tr>
                <th className="px-5 py-2.5">Company and role</th>
                <th className="px-4 py-2.5">Package</th>
                <th className="px-4 py-2.5">Branches</th>
                <th className="px-4 py-2.5">Deadline</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-5 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E4E9]">
              {opportunities.map((opp) => (
                <tr key={opp.id} className="hover:bg-[#FAFBFD]">
                  <td className="px-5 py-3">
                    <div className="font-semibold text-[#142447]">{opp.company}</div>
                    <div className="text-xs text-[#5B6474]">{opp.role}</div>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold tabular-nums text-[#142447]">
                    {opp.packageLpa ? `${opp.packageLpa} LPA` : "TBA"}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#5B6474]">
                    {opp.eligibleBranches.join(", ") || "All"}
                  </td>
                  <td className="px-4 py-3 text-xs tabular-nums text-[#5B6474]">
                    {formatDateShort(opp.registrationDeadline)}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(opp)}
                      className={`rounded px-2 py-0.5 text-xs font-semibold ${
                        opp.status === "PUBLISHED"
                          ? "bg-[#E8F5EF] text-[#15694B] hover:bg-[#D5EDE1]"
                          : "bg-[#FEF3C7] text-[#92400E] hover:bg-[#FDE68A]"
                      }`}
                    >
                      {opp.status === "PUBLISHED" ? "Published" : "Draft"}
                    </button>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/opportunities/${opp.id}`}
                        className="rounded p-1.5 text-[#5B6474] hover:bg-[#F1F2F4] hover:text-[#142447]"
                        title="View drive"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleEditRow(opp)}
                        className="rounded p-1.5 text-[#5B6474] hover:bg-[#F1F2F4] hover:text-[#142447]"
                        title="Edit drive"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(opp)}
                        className="rounded p-1.5 text-[#5B6474] hover:bg-[#FDECEC] hover:text-[#B83232]"
                        title="Delete drive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {opportunities.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-xs text-[#5B6474]">
                    No drives recorded yet. Paste a placement email above to create the first entry.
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
