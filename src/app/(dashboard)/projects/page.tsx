"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/src/lib/api";

interface Project {
  id: string | number;
  name: string;
  description: string | null;
  status: "PLANNING" | "ACTIVE" | "ON_HOLD" | "COMPLETED" | "ARCHIVED";
  startDate: string | null;
  dueDate: string | null;
  createdAt: string;
  _count: {
    tasks: number;
  };
}

const statusStyles: Record<Project["status"], string> = {
  PLANNING: "bg-[#FFF0C2] text-[#946000]",
  ACTIVE: "bg-[#E5F2D9] text-[#426B2B]",
  ON_HOLD: "bg-[#FFE4DC] text-[#B94D2B]",
  COMPLETED: "bg-[#E9E1FA] text-[#6845A0]",
  ARCHIVED: "bg-[#F0EAE5] text-[#806B60]",
};

const filters = [
  { label: "All projects", value: "ALL" },
  { label: "Active", value: "ACTIVE" },
  { label: "Planning", value: "PLANNING" },
  { label: "On hold", value: "ON_HOLD" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Archived", value: "ARCHIVED" },
];

function formatDate(date: string | null) {
  if (!date) return "Not set";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("ALL");

  useEffect(() => {
    async function loadProjects() {
      try {
        const data = await apiRequest<Project[]>("/projects");
        setProjects(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load projects",
        );
      } finally {
        setLoading(false);
      }
    }

    loadProjects();
  }, []);

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesSearch =
        project.name.toLowerCase().includes(search.toLowerCase()) ||
        (project.description ?? "")
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesStatus =
        activeFilter === "ALL" || project.status === activeFilter;

      return matchesSearch && matchesStatus;
    });
  }, [projects, search, activeFilter]);

  const activeCount = projects.filter(
    (project) => project.status === "ACTIVE",
  ).length;

  const totalTasks = projects.reduce(
    (total, project) => total + (project._count?.tasks ?? 0),
    0,
  );

  return (
    <main className="min-h-screen space-y-8 pb-10">
      {/* Header */}
      <section className="relative overflow-hidden rounded-[28px] bg-[#FF702E] px-7 py-9 text-white shadow-[0_12px_35px_rgba(255,112,46,0.16)] sm:px-10">
        <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />
        <div className="pointer-events-none absolute -bottom-24 right-48 h-48 w-48 rounded-full bg-[#FFD447]/30" />

        <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[2px] text-white/80">
              Workspace / Projects
            </p>

            <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
              Projects
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-6 text-white/85 sm:text-base">
              Keep your team's work organized, track progress, and bring every
              project together.
            </p>
          </div>

          <Link
            href="/projects/new"
            className="inline-flex w-fit items-center gap-2 rounded-2xl bg-[#FFFDF7] px-5 py-3.5 text-sm font-bold text-[#A63B00] shadow-md transition hover:-translate-y-1 hover:bg-white"
          >
            <span className="text-xl leading-none">+</span>
            Create project
          </Link>
        </div>
      </section>

      {/* Summary */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="dashboard-card dashboard-card-hover p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-[#92776A]">
              Total projects
            </p>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF0E6] text-xl">
              ◫
            </span>
          </div>
          <p className="mt-4 font-display text-3xl font-bold text-[#713B27]">
            {loading ? "—" : projects.length}
          </p>
          <p className="mt-1 text-xs text-[#92776A]">Projects in workspace</p>
        </div>

        <div className="dashboard-card dashboard-card-hover p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-[#92776A]">
              Active projects
            </p>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF3DF] text-xl">
              ↗
            </span>
          </div>
          <p className="mt-4 font-display text-3xl font-bold text-[#426B2B]">
            {loading ? "—" : activeCount}
          </p>
          <p className="mt-1 text-xs text-[#92776A]">Currently active</p>
        </div>

        <div className="dashboard-card dashboard-card-hover p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-[#92776A]">Total tasks</p>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF5D7] text-xl">
              ✓
            </span>
          </div>
          <p className="mt-4 font-display text-3xl font-bold text-[#713B27]">
            {loading ? "—" : totalTasks}
          </p>
          <p className="mt-1 text-xs text-[#92776A]">Across all projects</p>
        </div>
      </section>

      {/* Project list heading */}
      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="dashboard-eyebrow">Your workspace</p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#713B27]">
              All projects
            </h2>
            <p className="mt-1 text-sm text-[#92776A]">
              Browse and manage your projects.
            </p>
          </div>

          <p className="text-sm font-semibold text-[#92776A]">
            {loading
              ? "Loading projects..."
              : `${filteredProjects.length} of ${projects.length} projects`}
          </p>
        </div>

        {/* Search */}
        <div className="flex flex-col gap-4 rounded-[22px] border border-[#F0DFD5] bg-white p-4 shadow-sm sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-[#A68A7C]">
              ⌕
            </span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search projects by name or description..."
              className="w-full rounded-xl border border-[#F0DFD5] bg-[#FFFCF8] py-3 pl-11 pr-4 text-sm text-[#713B27] outline-none transition placeholder:text-[#B39B8E] focus:border-[#FF702E] focus:ring-2 focus:ring-[#FF702E]/15"
            />
          </div>
        </div>

        {/* Status filters */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {filters.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => setActiveFilter(filter.value)}
              className={`shrink-0 rounded-full px-4 py-2.5 text-xs font-bold transition ${
                activeFilter === filter.value
                  ? "bg-[#713B27] text-white shadow-md"
                  : "border border-[#F0DFD5] bg-white text-[#92776A] hover:border-[#FF702E] hover:text-[#A63B00]"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center rounded-[24px] border border-[#F0DFD5] bg-white py-20">
            <span className="loading loading-spinner loading-lg text-[#FF702E]" />
            <p className="mt-4 text-sm font-medium text-[#92776A]">
              Loading your projects...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-[20px] border border-[#FFD0C2] bg-[#FFF0EA] p-6">
            <p className="font-bold text-[#A63B00]">Couldn't load projects</p>
            <p className="mt-2 text-sm text-[#92776A]">{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-xl bg-[#FF702E] px-4 py-2 text-sm font-bold text-white hover:bg-[#E85C1C]"
            >
              Try again
            </button>
          </div>
        )}

        {/* Empty workspace */}
        {!loading && !error && projects.length === 0 && (
          <div className="rounded-[24px] border border-dashed border-[#E8C9B9] bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFF0E6] text-3xl text-[#FF702E]">
              +
            </div>
            <h3 className="mt-5 font-display text-xl font-bold text-[#713B27]">
              Your workspace is waiting
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#92776A]">
              Create your first project and start organizing your team's work.
            </p>
            <Link
              href="/projects/new"
              className="mt-6 inline-flex rounded-xl bg-[#FF702E] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#E85C1C]"
            >
              Create your first project
            </Link>
          </div>
        )}

        {/* No search results */}
        {!loading &&
          !error &&
          projects.length > 0 &&
          filteredProjects.length === 0 && (
            <div className="rounded-[24px] border border-[#F0DFD5] bg-white px-6 py-14 text-center">
              <p className="font-display text-lg font-bold text-[#713B27]">
                No matching projects
              </p>
              <p className="mt-2 text-sm text-[#92776A]">
                Try another search term or status filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveFilter("ALL");
                }}
                className="mt-4 text-sm font-bold text-[#D9561D] hover:underline"
              >
                Clear filters
              </button>
            </div>
          )}

        {/* Project cards */}
        {!loading && !error && filteredProjects.length > 0 && (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredProjects.map((project, index) => (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="dashboard-card dashboard-card-hover group flex flex-col overflow-hidden"
              >
                <div
                  className={`h-2 ${
                    index % 3 === 0
                      ? "bg-[#FF702E]"
                      : index % 3 === 1
                        ? "bg-[#FFD447]"
                        : "bg-[#A9CF79]"
                  }`}
                />

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF0E6] text-xl text-[#D9561D]">
                      ◫
                    </div>

                    <span
                      className={`rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide ${
                        statusStyles[project.status]
                      }`}
                    >
                      {project.status.replace("_", " ")}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-xl font-bold text-[#713B27] transition group-hover:text-[#D9561D]">
                    {project.name}
                  </h3>

                  <p className="mt-2 min-h-[44px] text-sm leading-6 text-[#92776A]">
                    {project.description || "No description provided."}
                  </p>

                  <div className="my-5 h-px bg-[#F0DFD5]" />

                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[#92776A]">
                      Tasks
                    </span>
                    <span className="rounded-lg bg-[#FFF5ED] px-3 py-1.5 text-sm font-bold text-[#A63B00]">
                      {project._count?.tasks ?? 0}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <span className="text-xs text-[#92776A]">Start date</span>
                    <span className="text-xs font-semibold text-[#713B27]">
                      {formatDate(project.startDate)}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3">
                    <span className="text-xs text-[#92776A]">Due date</span>
                    <span className="text-xs font-semibold text-[#713B27]">
                      {formatDate(project.dueDate)}
                    </span>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#F0DFD5] pt-4">
                    <span className="text-xs font-bold text-[#A63B00]">
                      View project
                    </span>
                    <span className="text-lg text-[#FF702E] transition group-hover:translate-x-1">
                      →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
