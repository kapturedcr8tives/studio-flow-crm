import type { Task } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export interface TaskBoardProps {
  tasks: Task[];
  onMove?: (taskId: string, to: Task["status"]) => void;
}

const columns: Array<{ key: Task["status"]; title: string }> = [
  { key: "todo", title: "To Do" },
  { key: "in_progress", title: "In Progress" },
  { key: "review", title: "Review" },
  { key: "done", title: "Done" },
];

export function TaskBoard({ tasks, onMove }: TaskBoardProps) {
  const grouped = columns.map((col) => ({
    ...col,
    items: tasks.filter((t) => t.status === col.key),
  }));

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
      {grouped.map((col) => (
        <Card
          key={col.key}
          className="h-full"
          onDragOver={(e) => {
            if (!onMove) return;
            e.preventDefault();
          }}
          onDrop={(e) => {
            if (!onMove) return;
            e.preventDefault();
            const id = e.dataTransfer.getData("text/task-id");
            if (id) onMove(id, col.key);
          }}
        >
          <CardHeader>
            <CardTitle className="text-base">{col.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {col.items.length === 0 && (
              <div className="text-sm text-muted-foreground">No tasks</div>
            )}
            {col.items.map((t) => (
              <div
                key={t.id}
                className="rounded-md border p-3 bg-background"
                draggable={Boolean(onMove)}
                onDragStart={(e) => {
                  if (!onMove) return;
                  e.dataTransfer.setData("text/task-id", t.id);
                  e.dataTransfer.effectAllowed = "move";
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="font-medium truncate mr-2">{t.title}</div>
                  <Badge variant="outline">{t.priority}</Badge>
                </div>
                {t.assignee && (
                  <div className="text-xs text-muted-foreground mt-1">Assignee: {t.assignee}</div>
                )}
                {t.dueDate && (
                  <div className="text-xs text-muted-foreground">Due: {t.dueDate}</div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default TaskBoard;
