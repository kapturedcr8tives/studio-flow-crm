import { apiClient } from "./http";
import { Endpoints } from "./endpoints";
import type { TeamMember } from "@/types";

export const TeamAPI = {
  list: async (): Promise<TeamMember[]> => apiClient.get(Endpoints.team, { auth: true }) as Promise<TeamMember[]>,
  get: async (id: string): Promise<TeamMember> => apiClient.get(Endpoints.teamMember(id), { auth: true }) as Promise<TeamMember>,
  invite: async (input: Pick<TeamMember, "name" | "email" | "role">): Promise<TeamMember> =>
    apiClient.post(Endpoints.team, input, { auth: true }) as Promise<TeamMember>,
  updateRole: async (id: string, role: TeamMember["role"]): Promise<TeamMember> =>
    apiClient.patch(Endpoints.teamMember(id), { role }, { auth: true }) as Promise<TeamMember>,
  disable: async (id: string): Promise<void> => { await apiClient.delete(Endpoints.teamMember(id), { auth: true }); },
};
