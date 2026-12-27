"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { apiRequest } from "@/src/lib/api";

interface ProjectMember {
  id: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

interface Project {
  id: string;
  name: string;
  description: string | null;
  status: string;
  startDate: string | null;
  dueDate: string | null;
  createdAt: string;
  createdBy: {
    id: string;
    name: string;
    email: string;
  };
  members: ProjectMember[];
}

interface Task {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  status: string;
  priority: string;
  dueDate: string | null;
  subtasks: Task[];
}

function formatDate(date: string | null) {
  if (!date) return "Not set";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PLANNING: "bg-[#fff0c2] text-[#8a5a00]",
    ACTIVE: "bg-[#e6f3d8] text-[#426b25]",
    ON_HOLD: "bg-[#ffe7d8] text-[#a63b00]",
    COMPLETED: "bg-[#e6f3d8] text-[#426b25]",
    ARCHIVED: "bg-[#f1e9e4] text-[#80675a]",
    TODO: "bg-[#f1e9e4] text-[#80675a]",
    IN_PROGRESS: "bg-[#e2efff] text-[#285d99]",
    REVIEW: "bg-[#fff0c2] text-[#8a5a00]",
    DONE: "bg-[#e6f3d8] text-[#426b25]",
    CANCELLED: "bg-[#ffe4e1] text-[#b6382b]",
    LOW: "bg-[#f1e9e4] text-[#80675a]",
    MEDIUM: "bg-[#e2efff] text-[#285d99]",
    HIGH: "bg-[#fff0c2] text-[#8a5a00]",
    URGENT: "bg-[#ffe4e1] text-[#b6382b]",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold tracking-wide ${
        styles[status] || "bg-[#f1e9e4] text-[#80675a]"
      }`}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}

function isCompleted(status: string) {
  return status === "DONE" || status === "COMPLETED";
}

export default function ProjectDetailsPage() {
  const params = useParams<{ id: string }>();
  const projectId = params.id;

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProject = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [projectData, taskData] = await Promise.all([
        apiRequest<Project>(`/projects/${projectId}`),
        apiRequest<Task[]>(`/tasks/project/${projectId}`),
      ]);

      setProject(projectData);
      setTasks(taskData);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load project details",
      );
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  if (loading) {
    return (
      <div className="flex min-h-80 items-center justify-center gap-3 text-[#713b27]">
        <span className="loading loading-spinner loading-lg text-[#ff702e]" />
        <span className="font-medium">Loading project...</span>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="dashboard-card mx-auto mt-10 max-w-xl p-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fff0e7] text-2xl">
          !
        </div>
        <h2 className="text-xl font-bold text-[#713b27]">
          Unable to load project
        </h2>
        <p className="mt-2 text-sm text-[#92776a]">
          {error || "Project not found."}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            onClick={loadProject}
            className="rounded-xl bg-[#ff702e] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#e95b1c]"
          >
            Try again
          </button>
          <Link
            href="/projects"
            className="rounded-xl border border-[#f0dfd5] px-5 py-3 text-sm font-bold text-[#713b27] hover:bg-[#fff5ed]"
          >
            Back to projects
          </Link>
        </div>
      </div>
    );
  }

  const allTasks = [...tasks, ...tasks.flatMap((task) => task.subtasks || [])];

  const totalSubtasks = tasks.reduce(
    (total, task) => total + (task.subtasks?.length || 0),
    0,
  );

  const completedTasks = allTasks.filter((task) =>
    isCompleted(task.status),
  ).length;

  const totalWorkItems = allTasks.length;

  const progress =
    totalWorkItems > 0
      ? Math.round((completedTasks / totalWorkItems) * 100)
      : 0;

  const activeTasks = allTasks.filter(
    (task) => task.status === "IN_PROGRESS",
  ).length;

  return (
    <div className="space-y-7 pb-10">
      {/* Breadcrumb */}
      <div>
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#a63b00] transition hover:text-[#ff702e]"
        >
          <span>←</span>
          All projects
        </Link>
      </div>

      {/* Project header */}
      <section className="relative overflow-hidden rounded-[28px] bg-[#ff702e] p-6 text-white shadow-[0_12px_35px_rgba(255,112,46,0.18)] sm:p-9">
        <div className="pointer-events-none absolute -right-12 -top-24 h-64 w-64 rounded-full border-[35px] border-white/10" />
        <div className="pointer-events-none absolute -bottom-28 right-40 h-56 w-56 rounded-full bg-[#ffd447]/25 blur-2xl" />

        <div className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="rounded-full border border-white/30 bg-white/15 px-4 py-2 text-[11px] font-bold uppercase tracking-[2px]">
              Project overview
            </span>
            <StatusBadge status={project.status} />
          </div>

          <h1 className="mt-7 max-w-3xl break-words text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            {project.name}
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/85 sm:text-base">
            {project.description || "No project description provided."}
          </p>

          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-4 text-sm">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-white/65">
                Start date
              </p>
              <p className="mt-1 font-bold">{formatDate(project.startDate)}</p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-white/65">
                Due date
              </p>
              <p className="mt-1 font-bold">{formatDate(project.dueDate)}</p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-white/65">
                Project lead
              </p>
              <p className="mt-1 font-bold">{project.createdBy.name}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="dashboard-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-[#92776a]">Total tasks</p>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff0e7] text-lg">
              ◫
            </span>
          </div>
          <p className="mt-4 text-4xl font-bold tracking-tight text-[#713b27]">
            {tasks.length}
          </p>
          <p className="mt-1 text-xs text-[#92776a]">Main project tasks</p>
        </div>

        <div className="dashboard-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-[#92776a]">Subtasks</p>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff4c9] text-lg">
              ↳
            </span>
          </div>
          <p className="mt-4 text-4xl font-bold tracking-tight text-[#713b27]">
            {totalSubtasks}
          </p>
          <p className="mt-1 text-xs text-[#92776a]">
            Tasks broken into smaller steps
          </p>
        </div>

        <div className="dashboard-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-[#92776a]">Completed</p>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eaf4df] text-lg">
              ✓
            </span>
          </div>
          <p className="mt-4 text-4xl font-bold tracking-tight text-[#713b27]">
            {completedTasks}
          </p>
          <p className="mt-1 text-xs text-[#92776a]">
            Completed tasks and subtasks
          </p>
        </div>

        <div className="dashboard-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-[#92776a]">In progress</p>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e5efff] text-lg">
              ↗
            </span>
          </div>
          <p className="mt-4 text-4xl font-bold tracking-tight text-[#713b27]">
            {activeTasks}
          </p>
          <p className="mt-1 text-xs text-[#92776a]">
            Currently being worked on
          </p>
        </div>
      </section>

      {/* Progress and team */}
      <section className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <div className="dashboard-card p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="dashboard-eyebrow">Project progress</p>
              <h2 className="mt-2 text-xl font-bold text-[#713b27]">
                Work completion
              </h2>
            </div>
            <span className="text-3xl font-bold text-[#ff702e]">
              {progress}%
            </span>
          </div>

          <div className="mt-7 h-3 overflow-hidden rounded-full bg-[#f6e9e0]">
            <div
              className="h-full rounded-full bg-[#ff702e] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-semibold text-[#713b27]">
              {completedTasks} of {totalWorkItems} work items completed
            </span>
            <span className="text-[#92776a]">
              {totalWorkItems - completedTasks} remaining
            </span>
          </div>

          {totalWorkItems === 0 && (
            <p className="mt-4 text-xs text-[#92776a]">
              Add tasks to start tracking project progress.
            </p>
          )}
        </div>

        <div className="dashboard-card p-6">
          <p className="dashboard-eyebrow">People</p>
          <h2 className="mt-2 text-xl font-bold text-[#713b27]">
            Project team
          </h2>

          <div className="mt-5 flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#fff0e7] text-lg font-bold text-[#a63b00]">
              {project.createdBy.name?.charAt(0).toUpperCase() || "?"}
            </div>
            <div className="min-w-0">
              <p className="font-bold text-[#713b27]">
                {project.createdBy.name}
              </p>
              <p className="text-xs text-[#92776a]">Project creator</p>
            </div>
          </div>

          <div className="mt-5 border-t border-[#f0dfd5] pt-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-[#713b27]">Members</p>
              <span className="rounded-full bg-[#fff0e7] px-3 py-1 text-xs font-bold text-[#a63b00]">
                {project.members.length}
              </span>
            </div>

            {project.members.length === 0 ? (
              <p className="mt-4 text-sm text-[#92776a]">
                No project members found.
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                {project.members.map((member) => (
                  <div
                    key={member.id}
                    className="flex min-w-0 items-center justify-between gap-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#fff4c9] text-sm font-bold text-[#8a5a00]">
                        {member.user.name?.charAt(0).toUpperCase() || "?"}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#713b27]">
                          {member.user.name}
                        </p>
                        <p className="truncate text-xs text-[#92776a]">
                          {member.user.email}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#f8eee8] px-2.5 py-1 text-[10px] font-bold text-[#80675a]">
                      {member.user.role}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Tasks */}
      <section className="dashboard-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#f0dfd5] p-6">
          <div>
            <p className="dashboard-eyebrow">Project workspace</p>
            <h2 className="mt-2 text-2xl font-bold text-[#713b27]">
              Tasks and subtasks
            </h2>
            <p className="mt-1 text-sm text-[#92776a]">
              Track the work belonging to this project.
            </p>
          </div>

          <span className="rounded-full bg-[#fff0e7] px-4 py-2 text-xs font-bold text-[#a63b00]">
            {tasks.length} tasks
          </span>
        </div>

        {tasks.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#fff0e7] text-3xl text-[#ff702e]">
              +
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#713b27]">
              No tasks yet
            </h3>
            <p className="mt-2 text-sm text-[#92776a]">
              Tasks created for this project will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#f0dfd5]">
            {tasks.map((task, index) => (
              <div
                key={task.id}
                className="p-5 transition hover:bg-[#fffaf6] sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex min-w-0 gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#fff0e7] text-sm font-bold text-[#a63b00]">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <div className="min-w-0">
                      <Link
                        href={`/tasks/${task.id}`}
                        className="break-words text-base font-bold text-[#713b27] transition hover:text-[#ff702e]"
                      >
                        {task.title}
                      </Link>

                      {task.description && (
                        <p className="mt-1 max-w-2xl text-sm leading-6 text-[#92776a]">
                          {task.description}
                        </p>
                      )}

                      {task.category && (
                        <span className="mt-2 inline-flex rounded-md bg-[#f8eee8] px-2.5 py-1 text-[11px] font-semibold text-[#80675a]">
                          {task.category}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={task.status} />
                    <StatusBadge status={task.priority} />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 pl-12 text-xs text-[#92776a]">
                  <span>
                    <span className="font-semibold text-[#713b27]">Due:</span>{" "}
                    {formatDate(task.dueDate)}
                  </span>

                  {task.subtasks?.length > 0 && (
                    <span>
                      <span className="font-semibold text-[#713b27]">
                        Subtasks:
                      </span>{" "}
                      {task.subtasks.length}
                    </span>
                  )}
                </div>

                {task.subtasks?.length > 0 && (
                  <div className="ml-4 mt-5 space-y-3 border-l-2 border-[#ffd0b9] pl-5 sm:ml-6">
                    {task.subtasks.map((subtask) => (
                      <div
                        key={subtask.id}
                        className="flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="text-lg text-[#ff9b8a]">↳</span>
                          <Link
                            href={`/tasks/${subtask.id}`}
                            className="break-words text-sm font-semibold text-[#713b27] transition hover:text-[#ff702e]"
                          >
                            {subtask.title}
                          </Link>
                        </div>

                        <StatusBadge status={subtask.status} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Footer information */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#92776a]">
        <p>
          Created by{" "}
          <span className="font-semibold text-[#713b27]">
            {project.createdBy.name}
          </span>
        </p>
        <p>Created {formatDate(project.createdAt)}</p>
      </div>
    </div>
  );
}
