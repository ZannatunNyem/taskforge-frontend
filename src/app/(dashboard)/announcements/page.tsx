"use client";

import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/src/lib/api";
import useAuth from "@/src/hooks/useAuth";

interface Announcement {
  id: string | number;
  title: string;
  content: string;
  priority: string;
  publishedAt?: string | null;
  expiresAt?: string | null;
  createdAt: string;
  createdBy: {
    id: string | number;
    name: string;
    email: string;
  };
  recipients?: {
    id: string | number;
    userId: string | number;
    readAt?: string | null;
    acknowledgedAt?: string | null;
    user: {
      id: string | number;
      name: string;
      email: string;
      role: string;
    };
  }[];
}

function formatDate(value?: string | null) {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not specified";

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function priorityStyle(priority: string) {
  switch (priority.toUpperCase()) {
    case "URGENT":
      return {
        badge: "bg-[#FFDAD6] text-[#BA1A1A]",
        dot: "bg-[#BA1A1A]",
        label: "Urgent",
      };
    case "HIGH":
      return {
        badge: "bg-[#FFF1C2] text-[#917400]",
        dot: "bg-[#E7BD39]",
        label: "High priority",
      };
    case "LOW":
      return {
        badge: "bg-[#E9F6D7] text-[#47681E]",
        dot: "bg-[#9BCB60]",
        label: "Low priority",
      };
    default:
      return {
        badge: "bg-[#FFE1D2] text-[#A63B00]",
        dot: "bg-[#FF702E]",
        label: "Normal",
      };
  }
}

export default function AnnouncementsPage() {
  const { user } = useAuth();

  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("ALL");

  useEffect(() => {
    async function loadAnnouncements() {
      try {
        const data = await apiRequest<Announcement[]>("/announcements");
        setAnnouncements(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load announcements",
        );
      } finally {
        setLoading(false);
      }
    }

    loadAnnouncements();
  }, []);

  const sortedAnnouncements = useMemo(() => {
    return [...announcements].sort((a, b) => {
      const dateA = new Date(a.publishedAt || a.createdAt).getTime();
      const dateB = new Date(b.publishedAt || b.createdAt).getTime();
      return dateB - dateA;
    });
  }, [announcements]);

  const filteredAnnouncements = useMemo(() => {
    return sortedAnnouncements.filter((announcement) => {
      const matchesSearch =
        announcement.title.toLowerCase().includes(search.toLowerCase()) ||
        announcement.content.toLowerCase().includes(search.toLowerCase()) ||
        announcement.createdBy.name
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesPriority =
        priorityFilter === "ALL" ||
        announcement.priority.toUpperCase() === priorityFilter;

      return matchesSearch && matchesPriority;
    });
  }, [sortedAnnouncements, search, priorityFilter]);

  const currentRecipient = (announcement: Announcement) =>
    announcement.recipients?.find(
      (recipient) => String(recipient.userId) === String(user?.id),
    );

  const readCount = announcements.filter(
    (announcement) => currentRecipient(announcement)?.readAt,
  ).length;

  const acknowledgedCount = announcements.filter(
    (announcement) => currentRecipient(announcement)?.acknowledgedAt,
  ).length;

  const featuredAnnouncement = filteredAnnouncements[0];
  const remainingAnnouncements = filteredAnnouncements.slice(1);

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
          Unable to load announcements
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
          <p className="dashboard-eyebrow">COMPANY BROADCASTS</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#713B27] sm:text-4xl">
            Announcements
          </h1>
          <p className="mt-2 text-sm text-[#92776A] sm:text-base">
            Important updates and notices from your team.
          </p>
        </div>

        {user?.demo && (
          <span className="w-fit rounded-full bg-[#F2F1EB] px-4 py-2 text-xs font-semibold text-[#72594F]">
            Read-only demo
          </span>
        )}
      </header>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          label="Total announcements"
          value={announcements.length}
          icon="▤"
          color="bg-[#FFE7D9] text-[#A63B00]"
        />

        <SummaryCard
          label="Read by you"
          value={readCount}
          icon="✓"
          color="bg-[#E9F6D7] text-[#47681E]"
        />

        <SummaryCard
          label="Acknowledged"
          value={acknowledgedCount}
          icon="✦"
          color="bg-[#FFF1C2] text-[#917400]"
        />
      </section>

      {/* Search and filters */}
      <section className="flex flex-col gap-3 sm:flex-row">
        <label className="flex flex-1 items-center gap-3 rounded-xl border border-[#E4E2DD] bg-white px-4 py-3 focus-within:border-[#FF702E]">
          <span className="text-lg text-[#A48A7E]">⌕</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search announcements..."
            className="w-full bg-transparent text-sm text-[#713B27] outline-none placeholder:text-[#B49B90]"
          />
        </label>

        <select
          value={priorityFilter}
          onChange={(event) => setPriorityFilter(event.target.value)}
          className="rounded-xl border border-[#E4E2DD] bg-white px-4 py-3 text-sm font-medium text-[#713B27] outline-none focus:border-[#FF702E]"
        >
          <option value="ALL">All priorities</option>
          <option value="URGENT">Urgent</option>
          <option value="HIGH">High</option>
          <option value="NORMAL">Normal</option>
          <option value="LOW">Low</option>
        </select>
      </section>

      {/* Announcement feed */}
      {filteredAnnouncements.length === 0 ? (
        <div className="rounded-2xl border border-[#E4E2DD] bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF0E7] text-2xl text-[#A63B00]">
            ▤
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-[#713B27]">
            No announcements found
          </h2>
          <p className="mt-2 text-sm text-[#92776A]">
            {announcements.length === 0
              ? "There are no announcements available right now."
              : "Try changing your search or priority filter."}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Featured announcement */}
          {featuredAnnouncement && (
            <AnnouncementCard
              announcement={featuredAnnouncement}
              recipient={currentRecipient(featuredAnnouncement)}
              featured
            />
          )}

          {/* Remaining announcements */}
          {remainingAnnouncements.length > 0 && (
            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-[#713B27]">
                  More announcements
                </h2>
                <span className="text-xs font-semibold text-[#92776A]">
                  {remainingAnnouncements.length} posts
                </span>
              </div>

              <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2">
                {remainingAnnouncements.map((announcement) => (
                  <AnnouncementCard
                    key={announcement.id}
                    announcement={announcement}
                    recipient={currentRecipient(announcement)}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  );
}

function AnnouncementCard({
  announcement,
  recipient,
  featured = false,
}: {
  announcement: Announcement;
  recipient?: Announcement["recipients"] extends (infer T)[] | undefined
    ? T
    : never;
  featured?: boolean;
}) {
  const style = priorityStyle(announcement.priority);

  return (
    <article
      className={`flex h-full flex-col justify-between gap-5 rounded-2xl border p-5 transition duration-200 hover:-translate-y-1 hover:shadow-lg sm:p-6 ${
        featured
          ? "border-[#F2D18A] bg-[#FFF4D5] shadow-sm sm:p-8"
          : "dashboard-card dashboard-card-hover"
      }`}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span
            className={`rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider ${style.badge}`}
          >
            {style.label}
          </span>

          <span className="text-xs font-medium text-[#92776A]">
            {formatDate(announcement.publishedAt || announcement.createdAt)}
          </span>
        </div>

        <h2
          className={`mt-5 font-display font-bold leading-snug text-[#713B27] ${
            featured ? "text-2xl sm:text-3xl" : "text-xl"
          }`}
        >
          {announcement.title}
        </h2>

        <p
          className={`mt-4 whitespace-pre-wrap text-sm leading-7 text-[#72594F] ${
            featured ? "max-w-3xl sm:text-base" : ""
          }`}
        >
          {announcement.content}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E4D7CC] pt-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FF702E] font-display text-sm font-bold text-white">
            {announcement.createdBy?.name?.charAt(0)?.toUpperCase() || "?"}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-[#713B27]">
              {announcement.createdBy?.name || "Unknown"}
            </p>
            <p className="text-xs text-[#92776A]">Announcement author</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {recipient && (
            <>
              <span
                className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                  recipient.readAt
                    ? "bg-[#E9F6D7] text-[#47681E]"
                    : "bg-[#F2F1EB] text-[#72594F]"
                }`}
              >
                {recipient.readAt ? "Read" : "Unread"}
              </span>

              {recipient.acknowledgedAt && (
                <span className="rounded-full bg-[#D6FEA2] px-2.5 py-1 text-[10px] font-bold text-[#314F05]">
                  Acknowledged
                </span>
              )}
            </>
          )}
        </div>
      </div>

      {announcement.expiresAt && (
        <p className="text-xs text-[#92776A]">
          Expires: {formatDate(announcement.expiresAt)}
        </p>
      )}
    </article>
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
