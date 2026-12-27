"use client";

import { Suspense, useEffect, useState, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import useAuth from "@/src/hooks/useAuth";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: "▦" },
  { name: "Projects", href: "/projects", icon: "▤" },
  { name: "Tasks", href: "/tasks", icon: "✓" },
  { name: "Team", href: "/team", icon: "♙" },
  { name: "Meetings", href: "/meetings", icon: "▣" },
  { name: "Announcements", href: "/announcements", icon: "▱" },
  { name: "Notifications", href: "/notifications", icon: "♧" },
  { name: "Activity", href: "/activity", icon: "◷" },
];

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF702E] text-xl font-bold text-white shadow-sm">
        T<span className="text-[#FFD447]">.</span>
      </div>
      <span className="font-display text-xl font-bold tracking-tight text-[#713B27]">
        TASKFORGE
      </span>
    </div>
  );
}

function DashboardLayoutContent({
  children,
}: Readonly<{ children: ReactNode }>) {
  const { user, loading, error, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const [loggingOut, setLoggingOut] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/");
    }
  }, [loading, user, router]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await logout();
      router.replace("/");
    } catch {
      setLoggingOut(false);
    }
  }

  if (loading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FFFDF7]">
        <span className="loading loading-spinner loading-lg text-[#FF702E]" />
        <span className="ml-3 text-sm font-medium text-[#713B27]">
          {error ? "Checking authentication..." : "Loading Taskforge..."}
        </span>
      </main>
    );
  }

  const initials = user.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  function NavigationLinks() {
    return (
      <nav aria-label="Main navigation" className="flex flex-col gap-1.5">
        {navigation.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" &&
              pathname.startsWith(`${item.href}/`));

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition-all duration-200 ${
                active
                  ? "bg-[#FF702E] text-white shadow-sm"
                  : "text-[#72594F] hover:bg-[#FFF0E7] hover:text-[#A63B00]"
              }`}
            >
              <span className="flex w-6 items-center justify-center text-lg">
                {item.icon}
              </span>
              {item.name}
            </Link>
          );
        })}
      </nav>
    );
  }

  function UserProfile() {
    return (
      <div className="flex items-center justify-between gap-3 border-t border-[#E4E2DD] pt-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#F0DFD5] bg-[#FFE1D2] text-sm font-bold text-[#A63B00]">
            {initials || "U"}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-[#713B27]">
              {user?.name ?? "User"}
            </p>
            <p className="truncate text-xs capitalize text-[#92776A]">
              {user?.role?.replaceAll("_", " ").toLowerCase() ?? ""}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          aria-label="Sign out"
          title="Sign out"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-lg text-[#92776A] transition hover:bg-[#FFF0E7] hover:text-[#A63B00] disabled:opacity-50"
        >
          {loggingOut ? (
            <span className="loading loading-spinner loading-xs" />
          ) : (
            "↗"
          )}
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFDF7] lg:flex">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-[#E4E2DD] bg-white p-5 lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div className="flex flex-col gap-9">
          <Link href="/dashboard" className="px-2">
            <Brand />
          </Link>
          <NavigationLinks />
        </div>
        <UserProfile />
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-[#713B27]/40 lg:hidden"
        />
      )}

      {/* Mobile sidebar drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col justify-between border-r border-[#E4E2DD] bg-white p-5 shadow-xl transition-transform duration-200 lg:hidden ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col gap-9">
          <div className="flex items-center justify-between">
            <Link href="/dashboard">
              <Brand />
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-xl text-[#713B27] hover:bg-[#FFF0E7]"
            >
              ×
            </button>
          </div>

          <NavigationLinks />
        </div>

        <UserProfile />
      </aside>

      {/* Workspace */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        {/* Mobile header */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#E4E2DD] bg-white px-4 py-3 lg:hidden">
          <Link href="/dashboard">
            <Brand />
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4E2DD] text-xl text-[#713B27] hover:bg-[#FFF0E7]"
          >
            ☰
          </button>
        </header>

        {/* Desktop top bar */}
        <header className="hidden items-center justify-between border-b border-[#E4E2DD] bg-white px-8 py-4 lg:flex">
          <div>
            <p className="text-sm font-bold text-[#713B27]">
              Welcome, {user.name}
            </p>
            <p className="mt-0.5 text-xs capitalize text-[#92776A]">
              {user.role.replaceAll("_", " ").toLowerCase()}
            </p>
          </div>

          {user.demo && (
            <span className="rounded-full bg-[#FFF1C2] px-3 py-1.5 text-xs font-bold text-[#806600]">
              Read-only demo
            </span>
          )}
        </header>

        {/* Main content */}
        <main className="w-full flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#FFFDF7]">
          <span className="loading loading-spinner loading-lg text-[#FF702E]" />
          <span className="ml-3 text-sm font-medium text-[#713B27]">
            Loading Taskforge...
          </span>
        </main>
      }
    >
      <DashboardLayoutContent>{children}</DashboardLayoutContent>
    </Suspense>
  );
}
