import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { DollarSign, Calendar, User, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Project {
  id: string;
  name: string;
  client: string;
  status: "brief" | "draft" | "revision" | "approval" | "done";
  budget: number;
  deadline: string;
  progress: number;
  priority: "low" | "medium" | "high";
}

interface ProjectCardProps {
  project: Project;
  onClick?: () => void;
  onEdit?: (e: React.MouseEvent) => void;
  onDelete?: (e: React.MouseEvent) => void;
}

export function ProjectCard({ project, onClick, onEdit, onDelete }: ProjectCardProps) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "brief":
        return <Badge className="status-neutral">Brief</Badge>;
      case "draft":
        return <Badge className="status-active">Draft</Badge>;
      case "revision":
        return <Badge className="status-pending">Revision</Badge>;
      case "approval":
        return <Badge className="status-pending">Approval</Badge>;
      case "done":
        return <Badge className="status-active">Done</Badge>;
      default:
        return <Badge className="status-neutral">Unknown</Badge>;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "text-destructive";
      case "medium":
        return "text-chart-1";
      default:
        return "text-chart-3";
    }
  };

  return (
    <Card 
      className="card-interactive hover:border-primary/20 cursor-pointer" 
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-foreground mb-1">{project.name}</h3>
            <p className="text-xs text-muted-foreground flex items-center">
              <User className="mr-1 h-3 w-3" />
              {project.client}
            </p>
          </div>
          <div className="flex items-center gap-1">
            {getStatusBadge(project.status)}
            {onEdit && (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(e);
                }}
                aria-label="Edit project"
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
            )}
            {onDelete && (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-destructive"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(e);
                }}
                aria-label="Delete project"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </div>

        <div className="space-y-2 mb-3">
          <div className="flex justify-between items-center text-xs">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium text-foreground">{project.progress}%</span>
          </div>
          <Progress value={project.progress} className="h-1" />
        </div>

        <div className="flex justify-between items-center text-xs">
          <div className="flex items-center text-muted-foreground">
            <DollarSign className="mr-1 h-3 w-3" />
            ${project.budget.toLocaleString()}
          </div>
          <div className="flex items-center text-muted-foreground">
            <Calendar className="mr-1 h-3 w-3" />
            {project.deadline}
          </div>
        </div>

        <div className="mt-2 pt-2 border-t border-border">
          <div className={`text-xs font-medium ${getPriorityColor(project.priority)}`}>
            {project.priority.charAt(0).toUpperCase() + project.priority.slice(1)} Priority
          </div>
        </div>
      </CardContent>
    </Card>
  );
}