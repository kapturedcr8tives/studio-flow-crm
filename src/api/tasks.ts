import { apiClient } from "./http";
import { Endpoints } from "./endpoints";
import type { Task } from "@/types";

export const TasksAPI = {
  list: async (): Promise<Task[]> => apiClient.get(Endpoints.tasks, { auth: true }) as Promise<Task[]>,
  get: async (id: string): Promise<Task> => apiClient.get(Endpoints.task(id), { auth: true }) as Promise<Task>,
  create: async (input: Omit<Task, "id" | "createdAt" | "updatedAt">): Promise<Task> =>
    apiClient.post(Endpoints.tasks, input, { auth: true }) as Promise<Task>,
  update: async (id: string, updates: Partial<Omit<Task, "id">>): Promise<Task> =>
    apiClient.patch(Endpoints.task(id), updates, { auth: true }) as Promise<Task>,
  remove: async (id: string): Promise<void> => {
    await apiClient.delete(Endpoints.task(id), { auth: true });
  },
};
