"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/src/lib/api";

interface Project {
  id: string | number;
  name: string;
  description?: string | null;
  _count: {
    tasks: number;
  };
}

export default function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  const totalTasks = projects.reduce(
    (total, project) => total + (project._count?.tasks ?? 0),
    0,
  );

  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  }).format(new Date());

  return (
    <div className="space-y-8 pb-8">
      {/* Welcome header */}
      <header className="relative overflow-hidden rounded-[28px] bg-[#FF702E] px-6 py-8 text-white shadow-[0_12px_35px_rgba(255,112,46,0.18)] sm:px-9 sm:py-10">
        <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />
        <div className="pointer-events-none absolute -bottom-24 right-36 h-48 w-48 rounded-full bg-[#FFD447]/30" />
        <div className="pointer-events-none absolute right-10 top-10 h-5 w-5 rounded-full bg-[#FFD447] sm:right-28 sm:top-16" />

        <div className="relative z-10 flex flex-col justify-between gap-7 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <p className="mb-3 text-xs font-bold uppercase tracking-[2px] text-white/80">
              {today} · Your workspace
            </p>

            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-[44px]">
              Let's get things done!
            </h1>

            <p className="mt-3 max-w-md text-sm leading-6 text-white/85 sm:text-base">
              Your projects, tasks, and team workspace — all in one place.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/projects"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#713B27] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#FFF5ED]"
            >
              <span>▦</span>
              View projects
            </Link>

            <Link
              href="/projects/new"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#713B27] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#542817]"
            >
              <span className="text-lg leading-none">+</span>
              New project
            </Link>
          </div>
        </div>
      </header>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span className="text-lg">!</span>
          <div>
            <p className="font-bold">Couldn't load dashboard data</p>
            <p className="mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Statistics */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="dashboard-eyebrow">Workspace overview</p>
            <h2 className="mt-1 font-display text-xl font-bold text-[#713B27] sm:text-2xl">
              Your numbers
            </h2>
          </div>

          <span className="rounded-full bg-[#FFF0E7] px-3 py-1.5 text-xs font-bold text-[#A63B00]">
            Live data
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total projects"
            value={loading ? "—" : String(projects.length)}
            subtitle="Projects in workspace"
            icon="▦"
            color="orange"
            loading={loading}
          />

          <StatCard
            title="Total tasks"
            value={loading ? "—" : String(totalTasks)}
            subtitle="Tasks across your projects"
            icon="✓"
            color="yellow"
            loading={loading}
          />

          <StatCard
            title="Recent projects"
            value={loading ? "—" : String(Math.min(projects.length, 5))}
            subtitle="Shown in this dashboard"
            icon="↗"
            color="pink"
            loading={loading}
          />

          <StatCard
            title="Workspace"
            value={loading ? "—" : "Ready"}
            subtitle="Project data connection"
            icon="✳"
            color="lime"
            loading={loading}
          />
        </div>
      </section>

      {/* Projects */}
      <section className="dashboard-card p-5 sm:p-7">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="dashboard-eyebrow">Your work</p>
            <h2 className="mt-1 font-display text-xl font-bold text-[#713B27] sm:text-2xl">
              Active projects
            </h2>
            <p className="mt-1 text-sm dashboard-muted">
              Projects retrieved from your Taskforge database.
            </p>
          </div>

          <Link
            href="/projects"
            className="rounded-xl bg-[#FFF0E7] px-4 py-2.5 text-sm font-bold text-[#A63B00] transition hover:bg-[#FFE1D2]"
          >
            All projects →
          </Link>
        </div>

        {loading && (
          <div className="flex flex-col items-center justify-center py-16">
            <span className="loading loading-spinner loading-lg text-[#FF702E]" />
            <p className="mt-3 text-sm dashboard-muted">
              Loading your projects...
            </p>
          </div>
        )}

        {!loading && !error && projects.length === 0 && (
          <div className="rounded-2xl border-2 border-dashed border-[#F0DFD5] bg-[#FFFCF8] px-5 py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFEDE7] text-2xl text-[#A63B00]">
              ▦
            </div>

            <h3 className="mt-4 font-display text-lg font-bold text-[#713B27]">
              No projects yet
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 dashboard-muted">
              Create your first project to start organizing tasks and work.
            </p>

            <Link
              href="/projects/new"
              className="mt-5 inline-flex rounded-xl bg-[#FF702E] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#E95C1D]"
            >
              + Create your first project
            </Link>
          </div>
        )}

        {!loading && !error && projects.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {projects.slice(0, 6).map((project, index) => {
              const colors = [
                {
                  background: "bg-[#FFF0E7]",
                  accent: "bg-[#FF702E]",
                  text: "text-[#A63B00]",
                },
                {
                  background: "bg-[#FFF6D9]",
                  accent: "bg-[#FFD447]",
                  text: "text-[#725600]",
                },
                {
                  background: "bg-[#FCEAE7]",
                  accent: "bg-[#FF9B8A]",
                  text: "text-[#963E32]",
                },
                {
                  background: "bg-[#EFF6E5]",
                  accent: "bg-[#A9CF79]",
                  text: "text-[#42621D]",
                },
              ];

              const color = colors[index % colors.length];

              return (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  className="dashboard-card dashboard-card-hover group flex min-h-[190px] flex-col justify-between p-5"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg ${color.background} ${color.text}`}
                      >
                        ▦
                      </span>

                      <span className="text-xl text-[#C5A99C] transition group-hover:translate-x-1 group-hover:text-[#FF702E]">
                        →
                      </span>
                    </div>

                    <h3 className="mt-5 line-clamp-1 font-display text-lg font-bold text-[#713B27]">
                      {project.name}
                    </h3>

                    <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 dashboard-muted">
                      {project.description || "No description provided."}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#F3E7E0] pt-4">
                    <span className="text-xs font-semibold dashboard-muted">
                      Project tasks
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${color.background} ${color.text}`}
                    >
                      {project._count?.tasks ?? 0} tasks
                    </span>
                  </div>

                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#F5EDE7]">
                    <div
                      className={`h-full rounded-full ${color.accent}`}
                      style={{
                        width: `${
                          totalTasks > 0
                            ? Math.max(
                                4,
                                ((project._count?.tasks ?? 0) / totalTasks) *
                                  100,
                              )
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {!loading && !error && projects.length > 6 && (
          <div className="mt-6 text-center">
            <Link
              href="/projects"
              className="text-sm font-bold text-[#A63B00] hover:underline"
            >
              See all {projects.length} projects →
            </Link>
          </div>
        )}
      </section>

      {/* Quick navigation */}
      <section>
        <div className="mb-4">
          <p className="dashboard-eyebrow">Quick access</p>
          <h2 className="mt-1 font-display text-xl font-bold text-[#713B27] sm:text-2xl">
            Keep moving
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <QuickLink
            href="/tasks"
            icon="✓"
            title="Tasks"
            description="Manage your tasks"
            background="bg-[#FFF0E7]"
          />

          <QuickLink
            href="/team"
            icon="♧"
            title="Team"
            description="View workspace members"
            background="bg-[#EFF6E5]"
          />

          <QuickLink
            href="/meetings"
            icon="▦"
            title="Meetings"
            description="View scheduled meetings"
            background="bg-[#FFF6D9]"
          />

          <QuickLink
            href="/announcements"
            icon="✳"
            title="Announcements"
            description="Read workspace updates"
            background="bg-[#FCEAE7]"
          />
        </div>
      </section>
    </div>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  icon,
  color,
  loading,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: string;
  color: "orange" | "yellow" | "pink" | "lime";
  loading: boolean;
}) {
  const styles = {
    orange: {
      icon: "bg-[#FFEDE7] text-[#A63B00]",
      accent: "bg-[#FF702E]",
    },
    yellow: {
      icon: "bg-[#FFF6D9] text-[#725600]",
      accent: "bg-[#FFD447]",
    },
    pink: {
      icon: "bg-[#FCEAE7] text-[#963E32]",
      accent: "bg-[#FF9B8A]",
    },
    lime: {
      icon: "bg-[#EFF6E5] text-[#42621D]",
      accent: "bg-[#A9CF79]",
    },
  };

  const style = styles[color];

  return (
    <article className="dashboard-card dashboard-card-hover relative overflow-hidden p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold dashboard-muted">{title}</p>
          <p className="mt-4 font-display text-3xl font-bold tracking-tight text-[#713B27]">
            {value}
          </p>
        </div>

        <span
          className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl font-bold ${style.icon}`}
        >
          {icon}
        </span>
      </div>

      <p className="mt-3 text-xs dashboard-muted">{subtitle}</p>

      <div className={`absolute bottom-0 left-0 h-1 w-full ${style.accent}`} />

      {loading && (
        <div className="absolute inset-0 bg-white/30" aria-hidden="true" />
      )}
    </article>
  );
}

function QuickLink({
  href,
  icon,
  title,
  description,
  background,
}: {
  href: string;
  icon: string;
  title: string;
  description: string;
  background: string;
}) {
  return (
    <Link
      href={href}
      className="dashboard-card dashboard-card-hover flex items-center gap-4 p-4"
    >
      <span
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xl font-bold text-[#713B27] ${background}`}
      >
        {icon}
      </span>

      <span className="min-w-0">
        <span className="block font-display font-bold text-[#713B27]">
          {title}
        </span>
        <span className="mt-1 block text-xs dashboard-muted">
          {description}
        </span>
      </span>

      <span className="ml-auto text-lg text-[#C5A99C]">→</span>
    </Link>
  );
}
