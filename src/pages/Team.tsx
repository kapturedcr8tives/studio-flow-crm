import React, { useMemo, useState } from "react";
import type { TeamMember } from "@/types";
import TeamList from "@/components/team/TeamList";
import InviteMember from "@/components/team/InviteMember";

const Team: React.FC = () => {
  const initial = useMemo<TeamMember[]>(
    () => [
      { id: "u1", name: "Owner", email: "owner@studio.com", role: "owner", status: "active", joinedAt: "2024-01-01" },
      { id: "u2", name: "Sarah", email: "sarah@studio.com", role: "designer", status: "active", joinedAt: "2024-06-10" },
      { id: "u3", name: "Mike", email: "mike@studio.com", role: "admin", status: "active", joinedAt: "2024-10-04" },
      { id: "u4", name: "Jane", email: "jane@client.com", role: "viewer", status: "invited", joinedAt: "2024-12-12" },
    ],
    []
  );
  const [members, setMembers] = useState<TeamMember[]>(initial);

  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Team</h1>
        <p className="text-muted-foreground mt-1">Manage members, roles, and invitations.</p>
      </div>

      <InviteMember
        onInvite={(data) => {
          const newMember: TeamMember = {
            id: crypto.randomUUID(),
            name: data.name,
            email: data.email,
            role: data.role,
            status: "invited",
            joinedAt: new Date().toISOString().slice(0, 10),
          };
          setMembers((prev) => [newMember, ...prev]);
        }}
      />

      <TeamList
        members={members}
        onDisable={(id) =>
          setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, status: "disabled" } : m)))
        }
      />
    </div>
  );
};

export default Team;
