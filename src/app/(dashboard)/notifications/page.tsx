"use client";

import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/src/lib/api";
import useAuth from "@/src/hooks/useAuth";

interface Notification {
  id: string | number;
  title: string;
  message: string;
  type: string;
  entityType?: string | null;
  entityId?: string | null;
  isRead: boolean;
  createdAt: string;
}

type FilterType = "ALL" | "UNREAD" | "MENTIONS";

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

function relativeTime(value: string) {
  const date = new Date(value);
  const difference = Date.now() - date.getTime();

  if (Number.isNaN(difference)) return "Date unavailable";

  const minutes = Math.floor(difference / 60000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;

  return formatDate(value);
}

function getNotificationStyle(type: string) {
  const normalized = type.toUpperCase();

  if (normalized.includes("MEETING")) {
    return {
      icon: "▦",
      color: "bg-[#FFF1C2] text-[#917400]",
    };
  }

  if (normalized.includes("ANNOUNCEMENT")) {
    return {
      icon: "◈",
      color: "bg-[#D6FEA2] text-[#314F05]",
    };
  }

  if (normalized.includes("MENTION")) {
    return {
      icon: "@",
      color: "bg-[#FFE0DC] text-[#A63B00]",
    };
  }

  if (normalized.includes("TASK")) {
    return {
      icon: "✓",
      color: "bg-[#FFE1D2] text-[#A63B00]",
    };
  }

  return {
    icon: "•",
    color: "bg-[#F2F1EB] text-[#72594F]",
  };
}

function getEntityUrl(notification: Notification) {
  if (!notification.entityId || !notification.entityType) {
    return null;
  }

  const id = encodeURIComponent(notification.entityId);

  switch (notification.entityType.toUpperCase()) {
    case "TASK":
      return `/tasks/${id}`;

    case "MEETING":
      return "/meetings";

    case "ANNOUNCEMENT":
      return "/announcements";

    case "PROJECT":
      return `/projects/${id}`;

    default:
      return null;
  }
}

export default function NotificationsPage() {
  const { user } = useAuth();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<FilterType>("ALL");
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function loadNotifications() {
      try {
        const data = await apiRequest<Notification[]>("/notifications");
        setNotifications(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load notifications",
        );
      } finally {
        setLoading(false);
      }
    }

    loadNotifications();
  }, []);

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead,
  ).length;

  const mentionCount = notifications.filter((notification) =>
    notification.type.toUpperCase().includes("MENTION"),
  ).length;

  const filteredNotifications = useMemo(() => {
    return [...notifications]
      .filter((notification) => {
        if (filter === "UNREAD" && notification.isRead) {
          return false;
        }

        if (
          filter === "MENTIONS" &&
          !notification.type.toUpperCase().includes("MENTION")
        ) {
          return false;
        }

        const query = search.toLowerCase().trim();

        if (!query) return true;

        return (
          notification.title.toLowerCase().includes(query) ||
          notification.message.toLowerCase().includes(query) ||
          notification.type.toLowerCase().includes(query)
        );
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }, [notifications, filter, search]);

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
          Unable to load notifications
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
      {/* Header */}
      <header className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="dashboard-eyebrow">{unreadCount} UNREAD ALERTS</p>

          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#713B27] sm:text-4xl">
            Notifications
          </h1>

          <p className="mt-2 text-sm text-[#92776A] sm:text-base">
            Stay on top of your tasks, updates, and team activity.
          </p>
        </div>

        {user?.demo && (
          <span className="w-fit rounded-full bg-[#F2F1EB] px-4 py-2 text-xs font-semibold text-[#72594F]">
            Read-only demo
          </span>
        )}
      </header>

      {/* Summary */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SummaryCard
          label="Total notifications"
          value={notifications.length}
          icon="▤"
          color="bg-[#FFE7D9] text-[#A63B00]"
        />

        <SummaryCard
          label="Unread notifications"
          value={unreadCount}
          icon="●"
          color="bg-[#FFF1C2] text-[#917400]"
        />
      </section>

      {/* Filters */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { value: "ALL", label: "All", count: notifications.length },
              { value: "UNREAD", label: "Unread", count: unreadCount },
              { value: "MENTIONS", label: "Mentions", count: mentionCount },
            ] as const
          ).map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              className={`rounded-full px-4 py-2.5 text-xs font-bold transition ${
                filter === item.value
                  ? "bg-[#713B27] text-white shadow-sm"
                  : "border border-[#E4E2DD] bg-white text-[#72594F] hover:bg-[#FFF0E7]"
              }`}
            >
              {item.label} ({item.count})
            </button>
          ))}
        </div>

        <label className="flex items-center gap-3 rounded-xl border border-[#E4E2DD] bg-white px-4 py-3 focus-within:border-[#FF702E]">
          <span className="text-lg text-[#A48A7E]">⌕</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search notifications..."
            className="w-full bg-transparent text-sm text-[#713B27] outline-none placeholder:text-[#B49B90]"
          />
        </label>
      </section>

      {/* Notification list */}
      <section className="overflow-hidden rounded-2xl border border-[#E4E2DD] bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E2DD] p-5 sm:px-6">
          <div>
            <h2 className="font-display text-xl font-bold text-[#713B27]">
              Your notifications
            </h2>
            <p className="mt-1 text-xs text-[#92776A]">
              Your latest workspace updates.
            </p>
          </div>

          <span className="rounded-full bg-[#FFF0E7] px-3 py-1.5 text-xs font-bold text-[#A63B00]">
            {filteredNotifications.length} shown
          </span>
        </div>

        {filteredNotifications.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF0E7] text-2xl text-[#A63B00]">
              ✓
            </div>

            <h3 className="mt-4 font-display text-lg font-bold text-[#713B27]">
              {notifications.length === 0
                ? "You're all caught up"
                : "No matching notifications"}
            </h3>

            <p className="mt-2 text-sm text-[#92776A]">
              {notifications.length === 0
                ? "New notifications will appear here."
                : "Try another filter or search term."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#F0E7E1]">
            {filteredNotifications.map((notification) => {
              const style = getNotificationStyle(notification.type);
              const entityUrl = getEntityUrl(notification);

              const content = (
                <div
                  className={`flex items-start justify-between gap-4 p-5 transition sm:px-6 ${
                    !notification.isRead
                      ? "bg-[#FFF7F1] hover:bg-[#FFF0E7]"
                      : "bg-white hover:bg-[#FEFCF6]"
                  }`}
                >
                  <div className="flex min-w-0 items-start gap-4">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg font-bold ${style.color}`}
                    >
                      {style.icon}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-[#713B27]">
                          {notification.title}
                        </h3>

                        {!notification.isRead && (
                          <span className="h-2 w-2 rounded-full bg-[#FF702E]" />
                        )}
                      </div>

                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#72594F]">
                        {notification.message}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-[#92776A]">
                        <span>{relativeTime(notification.createdAt)}</span>
                        <span>·</span>
                        <span>{formatDate(notification.createdAt)}</span>
                        <span>·</span>
                        <span className="rounded-full bg-[#F2F1EB] px-2 py-1 font-semibold">
                          {notification.type.replaceAll("_", " ")}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        notification.isRead
                          ? "bg-[#F2F1EB] text-[#72594F]"
                          : "bg-[#FFE1D2] text-[#A63B00]"
                      }`}
                    >
                      {notification.isRead ? "Read" : "Unread"}
                    </span>

                    {entityUrl && (
                      <span className="text-xs font-bold text-[#A63B00]">
                        View ↗
                      </span>
                    )}
                  </div>
                </div>
              );

              return entityUrl ? (
                <a key={notification.id} href={entityUrl} className="block">
                  {content}
                </a>
              ) : (
                <article key={notification.id}>{content}</article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

function SummaryCard({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: number;
  icon: string;
  color: string;
}) {
  return (
    <article className="dashboard-card flex items-center justify-between p-5">
      <div>
        <p className="text-sm font-medium text-[#92776A]">{label}</p>
        <p className="mt-2 font-display text-3xl font-bold text-[#713B27]">
          {value}
        </p>
      </div>

      <div
        className={`flex h-12 w-12 items-center justify-center rounded-2xl text-2xl font-bold ${color}`}
      >
        {icon}
      </div>
    </article>
  );
}
