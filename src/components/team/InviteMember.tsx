import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { TeamMember } from "@/types";

export interface InviteMemberProps {
  onInvite?: (data: { name: string; email: string; role: TeamMember["role"] }) => void;
}

export function InviteMember({ onInvite }: InviteMemberProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<TeamMember["role"]>("designer");

  const canSubmit = name.trim() && email.trim();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Invite Member</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <Input placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
          <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Select value={role} onValueChange={(v) => setRole(v as TeamMember["role"]) }>
            <SelectTrigger>
              <SelectValue placeholder="Role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="owner">Owner</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
              <SelectItem value="designer">Designer</SelectItem>
              <SelectItem value="viewer">Viewer</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex justify-end">
          <Button
            disabled={!canSubmit}
            onClick={() => {
              if (!canSubmit) return;
              onInvite?.({ name: name.trim(), email: email.trim(), role });
              setName("");
              setEmail("");
              setRole("designer");
            }}
          >
            Send Invite
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default InviteMember;
