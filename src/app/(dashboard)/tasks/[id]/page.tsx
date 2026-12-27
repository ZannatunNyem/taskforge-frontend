"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { apiRequest } from "@/src/lib/api";
import useAuth from "@/src/hooks/useAuth";

interface TaskUser {
  id: string;
  name: string;
  email?: string;
}

interface Subtask {
  id: string;
  title: string;
  status: string;
  priority: string;
  dueDate?: string | null;
}

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    profileImage?: string | null;
  };
}

interface Task {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  status: string;
  priority: string;
  startDate: string | null;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
  project: {
    id: string;
    name: string;
  };
  assignedTo: TaskUser | null;
  createdBy: TaskUser;
  parent: {
    id: string;
    title: string;
  } | null;
  subtasks: Subtask[];
}

const statusStyles: Record<string, string> = {
  TODO: "bg-[#f1e9e4] text-[#80675a]",
  IN_PROGRESS: "bg-[#ffe7d8] text-[#a63b00]",
  IN_REVIEW: "bg-[#fff0cb] text-[#806000]",
  REVIEW: "bg-[#fff0cb] text-[#806000]",
  COMPLETED: "bg-[#eaf4df] text-[#47681e]",
  DONE: "bg-[#eaf4df] text-[#47681e]",
  BLOCKED: "bg-[#ffe4e1] text-[#b6382b]",
  CANCELLED: "bg-[#ffe4e1] text-[#b6382b]",
};

const priorityStyles: Record<string, string> = {
  LOW: "bg-[#f1e9e4] text-[#80675a]",
  MEDIUM: "bg-[#fff0cb] text-[#806000]",
  HIGH: "bg-[#ffe7d8] text-[#a63b00]",
  URGENT: "bg-[#ffe4e1] text-[#b6382b]",
};

function formatDate(date: string | null | undefined) {
  if (!date) return "Not set";

  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function Badge({
  value,
  styles,
}: {
  value: string;
  styles: Record<string, string>;
}) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide ${
        styles[value] || "bg-[#f1e9e4] text-[#80675a]"
      }`}
    >
      {value.replaceAll("_", " ")}
    </span>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="dashboard-card p-5 sm:p-6">
      <h2 className="font-display text-xl font-bold text-[#713b27]">{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export default function TaskDetailsPage() {
  const params = useParams();
  const taskId = params.id as string;
  const { user } = useAuth();

  const [task, setTask] = useState<Task | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadTask = useCallback(async () => {
    const data = await apiRequest<Task>(`/tasks/${taskId}`);
    setTask(data);
  }, [taskId]);

  const loadComments = useCallback(async () => {
    const data = await apiRequest<Comment[]>(`/comments/task/${taskId}`);
    setComments(data);
  }, [taskId]);

  const loadPage = useCallback(async () => {
    try {
      setError("");
      await Promise.all([loadTask(), loadComments()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load task");
    } finally {
      setLoading(false);
    }
  }, [loadTask, loadComments]);

  useEffect(() => {
    loadPage();
  }, [loadPage]);

  async function addComment() {
    if (!commentText.trim()) return;

    try {
      setSubmitting(true);
      setError("");

      await apiRequest(`/comments/task/${taskId}`, {
        method: "POST",
        body: JSON.stringify({ content: commentText.trim() }),
      });

      setCommentText("");
      await loadComments();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add comment");
    } finally {
      setSubmitting(false);
    }
  }

  async function updateComment(id: string) {
    if (!editText.trim()) return;

    try {
      setSubmitting(true);
      setError("");

      await apiRequest(`/comments/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ content: editText.trim() }),
      });

      setEditingId(null);
      setEditText("");
      await loadComments();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update comment");
    } finally {
      setSubmitting(false);
    }
  }

  async function deleteComment(id: string) {
    if (!window.confirm("Delete this comment?")) return;

    try {
      setSubmitting(true);
      setError("");

      await apiRequest(`/comments/${id}`, {
        method: "DELETE",
      });

      await loadComments();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete comment");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-72 items-center justify-center gap-3 text-[#713b27]">
        <span className="loading loading-spinner loading-lg text-[#ff702e]" />
        <span className="text-sm font-medium">Loading task...</span>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="dashboard-card p-8 text-center">
        <h2 className="text-xl font-bold text-[#713b27]">Task not found</h2>
        <p className="mt-2 text-sm text-[#92776a]">
          {error || "This task could not be loaded."}
        </p>
        <Link
          href="/tasks"
          className="mt-5 inline-flex rounded-xl bg-[#ff702e] px-5 py-3 text-sm font-bold text-white"
        >
          Back to tasks
        </Link>
      </div>
    );
  }

  const completedSubtasks = task.subtasks.filter(
    (subtask) => subtask.status === "COMPLETED" || subtask.status === "DONE",
  ).length;

  return (
    <div className="mx-auto max-w-[1200px] space-y-7 pb-10">
      {/* Header */}
      <header className="space-y-5">
        <Link
          href="/tasks"
          className="inline-flex items-center gap-2 text-xs font-bold text-[#92776a] transition hover:text-[#ff702e]"
        >
          <span>←</span>
          Back to tasks
        </Link>

        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div className="min-w-0">
            <p className="dashboard-eyebrow">
              {task.project.name}
              {task.category ? ` / ${task.category}` : ""}
            </p>

            <h1 className="mt-2 break-words font-display text-3xl font-bold tracking-tight text-[#713b27] sm:text-4xl">
              {task.title}
            </h1>

            <Link
              href={`/projects/${task.project.id}`}
              className="mt-3 inline-flex text-sm font-semibold text-[#a63b00] hover:text-[#ff702e]"
            >
              View project →
            </Link>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge value={task.status} styles={statusStyles} />
            <Badge value={task.priority} styles={priorityStyles} />
          </div>
        </div>
      </header>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#ffd0c9] bg-[#fff0ed] p-4 text-sm text-[#b6382b]">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadPage}
            className="font-bold underline"
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Main content */}
        <div className="flex flex-col gap-6 lg:col-span-8">
          <Section title="Description">
            <p className="whitespace-pre-wrap text-sm leading-7 text-[#72594f]">
              {task.description || "No description provided."}
            </p>
          </Section>

          {/* Subtasks */}
          <Section title="Subtasks">
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="text-xs text-[#92776a]">
                {completedSubtasks} of {task.subtasks.length} completed
              </p>

              <span className="rounded-full bg-[#fff0e7] px-3 py-1 text-xs font-bold text-[#a63b00]">
                {task.subtasks.length} total
              </span>
            </div>

            {task.subtasks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#e8cfc1] py-8 text-center">
                <p className="text-sm text-[#92776a]">No subtasks yet.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {task.subtasks.map((subtask) => {
                  const completed =
                    subtask.status === "COMPLETED" || subtask.status === "DONE";

                  return (
                    <Link
                      key={subtask.id}
                      href={`/tasks/${subtask.id}`}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#fffdf7] p-4 transition hover:bg-[#fff0e7]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-xs ${
                            completed
                              ? "border-[#638c35] bg-[#a9cf79] text-[#1f3700]"
                              : "border-[#d9c5ba] text-transparent"
                          }`}
                        >
                          ✓
                        </span>

                        <span
                          className={`text-sm font-semibold ${
                            completed
                              ? "text-[#92776a] line-through"
                              : "text-[#713b27]"
                          }`}
                        >
                          {subtask.title}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Badge value={subtask.status} styles={statusStyles} />
                        <span className="text-xs text-[#92776a]">
                          {formatDate(subtask.dueDate)}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </Section>

          {/* Comments */}
          <Section title="Discussion">
            <div className="space-y-4">
              <textarea
                rows={3}
                value={commentText}
                onChange={(event) => setCommentText(event.target.value)}
                placeholder="Write a comment..."
                className="w-full resize-y rounded-xl border border-[#e4d2c8] bg-white px-4 py-3 text-sm text-[#713b27] outline-none transition placeholder:text-[#b9a69c] focus:border-[#ff702e] focus:ring-2 focus:ring-[#ffe7d8]"
              />

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={addComment}
                  disabled={submitting || !commentText.trim()}
                  className="rounded-xl bg-[#ff702e] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#e95b1c] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? "Submitting..." : "Post comment"}
                </button>
              </div>
            </div>

            <div className="my-6 border-t border-[#f0dfd5]" />

            {comments.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm text-[#92776a]">No comments yet.</p>
                <p className="mt-1 text-xs text-[#b9a69c]">
                  Start the discussion with a comment.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {comments.map((comment) => {
                  const isOwner = String(comment.user.id) === String(user?.id);

                  return (
                    <article
                      key={comment.id}
                      className="rounded-xl bg-[#fffdf7] p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-bold text-[#713b27]">
                            {comment.user.name}
                          </p>
                          <p className="mt-1 text-[11px] text-[#92776a]">
                            {new Date(comment.createdAt).toLocaleString()}
                          </p>
                        </div>

                        {isOwner && (
                          <div className="flex gap-3">
                            <button
                              type="button"
                              disabled={submitting}
                              onClick={() => {
                                setEditingId(comment.id);
                                setEditText(comment.content);
                              }}
                              className="text-xs font-bold text-[#a63b00] hover:text-[#ff702e]"
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              disabled={submitting}
                              onClick={() => deleteComment(comment.id)}
                              className="text-xs font-bold text-[#b6382b] hover:underline"
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </div>

                      {editingId === comment.id ? (
                        <div className="mt-4 space-y-3">
                          <textarea
                            rows={3}
                            value={editText}
                            onChange={(event) =>
                              setEditText(event.target.value)
                            }
                            className="w-full rounded-xl border border-[#e4d2c8] bg-white p-3 text-sm text-[#713b27] outline-none focus:border-[#ff702e]"
                          />

                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(null);
                                setEditText("");
                              }}
                              className="rounded-lg px-3 py-2 text-xs font-bold text-[#92776a]"
                            >
                              Cancel
                            </button>

                            <button
                              type="button"
                              disabled={submitting || !editText.trim()}
                              onClick={() => updateComment(comment.id)}
                              className="rounded-lg bg-[#ff702e] px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
                            >
                              Save changes
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#72594f]">
                          {comment.content}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </Section>
        </div>

        {/* Details sidebar */}
        <aside className="dashboard-card p-5 sm:p-6 lg:sticky lg:top-6">
          <h2 className="font-display text-xl font-bold text-[#713b27]">
            Details
          </h2>

          <div className="mt-5 divide-y divide-[#f0dfd5]">
            <div className="flex items-center justify-between gap-3 py-4">
              <span className="text-xs font-semibold text-[#92776a]">
                Status
              </span>
              <Badge value={task.status} styles={statusStyles} />
            </div>

            <div className="flex items-center justify-between gap-3 py-4">
              <span className="text-xs font-semibold text-[#92776a]">
                Priority
              </span>
              <Badge value={task.priority} styles={priorityStyles} />
            </div>

            <div className="flex items-center justify-between gap-3 py-4">
              <span className="text-xs font-semibold text-[#92776a]">
                Assignee
              </span>
              <span className="text-right text-sm font-semibold text-[#713b27]">
                {task.assignedTo?.name || "Unassigned"}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 py-4">
              <span className="text-xs font-semibold text-[#92776a]">
                Created by
              </span>
              <span className="text-right text-sm font-semibold text-[#713b27]">
                {task.createdBy.name}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 py-4">
              <span className="text-xs font-semibold text-[#92776a]">
                Start date
              </span>
              <span className="text-sm font-semibold text-[#713b27]">
                {formatDate(task.startDate)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 py-4">
              <span className="text-xs font-semibold text-[#92776a]">
                Due date
              </span>
              <span className="text-sm font-semibold text-[#713b27]">
                {formatDate(task.dueDate)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 py-4">
              <span className="text-xs font-semibold text-[#92776a]">
                Created
              </span>
              <span className="text-sm font-semibold text-[#713b27]">
                {formatDate(task.createdAt)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 py-4">
              <span className="text-xs font-semibold text-[#92776a]">
                Last updated
              </span>
              <span className="text-sm font-semibold text-[#713b27]">
                {formatDate(task.updatedAt)}
              </span>
            </div>
          </div>

          {task.parent && (
            <div className="mt-5 rounded-xl bg-[#fff0e7] p-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#a63b00]">
                Parent task
              </p>
              <Link
                href={`/tasks/${task.parent.id}`}
                className="mt-2 block text-sm font-bold text-[#713b27] hover:text-[#ff702e]"
              >
                {task.parent.title} →
              </Link>
            </div>
          )}

          <Link
            href={`/projects/${task.project.id}`}
            className="mt-5 flex w-full items-center justify-center rounded-xl border border-[#e4d2c8] px-4 py-3 text-sm font-bold text-[#713b27] transition hover:bg-[#fff0e7]"
          >
            View project
          </Link>
        </aside>
      </div>
    </div>
  );
}
