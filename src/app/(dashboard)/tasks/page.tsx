"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/src/lib/api";

interface Project {
  id: string | number;
  name: string;
}

interface Task {
  id: string | number;
  title: string;
  description: string | null;
  category: string | null;
  status: string;
  priority: string;
  dueDate: string | null;
  subtasks: Task[];
}

interface ProjectTasks {
  project: Project;
  tasks: Task[];
}

type Filter = "ALL" | "MINE" | "URGENT";

const columns = [
  {
    status: "TODO",
    title: "To Do",
    color: "#92776a",
    background: "#f1e9e4",
  },
  {
    status: "IN_PROGRESS",
    title: "In Progress",
    color: "#ff702e",
    background: "#fff0e7",
  },
  {
    status: "REVIEW",
    title: "In Review",
    color: "#b18a00",
    background: "#fff4c9",
  },
  {
    status: "DONE",
    title: "Completed",
    color: "#638c35",
    background: "#eaf4df",
  },
];

function formatDate(date: string | null) {
  if (!date) return "No due date";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function PriorityBadge({ value }: { value: string }) {
  const styles: Record<string, string> = {
    LOW: "bg-[#f1e9e4] text-[#80675a]",
    MEDIUM: "bg-[#fff4c9] text-[#806000]",
    HIGH: "bg-[#ffe7d8] text-[#a63b00]",
    URGENT: "bg-[#ffe4e1] text-[#b6382b]",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
        styles[value] || "bg-[#f1e9e4] text-[#80675a]"
      }`}
    >
      {value}
    </span>
  );
}

function TaskCard({ task, projectName }: { task: Task; projectName: string }) {
  return (
    <article className="dashboard-card dashboard-card-hover p-4">
      <div className="flex items-start justify-between gap-2">
        <PriorityBadge value={task.priority} />
        {task.subtasks?.length > 0 && (
          <span className="shrink-0 text-[11px] font-semibold text-[#92776a]">
            ↳ {task.subtasks.length}
          </span>
        )}
      </div>

      <Link
        href={`/tasks/${task.id}`}
        className="mt-3 block text-[15px] font-bold leading-6 text-[#713b27] transition hover:text-[#ff702e]"
      >
        {task.title}
      </Link>

      {task.description && (
        <p className="mt-2 line-clamp-2 text-xs leading-5 text-[#92776a]">
          {task.description}
        </p>
      )}

      <Link
        href={`/projects/${projectName}`}
        className="mt-3 inline-flex max-w-full truncate rounded-md bg-[#fff5ed] px-2.5 py-1 text-[10px] font-semibold text-[#a63b00]"
        onClick={(event) => event.preventDefault()}
      >
        {projectName}
      </Link>

      {task.category && (
        <p className="mt-2 truncate text-[11px] text-[#92776a]">
          Category: {task.category}
        </p>
      )}

      <div className="mt-4 flex items-center justify-between border-t border-[#f0dfd5] pt-3">
        <span className="text-[11px] text-[#92776a]">
          <span className="mr-1">◷</span>
          {formatDate(task.dueDate)}
        </span>
        <Link
          href={`/tasks/${task.id}`}
          className="text-xs font-bold text-[#a63b00] hover:text-[#ff702e]"
        >
          Details →
        </Link>
      </div>
    </article>
  );
}

export default function TasksPage() {
  const [projectTasks, setProjectTasks] = useState<ProjectTasks[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<Filter>("ALL");
  const [search, setSearch] = useState("");

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const projects = await apiRequest<Project[]>("/projects");

      const results = await Promise.all(
        projects.map(async (project) => {
          const tasks = await apiRequest<Task[]>(
            `/tasks/project/${project.id}`,
          );

          return { project, tasks };
        }),
      );

      setProjectTasks(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load tasks");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const allTasks = useMemo(
    () =>
      projectTasks.flatMap(({ project, tasks }) =>
        tasks.map((task) => ({ ...task, projectName: project.name })),
      ),
    [projectTasks],
  );

  const totalTasks = allTasks.length;

  const totalSubtasks = allTasks.reduce(
    (total, task) => total + (task.subtasks?.length || 0),
    0,
  );

  const urgentTasks = allTasks.filter(
    (task) => task.priority === "URGENT",
  ).length;

  const filteredTasks = useMemo(() => {
    return allTasks.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(search.toLowerCase()) ||
        task.projectName.toLowerCase().includes(search.toLowerCase()) ||
        (task.category || "").toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "ALL" || (filter === "URGENT" && task.priority === "URGENT");

      return matchesSearch && matchesFilter;
    });
  }, [allTasks, filter, search]);

  return (
    <div className="space-y-7 pb-10">
      {/* Page heading */}
      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="dashboard-eyebrow">Workspace / Task board</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#713b27] sm:text-4xl">
            Task management
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-[#92776a]">
            Organize priorities and track work across all your projects.
          </p>
        </div>

        <Link
          href="/projects"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#ff702e] px-5 py-3 text-sm font-bold text-white shadow-[0_5px_15px_rgba(255,112,46,0.2)] transition hover:-translate-y-0.5 hover:bg-[#e95b1c]"
        >
          <span className="text-lg">+</span>
          New task
        </Link>
      </header>

      {/* Statistics */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="dashboard-card p-4 sm:p-5">
          <p className="text-xs font-semibold text-[#92776a]">Projects</p>
          <p className="mt-3 text-3xl font-bold text-[#713b27]">
            {projectTasks.length}
          </p>
          <p className="mt-1 text-[11px] text-[#92776a]">Total projects</p>
        </div>

        <div className="dashboard-card p-4 sm:p-5">
          <p className="text-xs font-semibold text-[#92776a]">Tasks</p>
          <p className="mt-3 text-3xl font-bold text-[#713b27]">{totalTasks}</p>
          <p className="mt-1 text-[11px] text-[#92776a]">Main tasks</p>
        </div>

        <div className="dashboard-card p-4 sm:p-5">
          <p className="text-xs font-semibold text-[#92776a]">Subtasks</p>
          <p className="mt-3 text-3xl font-bold text-[#713b27]">
            {totalSubtasks}
          </p>
          <p className="mt-1 text-[11px] text-[#92776a]">Smaller work items</p>
        </div>

        <div className="dashboard-card p-4 sm:p-5">
          <p className="text-xs font-semibold text-[#92776a]">Urgent</p>
          <p className="mt-3 text-3xl font-bold text-[#b6382b]">
            {urgentTasks}
          </p>
          <p className="mt-1 text-[11px] text-[#92776a]">Urgent priority</p>
        </div>
      </section>

      {/* Filters */}
      <section className="dashboard-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["ALL", `All Tasks (${totalTasks})`],
              ["URGENT", `Urgent (${urgentTasks})`],
            ] as [Filter, string][]
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                filter === value
                  ? "bg-[#713b27] text-white"
                  : "border border-[#f0dfd5] bg-white text-[#713b27] hover:bg-[#fff0e7]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <label className="flex min-w-0 items-center gap-2 rounded-xl border border-[#f0dfd5] bg-[#fffdf7] px-3 py-2.5 sm:w-72">
          <span className="text-[#92776a]">⌕</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search tasks or projects..."
            className="w-full min-w-0 border-0 bg-transparent text-sm text-[#713b27] outline-none placeholder:text-[#b9a69c] focus:outline-none focus:ring-0"
          />
        </label>
      </section>

      {/* Loading */}
      {loading && (
        <div className="flex min-h-64 items-center justify-center gap-3 text-[#713b27]">
          <span className="loading loading-spinner loading-lg text-[#ff702e]" />
          <span className="text-sm font-medium">Loading tasks...</span>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="dashboard-card flex flex-wrap items-center justify-between gap-4 border-[#ffd0c9] p-5">
          <p className="text-sm font-medium text-[#b6382b]">{error}</p>
          <button
            onClick={loadTasks}
            className="rounded-lg bg-[#ff702e] px-4 py-2 text-xs font-bold text-white"
          >
            Retry
          </button>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && projectTasks.length === 0 && (
        <div className="dashboard-card py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#fff0e7] text-3xl text-[#ff702e]">
            +
          </div>
          <h2 className="mt-4 text-xl font-bold text-[#713b27]">
            No projects found
          </h2>
          <p className="mt-2 text-sm text-[#92776a]">
            Create a project before adding tasks.
          </p>
          <Link
            href="/projects"
            className="mt-5 inline-flex rounded-xl bg-[#ff702e] px-5 py-3 text-sm font-bold text-white"
          >
            View projects
          </Link>
        </div>
      )}

      {/* Kanban board */}
      {!loading && !error && projectTasks.length > 0 && (
        <section className="grid items-start gap-4 md:grid-cols-2 2xl:grid-cols-4">
          {columns.map((column) => {
            const columnTasks = filteredTasks.filter(
              (task) => task.status === column.status,
            );

            return (
              <div
                key={column.status}
                className="min-w-0 rounded-2xl border border-[#f0dfd5] bg-[#fff5ed] p-3 sm:p-4"
              >
                <header className="mb-4 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: column.color }}
                    />
                    <h2 className="text-sm font-bold text-[#713b27]">
                      {column.title}
                    </h2>
                  </div>

                  <span
                    className="rounded-full px-2.5 py-1 text-[11px] font-bold"
                    style={{
                      backgroundColor: column.background,
                      color: column.color,
                    }}
                  >
                    {columnTasks.length}
                  </span>
                </header>

                <div className="space-y-3">
                  {columnTasks.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#e8cfc1] px-3 py-8 text-center">
                      <p className="text-xs text-[#a68d80]">No tasks here</p>
                    </div>
                  ) : (
                    columnTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        projectName={task.projectName}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
