import React, { useEffect, useMemo, useState } from "react";
import type { Task } from "@/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import TaskList from "@/components/tasks/TaskList";
import TaskBoard from "@/components/tasks/TaskBoard";
import NewTaskDialog from "@/components/tasks/NewTaskDialog";
import { TasksAPI } from "@/api/tasks";

const Tasks: React.FC = () => {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("list");

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const list = await TasksAPI.list();
        if (mounted) setTasks(list);
      } catch (e: any) {
        setError(e?.message || 'Failed to load tasks');
      } finally {
        setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = useMemo(() => {
    if (!query.trim()) return tasks;
    const q = query.toLowerCase();
    return tasks.filter((t) =>
      [t.title, t.description, t.assignee, t.priority, ...(t.tags || [])]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [query, tasks]);

  return (
    <div className="p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Tasks</h1>
          <p className="text-muted-foreground mt-1">Track and manage your work across projects.</p>
        </div>
        <div className="flex items-center gap-2">
          <Input
            placeholder="Search tasks..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-[220px]"
          />
          <NewTaskDialog
            onCreate={async (data) => {
              // Optimistic insert with temp id
              const tempId = crypto.randomUUID();
              const now = new Date().toISOString().slice(0, 10);
              const optimistic: Task = { id: tempId, createdAt: now, updatedAt: now, ...data } as Task;
              setTasks((prev) => [optimistic, ...prev]);
              try {
                const created = await TasksAPI.create(data as any);
                setTasks((prev) => prev.map((t) => (t.id === tempId ? created : t)));
              } catch (e) {
                // Rollback on error
                setTasks((prev) => prev.filter((t) => t.id !== tempId));
              }
            }}
          />
        </div>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        {loading && (
          <div className="text-sm text-muted-foreground mb-2">Loading tasks…</div>
        )}
        {error && (
          <div className="text-sm text-red-600 mb-2">{error}</div>
        )}
        <TabsList>
          <TabsTrigger value="list">List</TabsTrigger>
          <TabsTrigger value="board">Board</TabsTrigger>
        </TabsList>
        <TabsContent value="list" className="mt-4">
          <TaskList tasks={filtered} />
        </TabsContent>
        <TabsContent value="board" className="mt-4">
          <TaskBoard
            tasks={filtered}
            onMove={async (id, to) => {
              // Optimistic move
              setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status: to } : t)));
              try {
                await TasksAPI.update(id, { status: to });
              } catch (e) {
                // Rollback by flipping back (we need previous status; compute from current filtered or tasks)
                // Safer: refetch the single task or full list
                try {
                  const fresh = await TasksAPI.get(id);
                  setTasks((prev) => prev.map((t) => (t.id === id ? fresh : t)));
                } catch {
                  // Hard rollback: revert to any non-matching status; fallback to 'todo'
                  setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status: (t as any)._prevStatus || 'todo' } : t)));
                }
              }
            }}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Tasks;
