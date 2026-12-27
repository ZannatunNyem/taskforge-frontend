"use client";

import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/src/lib/api";

interface ActivityLog {
  id: string | number;
  action: string;
  entityType: string;
  entityId: string | number;
  description?: string | null;
  createdAt: string;
  actor?: {
    id: string | number;
    name: string;
    email?: string;
  } | null;
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "S"
  );
}

function getEntityStyle(entityType: string) {
  const type = entityType.toUpperCase();

  if (type.includes("PROJECT")) {
    return "bg-[#FFF1C2] text-[#806600]";
  }

  if (type.includes("TASK")) {
    return "bg-[#D6FEA2] text-[#314F05]";
  }

  if (type.includes("ANNOUNCEMENT")) {
    return "bg-[#FFE1D2] text-[#A63B00]";
  }

  if (type.includes("MEETING")) {
    return "bg-[#FFE0DC] text-[#A63B00]";
  }

  return "bg-[#F2F1EB] text-[#72594F]";
}

export default function ActivityPage() {
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function loadActivities() {
      try {
        const data = await apiRequest<ActivityLog[]>("/activity-logs");
        setActivities(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load activity",
        );
      } finally {
        setLoading(false);
      }
    }

    loadActivities();
  }, []);

  const sortedActivities = useMemo(() => {
    const query = search.trim().toLowerCase();

    return [...activities]
      .filter((activity) => {
        if (!query) return true;

        return (
          activity.actor?.name?.toLowerCase().includes(query) ||
          activity.action.toLowerCase().includes(query) ||
          activity.entityType.toLowerCase().includes(query) ||
          activity.description?.toLowerCase().includes(query)
        );
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }, [activities, search]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <span className="loading loading-spinner loading-lg text-[#FF702E]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-white p-6">
        <p className="font-semibold text-red-700">
          Unable to load activity logs
        </p>
        <p className="mt-2 text-sm text-[#92776A]">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 rounded-xl bg-[#FF702E] px-4 py-2 text-sm font-semibold text-white"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-7">
      {/* Page heading */}
      <header>
        <p className="dashboard-eyebrow">Workspace Audit Trail</p>

        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#713B27] sm:text-4xl">
          Activity logs
        </h1>

        <p className="mt-2 text-sm text-[#92776A] sm:text-base">
          Chronological record of project updates, task completions, and team
          changes.
        </p>
      </header>

      {/* Summary */}
      <section className="dashboard-card flex items-center justify-between gap-4 p-5">
        <div>
          <p className="text-sm font-medium text-[#92776A]">Total activities</p>
          <p className="mt-2 font-display text-3xl font-bold text-[#713B27]">
            {activities.length}
          </p>
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFE1D2] text-2xl font-bold text-[#A63B00]">
          ↗
        </div>
      </section>

      {/* Search */}
      <section>
        <label className="flex items-center gap-3 rounded-xl border border-[#E4E2DD] bg-white px-4 py-3 focus-within:border-[#FF702E]">
          <span className="text-xl text-[#A48A7E]">⌕</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search members, actions, or projects..."
            className="w-full bg-transparent text-sm text-[#713B27] outline-none placeholder:text-[#B49B90]"
          />
        </label>
      </section>

      {/* Activity table */}
      <section className="overflow-hidden rounded-2xl border border-[#E4E2DD] bg-white shadow-sm">
        <div className="border-b border-[#E4E2DD] bg-[#FEFCF6] px-5 py-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-[#713B27]">
                Recent activity
              </h2>
              <p className="mt-1 text-xs text-[#92776A]">
                Workspace actions, newest first.
              </p>
            </div>

            <span className="rounded-full bg-[#FFF0E7] px-3 py-1.5 text-xs font-bold text-[#A63B00]">
              {sortedActivities.length} records
            </span>
          </div>
        </div>

        {sortedActivities.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF0E7] text-2xl text-[#A63B00]">
              ◷
            </div>

            <h3 className="mt-4 font-display text-lg font-bold text-[#713B27]">
              {activities.length === 0
                ? "No activity recorded"
                : "No matching activity"}
            </h3>

            <p className="mt-2 text-sm text-[#92776A]">
              {activities.length === 0
                ? "New workspace activity will appear here."
                : "Try searching with another keyword."}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left">
                <thead className="border-b border-[#E4E2DD] bg-[#FEFCF6]">
                  <tr>
                    <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-[#92776A]">
                      Member
                    </th>
                    <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-[#92776A]">
                      Action
                    </th>
                    <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-[#92776A]">
                      Project / Entity
                    </th>
                    <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-[#92776A]">
                      Timestamp
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#F0E7E1]">
                  {sortedActivities.map((activity) => {
                    const actorName = activity.actor?.name || "System";

                    return (
                      <tr
                        key={activity.id}
                        className="transition hover:bg-[#FEFCF6]"
                      >
                        <td className="whitespace-nowrap px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F0DFD5] bg-[#FFE7D9] text-xs font-bold text-[#A63B00]">
                              {getInitials(actorName)}
                            </div>

                            <div>
                              <p className="text-sm font-semibold text-[#713B27]">
                                {actorName}
                              </p>
                              {activity.actor?.email && (
                                <p className="mt-0.5 text-xs text-[#92776A]">
                                  {activity.actor.email}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="min-w-[260px] px-6 py-4">
                          <p className="text-sm leading-6 text-[#713B27]">
                            {activity.description ||
                              `${activity.action} ${activity.entityType}`}
                          </p>
                        </td>

                        <td className="whitespace-nowrap px-6 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${getEntityStyle(activity.entityType)}`}
                          >
                            {activity.entityType.replaceAll("_", " ")}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-6 py-4 text-xs tabular-nums text-[#92776A]">
                          {formatDate(activity.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="divide-y divide-[#F0E7E1] md:hidden">
              {sortedActivities.map((activity) => {
                const actorName = activity.actor?.name || "System";

                return (
                  <article key={activity.id} className="p-5">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FFE7D9] text-xs font-bold text-[#A63B00]">
                        {getInitials(actorName)}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-[#713B27]">
                          {actorName}
                        </p>

                        <p className="mt-2 text-sm leading-6 text-[#72594F]">
                          {activity.description ||
                            `${activity.action} ${activity.entityType}`}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${getEntityStyle(activity.entityType)}`}
                          >
                            {activity.entityType.replaceAll("_", " ")}
                          </span>

                          <span className="text-xs text-[#92776A]">
                            {formatDate(activity.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
