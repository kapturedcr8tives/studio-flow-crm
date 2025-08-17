import { apiClient } from "./http";
import { Endpoints } from "./endpoints";
import type { Task } from "@/types";

export const TasksAPI = {
  list: async (): Promise<Task[]> => {
    const res = await (apiClient.get(Endpoints.tasks, { auth: true }) as Promise<unknown>);
    const data = (res && typeof res === 'object' && 'data' in (res as any)) ? (res as any).data : res;
    return Array.isArray(data) ? (data as Task[]) : [];
  },
  get: async (id: string): Promise<Task> => {
    const res = await (apiClient.get(Endpoints.task(id), { auth: true }) as Promise<unknown>);
    return ((res && typeof res === 'object' && 'data' in (res as any)) ? (res as any).data : res) as Task;
  },
  create: async (input: Omit<Task, "id" | "createdAt" | "updatedAt">): Promise<Task> => {
    const res = await (apiClient.post(Endpoints.tasks, input, { auth: true }) as Promise<unknown>);
    return ((res && typeof res === 'object' && 'data' in (res as any)) ? (res as any).data : res) as Task;
  },
  update: async (id: string, updates: Partial<Omit<Task, "id">>): Promise<Task> => {
    const res = await (apiClient.patch(Endpoints.task(id), updates, { auth: true }) as Promise<unknown>);
    return ((res && typeof res === 'object' && 'data' in (res as any)) ? (res as any).data : res) as Task;
  },
  remove: async (id: string): Promise<void> => {
    await apiClient.delete(Endpoints.task(id), { auth: true });
  },
};
