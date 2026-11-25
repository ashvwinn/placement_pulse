"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Check,
  X,
  ExternalLink,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  FileText,
} from "lucide-react";
import {
  BRANCH_OPTIONS,
  DEFAULT_STUDENT_PROFILE,
  OpportunityDTO,
  StudentProfile,
  checkEligibility,
  formatDateShort,
  getDeadlineStatus,
} from "@/lib/types";

const PROFILE_STORAGE_KEY = "placementpulse_student_profile_v1";

interface Props {
  initialOpportunities: OpportunityDTO[];
}

export function StudentDashboard({ initialOpportunities }: Props) {
  const [opportunities] = useState<OpportunityDTO[]>(initialOpportunities);
  const [profile, setProfile] = useState<StudentProfile>(DEFAULT_STUDENT_PROFILE);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [draftProfile, setDraftProfile] = useState<StudentProfile>(DEFAULT_STUDENT_PROFILE);

  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("ALL");
  const [minPackage, setMinPackage] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "OPEN" | "CLOSING" | "CLOSED">("ALL");
  const [onlyEligible, setOnlyEligible] = useState(false);

  const [selectedId, setSelectedId] = useState<string | null>(
    initialOpportunities[0]?.id ?? null
  );
  const [showRawEmail, setShowRawEmail] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<StudentProfile>;
        setProfile({
          name: parsed.name || DEFAULT_STUDENT_PROFILE.name,
          branch: parsed.branch || DEFAULT_STUDENT_PROFILE.branch,
          cgpa: typeof parsed.cgpa === "number" ? parsed.cgpa : DEFAULT_STUDENT_PROFILE.cgpa,
          backlogs:
            typeof parsed.backlogs === "number" ? parsed.backlogs : DEFAULT_STUDENT_PROFILE.backlogs,
        });
      }
    } catch {
      // ignore storage errors
    } finally {
      setProfileLoaded(true);
    }
  }, []);

  const openProfileDialog = () => {
    setDraftProfile(profile);
    setProfileDialogOpen(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: StudentProfile = {
      name: draftProfile.name || DEFAULT_STUDENT_PROFILE.name,
      branch: draftProfile.branch || DEFAULT_STUDENT_PROFILE.branch,
      cgpa: Math.min(10, Math.max(0, Number(draftProfile.cgpa) || 0)),
      backlogs: Math.max(0, Math.floor(Number(draftProfile.backlogs) || 0)),
    };
    setProfile(cleaned);
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(cleaned));
    } catch {
      // ignore
    }
    setProfileDialogOpen(false);
  };

  useEffect(() => {
    if (!profileDialogOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setProfileDialogOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [profileDialogOpen]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const minPkg = minPackage ? Number(minPackage) : 0;

    return opportunities.filter((opp) => {
      if (q) {
        const hay = `${opp.company} ${opp.role} ${opp.location || ""} ${opp.summary || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (branchFilter !== "ALL" && !opp.eligibleBranches.includes(branchFilter)) {
        return false;
      }

      if (minPkg > 0 && (opp.packageLpa === null || opp.packageLpa < minPkg)) {
        return false;
      }

      const dl = getDeadlineStatus(opp.registrationDeadline);
      if (statusFilter === "OPEN" && dl.state === "closed") return false;
      if (statusFilter === "CLOSING" && dl.state !== "closing") return false;
      if (statusFilter === "CLOSED" && dl.state !== "closed") return false;

      if (onlyEligible && !checkEligibility(opp, profile).eligible) {
        return false;
      }

      return true;
    });
  }, [opportunities, search, branchFilter, minPackage, statusFilter, onlyEligible, profile]);

  const selectedOpp = useMemo(() => {
    if (filtered.length === 0) return null;
    return filtered.find((o) => o.id === selectedId) ?? filtered[0];
  }, [filtered, selectedId]);

  const openStats = useMemo(() => {
    const open = opportunities.filter(
      (o) => getDeadlineStatus(o.registrationDeadline).state !== "closed"
    );
    const eligibleOpen = open.filter((o) => checkEligibility(o, profile).eligible);
    return { openCount: open.length, eligibleOpenCount: eligibleOpen.length };
  }, [opportunities, profile]);

  const hasActiveFilters =
    Boolean(search) ||
    branchFilter !== "ALL" ||
    Boolean(minPackage) ||
    statusFilter !== "ALL" ||
    onlyEligible;

  return (
    <>
    <div className="space-y-5">
      {/* Header & Compact Profile Dock */}
      <section className="flex flex-col gap-4 border-b border-[#E2E4E9] pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#142447] sm:text-3xl">
            Campus placement drives
          </h1>
          <p className="mt-1 text-sm text-[#5B6474]">
            You qualify for{" "}
            <strong className="font-semibold text-[#15694B]">
              {openStats.eligibleOpenCount} of {openStats.openCount}
            </strong>{" "}
            open drives based on your profile.
          </p>
        </div>

        {/* Profile Summary & Dialog Trigger */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-3 rounded-md border border-[#E2E4E9] bg-white px-3 py-1.5 text-xs text-[#142447]">
            <span className="font-semibold">{profile.branch}</span>
            <span className="h-3 w-px bg-[#E2E4E9]" />
            <span className="tabular-nums font-medium">{profile.cgpa} CGPA</span>
            <span className="h-3 w-px bg-[#E2E4E9]" />
            <span className="tabular-nums text-[#5B6474]">
              {profile.backlogs === 0
                ? "No backlogs"
                : `${profile.backlogs} backlog${profile.backlogs > 1 ? "s" : ""}`}
            </span>
          </div>
          <button
            type="button"
            disabled={!profileLoaded}
            onClick={openProfileDialog}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#D4D8E0] bg-white px-3 py-1.5 text-xs font-semibold text-[#142447] hover:bg-[#F1F2F4] disabled:opacity-50"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Edit profile
          </button>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="flex flex-col gap-3 rounded-lg border border-[#E2E4E9] bg-white p-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[210px] flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A8394]" />
            <input
              type="text"
              placeholder="Search company, role, or city"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-md border border-[#E2E4E9] bg-[#F7F7F5] py-1.5 pl-9 pr-3 text-sm text-[#142447] placeholder:text-[#7A8394] focus:border-[#142447] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by branch"
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="rounded-md border border-[#E2E4E9] bg-[#F7F7F5] px-2.5 py-1.5 text-sm text-[#142447] focus:border-[#142447] focus:bg-white focus:outline-none"
          >
            <option value="ALL">All branches</option>
            {BRANCH_OPTIONS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by minimum package"
            value={minPackage}
            onChange={(e) => setMinPackage(e.target.value)}
            className="rounded-md border border-[#E2E4E9] bg-[#F7F7F5] px-2.5 py-1.5 text-sm text-[#142447] focus:border-[#142447] focus:bg-white focus:outline-none"
          >
            <option value="">Any CTC</option>
            <option value="4">4+ LPA</option>
            <option value="6">6+ LPA</option>
            <option value="10">10+ LPA</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="group"
            aria-label="Filter by deadline status"
            className="inline-flex rounded-md border border-[#E2E4E9] bg-[#F7F7F5] p-0.5 text-xs font-medium"
          >
            {(
              [
                { value: "ALL", label: "All" },
                { value: "OPEN", label: "Open" },
                { value: "CLOSING", label: "Closing soon" },
                { value: "CLOSED", label: "Closed" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setStatusFilter(opt.value)}
                className={`rounded px-2.5 py-1 transition-colors ${
                  statusFilter === opt.value
                    ? "bg-white font-semibold text-[#142447] shadow-2xs"
                    : "text-[#5B6474] hover:text-[#142447]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#E2E4E9] px-2.5 py-1.5 text-xs font-medium text-[#142447] hover:bg-[#F7F7F5]">
            <input
              type="checkbox"
              checked={onlyEligible}
              onChange={(e) => setOnlyEligible(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-[#B8C0CC] accent-[#142447]"
            />
            Eligible only
          </label>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setBranchFilter("ALL");
                setMinPackage("");
                setStatusFilter("ALL");
                setOnlyEligible(false);
              }}
              className="text-xs font-semibold text-[#5B6474] underline underline-offset-2 hover:text-[#142447]"
            >
              Reset
            </button>
          )}
        </div>
      </section>

      {/* Master-Detail Ledger */}
      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#CBD0DA] bg-white px-6 py-14 text-center">
          <p className="text-sm font-semibold text-[#142447]">
            No drives match your current filters.
          </p>
          <p className="mt-1 text-xs text-[#5B6474]">
            Clear your filters or import a new placement email to add a drive.
          </p>
          <div className="mt-4 flex justify-center gap-3">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setBranchFilter("ALL");
                  setMinPackage("");
                  setStatusFilter("ALL");
                  setOnlyEligible(false);
                }}
                className="rounded-md border border-[#D4D8E0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#142447] hover:bg-[#F7F7F5]"
              >
                Clear filters
              </button>
            )}
            <Link
              href="/admin"
              className="rounded-md bg-[#142447] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1E3361]"
            >
              Import placement email
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left: Structured Drive Ledger */}
          <div className="lg:col-span-7 overflow-hidden rounded-lg border border-[#E2E4E9] bg-white">
            <div className="flex items-center justify-between border-b border-[#E2E4E9] bg-[#FAFAFA] px-4 py-2.5 text-xs font-medium text-[#5B6474]">
              <span>
                Showing {filtered.length} of {opportunities.length} drives
              </span>
              <span className="hidden sm:inline">Select a drive to inspect</span>
            </div>

            <ul className="divide-y divide-[#E2E4E9]">
              {filtered.map((opp) => {
                const elig = checkEligibility(opp, profile);
                const dl = getDeadlineStatus(opp.registrationDeadline);
                const isSelected = selectedOpp?.id === opp.id;

                return (
                  <li key={opp.id}>
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        setSelectedId(opp.id);
                        setShowRawEmail(false);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedId(opp.id);
                          setShowRawEmail(false);
                        }
                      }}
                      className={`group relative cursor-pointer px-4 py-4 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#142447] ${
                        isSelected
                          ? "bg-[#F2F5FA]"
                          : "bg-white hover:bg-[#FAFBFD]"
                      }`}
                    >
                      {isSelected && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-y-0 left-0 w-1 bg-[#142447]"
                        />
                      )}

                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        {/* Company & Role */}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="font-display text-base font-bold text-[#142447]">
                              {opp.company}
                            </h2>
                            {dl.state === "closing" && (
                              <span className="rounded bg-[#FEF3C7] px-1.5 py-0.5 text-[11px] font-semibold text-[#92400E]">
                                {dl.label}
                              </span>
                            )}
                            {dl.state === "closed" && (
                              <span className="rounded bg-[#F1F2F4] px-1.5 py-0.5 text-[11px] font-medium text-[#5B6474]">
                                Closed
                              </span>
                            )}
                          </div>

                          <p className="mt-0.5 text-sm text-[#3F4858]">{opp.role}</p>

                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5B6474]">
                            {opp.location && <span>{opp.location}</span>}
                            <span>Deadline {formatDateShort(opp.registrationDeadline)}</span>
                            <span>
                              {opp.eligibleBranches.length > 0
                                ? opp.eligibleBranches.join(", ")
                                : "All branches"}
                            </span>
                          </div>
                        </div>

                        {/* Right Column: CTC & Eligibility */}
                        <div className="flex flex-row items-center justify-between gap-3 sm:flex-col sm:items-end sm:text-right shrink-0">
                          <div className="font-display text-lg font-extrabold tabular-nums text-[#142447]">
                            {opp.packageLpa ? `${opp.packageLpa} LPA` : "TBA"}
                          </div>

                          {elig.eligible ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#15694B]">
                              <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                              Eligible
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#B83232]">
                              <X className="h-3.5 w-3.5 stroke-[2.5]" />
                              {elig.reasons[0]}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Mobile quick link to full page */}
                      <div className="mt-3 flex items-center justify-end lg:hidden">
                        <Link
                          href={`/opportunities/${opp.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="text-xs font-semibold text-[#142447] underline underline-offset-2"
                        >
                          Open full details
                        </Link>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Right: Sticky Detail Inspector (Desktop) */}
          {selectedOpp && (
            <aside className="hidden lg:block lg:col-span-5 lg:sticky lg:top-20">
              <DriveInspector
                opp={selectedOpp}
                profile={profile}
                showRawEmail={showRawEmail}
                onToggleRawEmail={() => setShowRawEmail((v) => !v)}
              />
            </aside>
          )}
        </div>
      )}
    </div>

    {/* Edit Profile Dialog */}
    {profileDialogOpen && (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#142447]/40 p-4 backdrop-blur-[1px]"
        onClick={() => setProfileDialogOpen(false)}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-profile-title"
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md overflow-hidden rounded-lg border border-[#E2E4E9] bg-white shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-[#E2E4E9] px-5 py-4">
            <div>
              <h2
                id="edit-profile-title"
                className="font-display text-base font-bold text-[#142447]"
              >
                Edit student profile
              </h2>
              <p className="mt-0.5 text-xs text-[#5B6474]">
                Used to check your eligibility across all campus drives.
              </p>
            </div>
            <button
              type="button"
              aria-label="Close dialog"
              onClick={() => setProfileDialogOpen(false)}
              className="rounded p-1 text-[#5B6474] hover:bg-[#F1F2F4] hover:text-[#142447]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-5 p-5">
            <div>
              <span className="block text-xs font-semibold text-[#142447]">Branch</span>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {BRANCH_OPTIONS.map((b) => {
                  const active = draftProfile.branch === b;
                  return (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setDraftProfile((prev) => ({ ...prev, branch: b }))}
                      className={`rounded border px-3 py-1.5 text-xs font-semibold transition-colors ${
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

            <div className="grid grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#142447]">Current CGPA</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  required
                  value={draftProfile.cgpa}
                  onChange={(e) =>
                    setDraftProfile((prev) => ({
                      ...prev,
                      cgpa: Number(e.target.value),
                    }))
                  }
                  className="rounded-md border border-[#D4D8E0] bg-white px-3 py-2 text-sm font-semibold tabular-nums text-[#142447] focus:border-[#142447] focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#142447]">Active backlogs</span>
                <input
                  type="number"
                  step="1"
                  min="0"
                  max="20"
                  required
                  value={draftProfile.backlogs}
                  onChange={(e) =>
                    setDraftProfile((prev) => ({
                      ...prev,
                      backlogs: Number(e.target.value),
                    }))
                  }
                  className="rounded-md border border-[#D4D8E0] bg-white px-3 py-2 text-sm font-semibold tabular-nums text-[#142447] focus:border-[#142447] focus:outline-none"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-[#E2E4E9] pt-4">
              <button
                type="button"
                onClick={() => setProfileDialogOpen(false)}
                className="rounded-md border border-[#D4D8E0] bg-white px-4 py-2 text-xs font-semibold text-[#142447] hover:bg-[#F7F7F5]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md bg-[#142447] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E3361]"
              >
                Save profile
              </button>
            </div>
          </form>
        </div>
      </div>
    )}
    </>
  );
}

function DriveInspector({
  opp,
  profile,
  showRawEmail,
  onToggleRawEmail,
}: {
  opp: OpportunityDTO;
  profile: StudentProfile;
  showRawEmail: boolean;
  onToggleRawEmail: () => void;
}) {
  const elig = checkEligibility(opp, profile);
  const dl = getDeadlineStatus(opp.registrationDeadline);

  const branchOk =
    opp.eligibleBranches.length === 0 ||
    opp.eligibleBranches.includes("ALL") ||
    opp.eligibleBranches.includes(profile.branch);
  const cgpaOk = opp.minCgpa === null || profile.cgpa >= opp.minCgpa;
  const backlogsOk = opp.maxBacklogs === null || profile.backlogs <= opp.maxBacklogs;

  return (
    <div className="rounded-lg border border-[#E2E4E9] bg-white">
      {/* Header */}
      <div className="border-b border-[#E2E4E9] p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-extrabold text-[#142447]">
              {opp.company}
            </h2>
            <p className="mt-0.5 text-sm font-medium text-[#4B5565]">{opp.role}</p>
          </div>
          <span
            className={`shrink-0 rounded px-2 py-0.5 text-xs font-semibold ${
              dl.state === "closed"
                ? "bg-[#F1F2F4] text-[#5B6474]"
                : dl.state === "closing"
                ? "bg-[#FEF3C7] text-[#92400E]"
                : "bg-[#E8F5EF] text-[#15694B]"
            }`}
          >
            {dl.label}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          {opp.applyLink && dl.state !== "closed" && (
            <a
              href={opp.applyLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#142447] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E3361]"
            >
              Apply on portal
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          <Link
            href={`/opportunities/${opp.id}`}
            className="inline-flex items-center rounded-md border border-[#D4D8E0] bg-white px-3.5 py-2 text-xs font-semibold text-[#142447] hover:bg-[#F7F7F5]"
          >
            Open full page
          </Link>
        </div>
      </div>

      {/* Key Facts Register */}
      <dl className="grid grid-cols-2 divide-x divide-y divide-[#E2E4E9] border-b border-[#E2E4E9] text-sm">
        <div className="p-3.5">
          <dt className="text-xs text-[#5B6474]">Compensation</dt>
          <dd className="mt-0.5 font-semibold tabular-nums text-[#142447]">
            {opp.packageText || (opp.packageLpa ? `${opp.packageLpa} LPA` : "Not specified")}
          </dd>
        </div>
        <div className="p-3.5">
          <dt className="text-xs text-[#5B6474]">Location</dt>
          <dd className="mt-0.5 font-semibold text-[#142447]">
            {opp.location || "Not specified"}
          </dd>
        </div>
        <div className="p-3.5">
          <dt className="text-xs text-[#5B6474]">Registration closes</dt>
          <dd className="mt-0.5 font-semibold tabular-nums text-[#142447]">
            {formatDateShort(opp.registrationDeadline)}
          </dd>
        </div>
        <div className="p-3.5">
          <dt className="text-xs text-[#5B6474]">Tentative drive date</dt>
          <dd className="mt-0.5 font-semibold tabular-nums text-[#142447]">
            {formatDateShort(opp.driveDate)}
          </dd>
        </div>
      </dl>

      {/* Personal Eligibility Check */}
      <div className="border-b border-[#E2E4E9] p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-[#142447]">Eligibility check</h3>
          <span
            className={`text-xs font-semibold ${
              elig.eligible ? "text-[#15694B]" : "text-[#B83232]"
            }`}
          >
            {elig.eligible ? "You meet all criteria" : "Not eligible"}
          </span>
        </div>

        <ul className="mt-3 space-y-2 text-xs">
          <li className="flex items-center justify-between">
            <span className="text-[#5B6474]">
              Branch ({opp.eligibleBranches.join(", ") || "All"})
            </span>
            <span
              className={`inline-flex items-center gap-1 font-semibold ${
                branchOk ? "text-[#15694B]" : "text-[#B83232]"
              }`}
            >
              {branchOk ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
              {profile.branch}
            </span>
          </li>
          <li className="flex items-center justify-between">
            <span className="text-[#5B6474]">
              Minimum CGPA ({opp.minCgpa !== null ? opp.minCgpa : "None"})
            </span>
            <span
              className={`inline-flex items-center gap-1 font-semibold tabular-nums ${
                cgpaOk ? "text-[#15694B]" : "text-[#B83232]"
              }`}
            >
              {cgpaOk ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
              {profile.cgpa}
            </span>
          </li>
          <li className="flex items-center justify-between">
            <span className="text-[#5B6474]">
              Active backlogs (
              {opp.maxBacklogs !== null
                ? opp.maxBacklogs === 0
                  ? "None allowed"
                  : `Up to ${opp.maxBacklogs}`
                : "Not specified"}
              )
            </span>
            <span
              className={`inline-flex items-center gap-1 font-semibold tabular-nums ${
                backlogsOk ? "text-[#15694B]" : "text-[#B83232]"
              }`}
            >
              {backlogsOk ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
              {profile.backlogs}
            </span>
          </li>
        </ul>
      </div>

      {/* Summary & Raw Email */}
      <div className="p-5 space-y-4">
        {opp.summary && (
          <div>
            <h3 className="text-xs font-bold text-[#142447]">Overview</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#3F4858]">
              {opp.summary}
            </p>
          </div>
        )}

        {opp.rawEmail && (
          <div>
            <button
              type="button"
              onClick={onToggleRawEmail}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#142447] hover:underline"
            >
              <FileText className="h-3.5 w-3.5 text-[#5B6474]" />
              {showRawEmail ? "Hide original email" : "Read original placement email"}
              {showRawEmail ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>

            {showRawEmail && (
              <pre className="mt-2.5 max-h-64 overflow-y-auto whitespace-pre-wrap rounded-md border border-[#E2E4E9] bg-[#F7F7F5] p-3 font-mono text-[11px] leading-relaxed text-[#2C3444]">
                {opp.rawEmail}
              </pre>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
