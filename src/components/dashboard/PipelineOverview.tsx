import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

const pipelineStages = [
  { name: "Brief", count: 3, color: "bg-chart-3" },
  { name: "Draft", count: 5, color: "bg-chart-2" },
  { name: "Revision", count: 2, color: "bg-chart-1" },
  { name: "Approval", count: 1, color: "bg-primary" }
];

export function PipelineOverview() {
  const totalProjects = pipelineStages.reduce((sum, stage) => sum + stage.count, 0);

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-medium">Pipeline Overview</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-4 gap-4 mb-4">
          {pipelineStages.map((stage) => (
            <div key={stage.name} className="text-center">
              <div className="text-xl font-bold text-foreground">{stage.count}</div>
              <div className="text-xs text-muted-foreground">{stage.name}</div>
            </div>
          ))}
        </div>
        
        <div className="space-y-3">
          {pipelineStages.map((stage) => (
            <div key={stage.name} className="flex items-center space-x-3">
              <div className="w-16 text-xs text-muted-foreground">{stage.name}</div>
              <div className="flex-1">
                <Progress 
                  value={(stage.count / totalProjects) * 100} 
                  className="h-2"
                />
              </div>
              <div className="w-8 text-xs text-muted-foreground text-right">{stage.count}</div>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-3 border-t border-border">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Total Active</span>
            <span className="font-medium text-foreground">{totalProjects} projects</span>
          </div>
          <div className="flex justify-between text-sm mt-1">
            <span className="text-muted-foreground">Total Value</span>
            <span className="font-medium text-foreground">$18,800</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}