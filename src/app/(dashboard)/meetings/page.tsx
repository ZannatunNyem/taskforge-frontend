"use client";

import { useEffect, useMemo, useState } from "react";
import useAuth from "@/src/hooks/useAuth";
import { apiRequest } from "@/src/lib/api";

interface MeetingAttendee {
  id: string;
  attendanceStatus: string;
  user: {
    id: string | number;
    name: string;
    email: string;
    role: string;
  };
}

interface Meeting {
  id: string | number;
  title: string;
  description?: string | null;
  agenda?: string | null;
  startAt: string;
  endAt: string;
  location?: string | null;
  meetingLink?: string | null;
  status: string;
  createdBy: {
    id: string | number;
    name: string;
    email: string;
  };
  attendees: MeetingAttendee[];
}

const eventColors = [
  "bg-[#FFE1D2] border-[#FF702E] text-[#713B27]",
  "bg-[#FFF1C2] border-[#E7BD39] text-[#713B27]",
  "bg-[#D6FEA2] border-[#9BCB60] text-[#314F05]",
  "bg-[#FFE0DC] border-[#FF9B8A] text-[#713B27]",
];

function getWeekStart(date: Date) {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  result.setDate(result.getDate() - result.getDay());
  return result;
}

function addDays(date: Date, amount: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
}

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function getMeetingDate(value: string) {
  return new Date(value);
}

function sameDay(first: Date, second: Date) {
  return dateKey(first) === dateKey(second);
}

function formatTime(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Time unavailable";

  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatDuration(startAt: string, endAt: string) {
  const difference = new Date(endAt).getTime() - new Date(startAt).getTime();

  if (!Number.isFinite(difference) || difference <= 0) return "";

  const minutes = Math.round(difference / 60000);

  if (minutes < 60) return `${minutes}m`;

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return remainingMinutes ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
}

function formatMonth(date: Date) {
  return date.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

function formatWeekRange(start: Date, end: Date) {
  const sameMonth = start.getMonth() === end.getMonth();
  const sameYear = start.getFullYear() === end.getFullYear();

  if (sameMonth) {
    return `${start.toLocaleDateString("en-US", {
      month: "short",
    })} ${start.getDate()} – ${end.getDate()}`;
  }

  if (sameYear) {
    return `${start.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    })} – ${end.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    })}`;
  }

  return `${start.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })} – ${end.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })}`;
}

function getStatusStyle(status: string) {
  const normalized = status.toUpperCase();

  if (normalized === "CANCELLED") {
    return "bg-[#FFDAD6] text-[#BA1A1A]";
  }

  if (normalized === "COMPLETED") {
    return "bg-[#D6FEA2] text-[#314F05]";
  }

  if (normalized === "IN_PROGRESS") {
    return "bg-[#FFF1C2] text-[#725900]";
  }

  return "bg-[#FFE1D2] text-[#A63B00]";
}

export default function MeetingsPage() {
  const { user } = useAuth();

  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [weekStart, setWeekStart] = useState(() => getWeekStart(new Date()));

  useEffect(() => {
    async function loadMeetings() {
      try {
        const data = await apiRequest<Meeting[]>("/meetings");
        setMeetings(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load meetings",
        );
      } finally {
        setLoading(false);
      }
    }

    loadMeetings();
  }, []);

  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)),
    [weekStart],
  );

  const selectedMeetings = useMemo(() => {
    return meetings
      .filter((meeting) => {
        const date = getMeetingDate(meeting.startAt);
        return !Number.isNaN(date.getTime()) && sameDay(date, selectedDate);
      })
      .sort(
        (a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime(),
      );
  }, [meetings, selectedDate]);

  const today = new Date();

  const upcomingCount = meetings.filter(
    (meeting) =>
      new Date(meeting.startAt).getTime() >= today.getTime() &&
      meeting.status?.toUpperCase() !== "CANCELLED",
  ).length;

  const handleWeekChange = (direction: number) => {
    const nextWeek = addDays(weekStart, direction * 7);
    setWeekStart(nextWeek);
    setSelectedDate(nextWeek);
  };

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
        <p className="font-semibold text-red-700">Unable to load meetings</p>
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
      {/* Page header */}
      <header className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="dashboard-eyebrow">
            {formatMonth(today)} · {upcomingCount} upcoming
          </p>

          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#713B27] sm:text-4xl">
            Meetings calendar
          </h1>

          <p className="mt-2 text-sm text-[#92776A] sm:text-base">
            Keep track of your team's meetings and schedules.
          </p>
        </div>

        {user?.demo && (
          <span className="w-fit rounded-full bg-[#F2F1EB] px-4 py-2 text-xs font-semibold text-[#72594F]">
            Read-only demo
          </span>
        )}
      </header>

      {/* Summary */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          label="Total meetings"
          value={meetings.length}
          icon="▦"
          color="bg-[#FFE7D9] text-[#A63B00]"
        />

        <SummaryCard
          label="Upcoming meetings"
          value={upcomingCount}
          icon="◷"
          color="bg-[#FFF1C2] text-[#917400]"
        />

        <SummaryCard
          label="Selected day"
          value={selectedMeetings.length}
          icon="▣"
          color="bg-[#E9F6D7] text-[#47681E]"
        />
      </section>

      {/* Calendar and agenda */}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        {/* Weekly calendar */}
        <section className="dashboard-card min-w-0 p-4 sm:p-6 xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold text-[#713B27]">
                Weekly schedule
              </h2>
              <p className="mt-1 text-sm text-[#92776A]">
                {formatWeekRange(weekStart, addDays(weekStart, 6))}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const currentWeek = getWeekStart(new Date());
                  setWeekStart(currentWeek);
                  setSelectedDate(new Date());
                }}
                className="rounded-xl border border-[#E4E2DD] px-3 py-2 text-xs font-bold text-[#713B27] transition hover:bg-[#FFF0E7]"
              >
                Today
              </button>

              <button
                type="button"
                onClick={() => handleWeekChange(-1)}
                aria-label="Previous week"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4E2DD] text-lg text-[#713B27] transition hover:bg-[#FFF0E7]"
              >
                ‹
              </button>

              <button
                type="button"
                onClick={() => handleWeekChange(1)}
                aria-label="Next week"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4E2DD] text-lg text-[#713B27] transition hover:bg-[#FFF0E7]"
              >
                ›
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-7">
            {weekDays.map((day) => {
              const dayMeetings = meetings
                .filter((meeting) => {
                  const date = getMeetingDate(meeting.startAt);
                  return !Number.isNaN(date.getTime()) && sameDay(date, day);
                })
                .sort(
                  (a, b) =>
                    new Date(a.startAt).getTime() -
                    new Date(b.startAt).getTime(),
                );

              const isSelected = sameDay(day, selectedDate);
              const isToday = sameDay(day, today);

              return (
                <button
                  type="button"
                  key={dateKey(day)}
                  onClick={() => setSelectedDate(day)}
                  className={`flex min-h-[180px] flex-col gap-3 rounded-2xl border p-3 text-left transition ${
                    isSelected
                      ? "border-[#FF702E] bg-[#FFF0E7] ring-1 ring-[#FF702E]"
                      : "border-[#E4E2DD] bg-[#FEFCF6] hover:border-[#FFB18F] hover:bg-[#FFFAF5]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#92776A]">
                        {day.toLocaleDateString("en-US", {
                          weekday: "short",
                        })}
                      </p>
                      <p
                        className={`mt-1 font-display text-2xl font-bold ${
                          isSelected ? "text-[#A63B00]" : "text-[#713B27]"
                        }`}
                      >
                        {day.getDate()}
                      </p>
                    </div>

                    {isToday && (
                      <span className="rounded-full bg-[#FF702E] px-2 py-1 text-[9px] font-bold text-white">
                        TODAY
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col gap-2">
                    {dayMeetings.slice(0, 3).map((meeting, index) => (
                      <div
                        key={meeting.id}
                        className={`rounded-lg border-l-[3px] p-2 ${eventColors[index % eventColors.length]}`}
                      >
                        <p className="text-[10px] font-bold opacity-80">
                          {formatTime(meeting.startAt)}
                        </p>
                        <p className="mt-1 line-clamp-2 text-xs font-bold leading-snug">
                          {meeting.title}
                        </p>
                      </div>
                    ))}

                    {dayMeetings.length > 3 && (
                      <p className="text-[10px] font-bold text-[#A63B00]">
                        +{dayMeetings.length - 3} more
                      </p>
                    )}

                    {dayMeetings.length === 0 && (
                      <p className="mt-2 text-xs text-[#B49B90]">No meetings</p>
                    )}
                  </div>

                  {dayMeetings.length > 0 && (
                    <p className="text-[10px] font-semibold text-[#92776A]">
                      {dayMeetings.length}{" "}
                      {dayMeetings.length === 1 ? "meeting" : "meetings"}
                    </p>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-[#E4E2DD] pt-4 text-xs text-[#92776A]">
            <span className="font-semibold text-[#713B27]">
              Meeting categories
            </span>
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#FF702E]" />
              Meetings
            </span>
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#E7BD39]" />
              Scheduled
            </span>
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#9BCB60]" />
              Team events
            </span>
          </div>
        </section>

        {/* Selected day agenda */}
        <aside className="dashboard-card p-5 sm:p-6 xl:col-span-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="dashboard-eyebrow">YOUR SCHEDULE</p>
              <h2 className="mt-2 font-display text-xl font-bold text-[#713B27]">
                Daily agenda
              </h2>
              <p className="mt-1 text-sm text-[#92776A]">
                {selectedDate.toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </div>

            <span className="rounded-xl bg-[#FFE7D9] px-3 py-2 text-sm font-bold text-[#A63B00]">
              {selectedMeetings.length}
            </span>
          </div>

          {selectedMeetings.length === 0 ? (
            <div className="mt-6 rounded-2xl bg-[#FEFCF6] px-4 py-10 text-center">
              <span className="text-3xl text-[#C4A499]">◷</span>
              <p className="mt-3 font-semibold text-[#713B27]">
                No meetings scheduled
              </p>
              <p className="mt-1 text-xs text-[#92776A]">
                There are no meetings on this day.
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {selectedMeetings.map((meeting, index) => {
                const currentAttendee = meeting.attendees?.find(
                  (attendee) => String(attendee.user.id) === String(user?.id),
                );

                const status = meeting.status?.replaceAll("_", " ");

                return (
                  <article
                    key={meeting.id}
                    className="rounded-2xl border border-[#E4E2DD] bg-[#FEFCF6] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#A63B00]">
                        {formatTime(meeting.startAt)}
                        {formatDuration(meeting.startAt, meeting.endAt) &&
                          ` · ${formatDuration(meeting.startAt, meeting.endAt)}`}
                      </span>

                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${getStatusStyle(meeting.status)}`}
                      >
                        {status || "SCHEDULED"}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-base font-bold text-[#713B27]">
                      {meeting.title}
                    </h3>

                    {meeting.description && (
                      <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#92776A]">
                        {meeting.description}
                      </p>
                    )}

                    <div className="mt-4 space-y-2 text-xs text-[#72594F]">
                      <p>
                        <span className="font-bold">Organized by:</span>{" "}
                        {meeting.createdBy?.name || "Unknown"}
                      </p>

                      {meeting.location && (
                        <p>
                          <span className="font-bold">Location:</span>{" "}
                          {meeting.location}
                        </p>
                      )}

                      <p>
                        <span className="font-bold">Attendees:</span>{" "}
                        {meeting.attendees?.length || 0}
                      </p>

                      {currentAttendee && (
                        <p>
                          <span className="font-bold">Your attendance:</span>{" "}
                          {currentAttendee.attendanceStatus.replaceAll(
                            "_",
                            " ",
                          )}
                        </p>
                      )}
                    </div>

                    {meeting.meetingLink && (
                      <a
                        href={meeting.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF702E] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#E85C1E]"
                      >
                        Join meeting <span>↗</span>
                      </a>
                    )}

                    {meeting.agenda && (
                      <details className="mt-4 rounded-xl bg-white p-3">
                        <summary className="cursor-pointer text-xs font-bold text-[#713B27]">
                          View agenda
                        </summary>
                        <p className="mt-3 whitespace-pre-wrap text-xs leading-relaxed text-[#92776A]">
                          {meeting.agenda}
                        </p>
                      </details>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </aside>
      </div>

      {/* Full meeting list */}
      <section className="dashboard-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E2DD] p-5 sm:p-6">
          <div>
            <h2 className="font-display text-xl font-bold text-[#713B27]">
              All meetings
            </h2>
            <p className="mt-1 text-sm text-[#92776A]">
              Every meeting available in your workspace.
            </p>
          </div>

          <span className="rounded-full bg-[#FFF0E7] px-3 py-1.5 text-xs font-bold text-[#A63B00]">
            {meetings.length} total
          </span>
        </div>

        {meetings.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <p className="font-semibold text-[#713B27]">
              No meetings scheduled
            </p>
            <p className="mt-2 text-sm text-[#92776A]">
              Scheduled meetings will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-[#FEFCF6]">
                <tr className="text-[11px] font-bold uppercase tracking-wider text-[#92776A]">
                  <th className="px-6 py-4">Meeting</th>
                  <th className="px-6 py-4">Date & time</th>
                  <th className="px-6 py-4">Organizer</th>
                  <th className="px-6 py-4">Attendees</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F0E7E1]">
                {[...meetings]
                  .sort(
                    (a, b) =>
                      new Date(a.startAt).getTime() -
                      new Date(b.startAt).getTime(),
                  )
                  .map((meeting) => (
                    <tr
                      key={meeting.id}
                      className="transition hover:bg-[#FFFAF5]"
                    >
                      <td className="px-6 py-4">
                        <p className="text-sm font-bold text-[#713B27]">
                          {meeting.title}
                        </p>
                        {meeting.location && (
                          <p className="mt-1 text-xs text-[#92776A]">
                            {meeting.location}
                          </p>
                        )}
                      </td>

                      <td className="px-6 py-4 text-sm text-[#72594F]">
                        {new Date(meeting.startAt).toLocaleString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </td>

                      <td className="px-6 py-4 text-sm text-[#72594F]">
                        {meeting.createdBy?.name || "Unknown"}
                      </td>

                      <td className="px-6 py-4 text-sm text-[#72594F]">
                        {meeting.attendees?.length || 0}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${getStatusStyle(meeting.status)}`}
                        >
                          {meeting.status?.replaceAll("_", " ") || "UNKNOWN"}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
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
        className={`flex h-12 w-12 items-center justify-center rounded-2xl text-2xl ${color}`}
      >
        {icon}
      </div>
    </article>
  );
}
