"use client";

import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/src/lib/api";

interface TeamMember {
  id: string | number;
  name: string;
  email: string;
  role: string;
  profileImage?: string | null;
  isActive: boolean;
  createdAt: string;
}

const roleStyles: Record<string, string> = {
  ADMIN: "bg-[#FFE1D2] text-[#A63B00]",
  MANAGER: "bg-[#FFF0B8] text-[#725900]",
  EMPLOYEE: "bg-[#D6FEA2] text-[#314F05]",
};

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function formatDate(date: string) {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function TeamPage() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  useEffect(() => {
    async function loadTeam() {
      try {
        const data = await apiRequest<TeamMember[]>("/users");
        setMembers(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load team");
      } finally {
        setLoading(false);
      }
    }

    loadTeam();
  }, []);

  const filteredMembers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return members.filter((member) => {
      const matchesSearch =
        !query ||
        member.name?.toLowerCase().includes(query) ||
        member.email?.toLowerCase().includes(query);

      const matchesRole = roleFilter === "ALL" || member.role === roleFilter;

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && member.isActive) ||
        (statusFilter === "INACTIVE" && !member.isActive);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [members, search, roleFilter, statusFilter]);

  const activeCount = members.filter((member) => member.isActive).length;
  const adminCount = members.filter((member) => member.role === "ADMIN").length;

  const roleOptions = Array.from(
    new Set(members.map((member) => member.role).filter(Boolean)),
  );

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
        <p className="font-semibold text-red-700">Unable to load team</p>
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
    <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-8">
      {/* Header */}
      <header className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="dashboard-eyebrow">WORKSPACE DIRECTORY</p>

          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#713B27] sm:text-4xl">
            Team management
          </h1>

          <p className="mt-2 text-sm text-[#92776A] sm:text-base">
            Manage your workspace members and view their roles.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-xl bg-[#FFF0E7] px-4 py-3 md:self-auto">
          <span className="material-symbols-outlined text-xl text-[#A63B00]">
            groups
          </span>
          <span className="text-sm font-semibold text-[#713B27]">
            {members.length} members
          </span>
        </div>
      </header>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total members"
          value={members.length}
          icon="groups"
          background="bg-[#FFE7D9]"
          iconColor="text-[#A63B00]"
        />

        <StatCard
          label="Active members"
          value={activeCount}
          icon="verified_user"
          background="bg-[#E9F6D7]"
          iconColor="text-[#47681E]"
        />

        <StatCard
          label="Administrators"
          value={adminCount}
          icon="shield_person"
          background="bg-[#FFF1C2]"
          iconColor="text-[#917400]"
        />
      </section>

      {/* Member cards */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#713B27]">
              Workspace members
            </h2>
            <p className="mt-1 text-sm text-[#92776A]">
              A quick overview of your team.
            </p>
          </div>
        </div>

        {members.length === 0 ? (
          <EmptyState message="No team members found." />
        ) : (
          <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {members.map((member, index) => (
              <article
                key={member.id}
                className="dashboard-card dashboard-card-hover flex flex-col justify-between gap-5 p-5"
              >
                <div className="flex items-start justify-between">
                  <MemberAvatar member={member} size="large" />

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      member.isActive
                        ? "bg-[#D6FEA2] text-[#314F05]"
                        : "bg-[#F2F1EB] text-[#72594F]"
                    }`}
                  >
                    {member.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="min-w-0">
                  <h3 className="truncate font-display text-lg font-bold text-[#713B27]">
                    {member.name || "Unnamed member"}
                  </h3>

                  <p className="mt-1 truncate text-sm text-[#92776A]">
                    {member.email}
                  </p>

                  <span
                    className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                      roleStyles[member.role] || "bg-[#F2F1EB] text-[#72594F]"
                    }`}
                  >
                    {member.role?.replaceAll("_", " ") || "Member"}
                  </span>
                </div>

                <div className="flex items-center justify-between border-t border-[#E4E2DD] pt-4 text-xs text-[#92776A]">
                  <span>Joined</span>
                  <span className="font-semibold text-[#713B27]">
                    {formatDate(member.createdAt)}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Directory */}
      <section className="dashboard-card overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-[#E4E2DD] p-5 sm:p-6">
          <div>
            <h2 className="font-display text-xl font-bold text-[#713B27]">
              Member directory
            </h2>
            <p className="mt-1 text-sm text-[#92776A]">
              Search and filter workspace members.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-[#E4E2DD] bg-[#FEFCF6] px-3">
              <span className="material-symbols-outlined text-xl text-[#92776A]">
                search
              </span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name or email..."
                className="h-11 min-w-0 flex-1 bg-transparent text-sm text-[#713B27] outline-none placeholder:text-[#B49B90]"
              />
            </label>

            <select
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value)}
              className="select h-11 min-h-11 w-full rounded-xl border-[#E4E2DD] bg-[#FEFCF6] text-sm text-[#713B27] sm:w-40"
            >
              <option value="ALL">All roles</option>
              {roleOptions.map((role) => (
                <option key={role} value={role}>
                  {role.replaceAll("_", " ")}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="select h-11 min-h-11 w-full rounded-xl border-[#E4E2DD] bg-[#FEFCF6] text-sm text-[#713B27] sm:w-40"
            >
              <option value="ALL">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
        </div>

        {filteredMembers.length === 0 ? (
          <EmptyState message="No members match your filters." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-[#FEFCF6]">
                <tr className="text-[11px] font-bold uppercase tracking-wider text-[#92776A]">
                  <th className="px-6 py-4">Member</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Joined</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F0E7E1]">
                {filteredMembers.map((member) => (
                  <tr
                    key={member.id}
                    className="transition-colors hover:bg-[#FFFAF5]"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <MemberAvatar member={member} />

                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[#713B27]">
                            {member.name || "Unnamed member"}
                          </p>
                          <p className="truncate text-xs text-[#92776A]">
                            {member.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                          roleStyles[member.role] ||
                          "bg-[#F2F1EB] text-[#72594F]"
                        }`}
                      >
                        {member.role?.replaceAll("_", " ") || "Member"}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span className="flex items-center gap-2 text-sm text-[#72594F]">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            member.isActive ? "bg-[#79A83D]" : "bg-[#B49B90]"
                          }`}
                        />
                        {member.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-sm text-[#92776A]">
                      {formatDate(member.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-[#E4E2DD] px-6 py-4">
          <p className="text-xs text-[#92776A]">
            Showing {filteredMembers.length} of {members.length} members
          </p>
        </div>
      </section>
    </main>
  );
}

function StatCard({
  label,
  value,
  icon,
  background,
  iconColor,
}: {
  label: string;
  value: number;
  icon: string;
  background: string;
  iconColor: string;
}) {
  return (
    <article className="dashboard-card flex items-center justify-between p-5">
      <div>
        <p className="text-sm font-medium text-[#92776A]">{label}</p>
        <p className="mt-2 font-display text-3xl font-bold tracking-tight text-[#713B27]">
          {value}
        </p>
      </div>

      <div
        className={`flex h-12 w-12 items-center justify-center rounded-2xl ${background} ${iconColor}`}
      >
        <span className="material-symbols-outlined text-2xl">{icon}</span>
      </div>
    </article>
  );
}

function MemberAvatar({
  member,
  size = "normal",
}: {
  member: TeamMember;
  size?: "normal" | "large";
}) {
  const dimensions =
    size === "large" ? "h-14 w-14 text-lg" : "h-11 w-11 text-sm";

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#FFE1D2] bg-[#FFF0E7] font-display font-bold text-[#A63B00] ${dimensions}`}
    >
      {member.profileImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={member.profileImage}
          alt={member.name}
          className="h-full w-full object-cover"
        />
      ) : (
        initials(member.name || "User")
      )}
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
      <span className="material-symbols-outlined text-4xl text-[#C4A499]">
        group_off
      </span>
      <p className="mt-3 text-sm font-semibold text-[#713B27]">{message}</p>
    </div>
  );
}
