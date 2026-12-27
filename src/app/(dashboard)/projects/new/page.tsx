"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import useAuth from "@/src/hooks/useAuth";
import { apiRequest } from "@/src/lib/api";

export default function NewProjectPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const project = await apiRequest<{ id: number | string }>("/projects", {
        method: "POST",
        body: JSON.stringify({
          name,
          description: description || undefined,
          status: "PLANNING",
          startDate: startDate || undefined,
          dueDate: dueDate || undefined,
        }),
      });

      router.push(`/projects/${project.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create project");
    } finally {
      setLoading(false);
    }
  }

  if (user?.demo) {
    return (
      <div className="mx-auto max-w-2xl">
        <Link href="/projects" className="link link-primary text-sm">
          ← Back to projects
        </Link>

        <div className="mt-6 rounded-xl border border-base-300 bg-base-100 p-8">
          <h1 className="text-2xl font-bold">Create a project</h1>
          <p className="mt-3 text-base-content/60">
            Project creation is disabled in the read-only demo account.
          </p>
          <Link href="/projects" className="btn btn-primary mt-6">
            View projects
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/projects" className="link link-primary text-sm">
        ← Back to projects
      </Link>

      <div className="mt-6 rounded-xl border border-base-300 bg-base-100 p-6 md:p-8">
        <h1 className="text-2xl font-bold">Create a project</h1>
        <p className="mt-1 text-sm text-base-content/60">
          Add a new project to Taskforge.
        </p>

        {error && (
          <div className="alert alert-error mt-6">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="label">
              <span className="label-text font-medium">Project name</span>
            </label>
            <input
              className="input input-bordered w-full"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter project name"
              required
            />
          </div>

          <div>
            <label className="label">
              <span className="label-text font-medium">Description</span>
            </label>
            <textarea
              className="textarea textarea-bordered w-full"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe this project"
              rows={4}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label">
                <span className="label-text font-medium">Start date</span>
              </label>
              <input
                type="date"
                className="input input-bordered w-full"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div>
              <label className="label">
                <span className="label-text font-medium">Due date</span>
              </label>
              <input
                type="date"
                className="input input-bordered w-full"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                min={startDate || undefined}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <Link href="/projects" className="btn btn-ghost">
              Cancel
            </Link>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? (
                <span className="loading loading-spinner loading-sm" />
              ) : (
                "Create project"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
