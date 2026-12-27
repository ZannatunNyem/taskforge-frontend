"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import useAuth from "@/src/hooks/useAuth";

export default function HomePage() {
  const { user, loading, error, login } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace("/dashboard");
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <span className="loading loading-spinner loading-lg" />
        <p className="ml-3">Connecting to Taskforge...</p>
      </main>
    );
  }

  if (error || !user) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4">
        <h1 className="text-3xl font-bold">Taskforge</h1>
        <p className="text-error">{error || "Authentication required."}</p>
        <button className="btn btn-primary" onClick={() => login()}>
          Retry connection
        </button>
      </main>
    );
  }

  return null;
}
