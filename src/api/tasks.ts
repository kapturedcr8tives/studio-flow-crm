import { apiClient } from "./http";
import { Endpoints } from "./endpoints";
import type { Task } from "@/types";

function unwrap<T>(res: unknown): T {
	if (res && typeof res === 'object' && 'data' in (res as any)) {
		return (res as any).data as T;
	}
	return res as T;
}

export const TasksAPI = {
	list: async (): Promise<Task[]> => {
		const raw = await apiClient.get(Endpoints.tasks, { auth: true });
		const data = unwrap<Task[] | unknown>(raw);
		return Array.isArray(data) ? (data as Task[]) : [];
	},
	get: async (id: string): Promise<Task> => unwrap<Task>(await apiClient.get(Endpoints.task(id), { auth: true })),
	create: async (input: Omit<Task, "id" | "createdAt" | "updatedAt">): Promise<Task> => unwrap<Task>(await apiClient.post(Endpoints.tasks, input, { auth: true })),
	update: async (id: string, updates: Partial<Omit<Task, "id">>): Promise<Task> => unwrap<Task>(await apiClient.patch(Endpoints.task(id), updates, { auth: true })),
	remove: async (id: string): Promise<void> => {
		await apiClient.delete(Endpoints.task(id), { auth: true });
	},
};
