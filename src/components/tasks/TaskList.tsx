import type { Task } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export interface TaskListProps {
  tasks: Task[];
  onSelect?: (task: Task) => void;
}

const statusColor: Record<Task["status"], string> = {
  todo: "bg-gray-200 text-gray-800",
  in_progress: "bg-blue-100 text-blue-700",
  review: "bg-amber-100 text-amber-700",
  done: "bg-emerald-100 text-emerald-700",
};

export function TaskList({ tasks, onSelect }: TaskListProps) {
  if (!tasks.length) {
    return <div className="text-sm text-muted-foreground p-4">No tasks found.</div>;
  }
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {tasks.map((t) => (
        <Card key={t.id} className="hover:shadow-sm transition" onClick={() => onSelect?.(t)}>
          <CardHeader className="space-y-1">
            <CardTitle className="text-base flex items-center justify-between">
              <span className="truncate mr-2">{t.title}</span>
              <Badge className={statusColor[t.status]}>{t.status.replace("_", " ")}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-2">
            {t.description && <p className="line-clamp-2">{t.description}</p>}
            <div className="flex items-center gap-3 text-xs">
              {t.priority && <Badge variant="outline">{t.priority}</Badge>}
              {t.assignee && <span>Assignee: {t.assignee}</span>}
              {t.dueDate && <span>Due: {t.dueDate}</span>}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default TaskList;
