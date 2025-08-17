import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock } from "lucide-react";

const deadlines = [
  {
    id: 1,
    project: "KwikBet Mobile App",
    client: "KwikBet Gaming",
    dueDate: "Tomorrow",
    status: "urgent",
    priority: "high"
  },
  {
    id: 2,
    project: "Brand Guidelines",
    client: "TechStart",
    dueDate: "Dec 15",
    status: "warning",
    priority: "medium"
  },
  {
    id: 3,
    project: "Website Redesign", 
    client: "Local Cafe",
    dueDate: "Dec 20",
    status: "normal",
    priority: "low"
  }
];

export function UpcomingDeadlines() {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "urgent":
        return <Badge className="bg-destructive/10 text-destructive border-destructive/20">Urgent</Badge>;
      case "warning":
        return <Badge className="bg-chart-1/10 text-chart-1 border-chart-1/20">Due Soon</Badge>;
      default:
        return <Badge className="bg-chart-2/10 text-chart-2 border-chart-2/20">On Track</Badge>;
    }
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-medium flex items-center">
          <Clock className="mr-2 h-4 w-4" />
          Upcoming Deadlines
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {deadlines.map((deadline) => (
          <div key={deadline.id} className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">{deadline.project}</p>
              <p className="text-xs text-muted-foreground">{deadline.client}</p>
            </div>
            <div className="text-right space-y-1">
              <p className="text-sm font-medium text-foreground">{deadline.dueDate}</p>
              {getStatusBadge(deadline.status)}
            </div>
          </div>
        ))}
        <div className="pt-2">
          <a href="#" className="text-sm text-primary hover:underline">
            View all deadlines →
          </a>
        </div>
      </CardContent>
    </Card>
  );
}