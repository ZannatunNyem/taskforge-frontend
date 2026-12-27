"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import useAuth from "@/src/hooks/useAuth";

export default function LoginPage() {
  const { user, loading, error, login } = useAuth();
  const router = useRouter();

  const [submitting, setSubmitting] = useState(false);
  const [loginError, setLoginError] = useState("");

  async function handleDemoLogin() {
    setSubmitting(true);
    setLoginError("");

    try {
      await login();
      router.replace("/dashboard");
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#fffdf7]">
        <span className="loading loading-spinner loading-lg text-[#ff702e]" />
      </main>
    );
  }

  if (user) {
    router.replace("/dashboard");
    return null;
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#fffdf7] px-5 py-12">
      {/* Decorative background shapes */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#ffd447]/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-24 h-[30rem] w-[30rem] rounded-full bg-[#ff9b8a]/35 blur-3xl" />
      <div className="pointer-events-none absolute right-[12%] top-[12%] h-20 w-20 rotate-12 rounded-3xl bg-[#a9cf79]/50" />
      <div className="pointer-events-none absolute bottom-[15%] left-[10%] h-12 w-12 rounded-full bg-[#ff702e]/20" />

      <div className="relative z-10 grid w-full max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-20">
        {/* Left side */}
        <section className="mx-auto w-full max-w-lg">
          <div className="mb-12 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ff702e] text-white shadow-lg shadow-orange-200">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-7 w-7"
                aria-hidden="true"
              >
                <path
                  d="M5 7.5 12 3l7 4.5v9L12 21l-7-4.5v-9Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <path
                  d="m9 12 2 2 4-4"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <span className="font-heading text-3xl font-bold tracking-tight text-[#713b27]">
              Taskforge<span className="text-[#ff702e]">.</span>
            </span>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full bg-[#fff0df] px-4 py-2 text-sm font-bold text-[#c65320]">
            <span className="h-2 w-2 rounded-full bg-[#ff702e]" />
            Your work, in one place
          </div>

          <h1 className="mt-7 font-heading text-5xl font-bold leading-[1.08] tracking-tight text-[#713b27] sm:text-6xl">
            Make room for
            <span className="relative mt-2 block text-[#ff702e]">
              great work.
              <svg
                viewBox="0 0 300 15"
                className="mt-1 h-3 w-64"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3 10C72 1 190 1 297 8"
                  stroke="#FFD447"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="mt-7 max-w-md text-lg leading-8 text-[#98715e]">
            Plan projects, organize tasks, and keep your team moving forward.
            Everything you need to get meaningful work done.
          </p>

          {/* Feature highlights */}
          <div className="mt-10 space-y-5">
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#ffe6d7] text-[#e9571b]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <rect
                    x="3"
                    y="4"
                    width="18"
                    height="16"
                    rx="3"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                  <path
                    d="M8 2v4M16 2v4M3 9h18M8 13h3M8 16h6"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <div>
                <p className="font-bold text-[#713b27]">
                  Projects that stay organized
                </p>
                <p className="text-sm text-[#a18372]">
                  Keep tasks and subtasks connected.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fff3c4] text-[#a77b00]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path
                    d="M12 3v18M3 12h18"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="12"
                    cy="12"
                    r="8.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                </svg>
              </div>
              <div>
                <p className="font-bold text-[#713b27]">
                  One clear team workspace
                </p>
                <p className="text-sm text-[#a18372]">
                  Stay aligned with your team.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Login card */}
        <section className="mx-auto w-full max-w-md">
          <div className="rounded-[2rem] border border-[#f2e5d8] bg-white p-7 shadow-[0_25px_80px_rgba(113,59,39,0.10)] sm:p-10">
            <div className="mb-8">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fff0df] text-[#ff702e]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-7 w-7"
                  aria-hidden="true"
                >
                  <path
                    d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <h2 className="font-heading text-3xl font-bold tracking-tight text-[#713b27]">
                Welcome back!
              </h2>
              <p className="mt-3 leading-6 text-[#a18372]">
                Ready to get things done? Enter the demo workspace and explore
                Taskforge.
              </p>
            </div>

            {(loginError || error) && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
              >
                {loginError || error}
              </div>
            )}

            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={submitting}
              className="flex min-h-14 w-full items-center justify-center gap-3 rounded-xl bg-[#ff702e] px-5 py-4 font-bold text-white shadow-lg shadow-orange-200 transition duration-200 hover:-translate-y-0.5 hover:bg-[#e9571b] hover:shadow-xl disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <span className="loading loading-spinner loading-sm" />
                  Opening workspace...
                </>
              ) : (
                <>
                  Continue with demo account
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-5 w-5"
                    aria-hidden="true"
                  >
                    <path
                      d="M5 12h14m-6-6 6 6-6 6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </>
              )}
            </button>

            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-[#f1e6dc]" />
              <span className="text-xs font-semibold uppercase tracking-wider text-[#b69b89]">
                Demo access
              </span>
              <div className="h-px flex-1 bg-[#f1e6dc]" />
            </div>

            <div className="rounded-xl bg-[#fff8ee] p-4">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#ffd447] text-[#713b27]">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <path
                      d="M12 3 14.5 9.5 21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-bold text-[#713b27]">
                    Explore the workspace
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#a18372]">
                    Use the demo account to view sample projects, tasks,
                    meetings, and team activity.
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-8 text-center text-xs text-[#b69b89]">
              By continuing, you enter the Taskforge demonstration workspace.
            </p>
          </div>

          <p className="mt-6 text-center text-sm font-medium text-[#a18372]">
            Built to make teamwork feel simpler.
            <span className="ml-1 text-[#ff702e]">✦</span>
          </p>
        </section>
      </div>
    </main>
  );
}
