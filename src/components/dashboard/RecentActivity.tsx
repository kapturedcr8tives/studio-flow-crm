import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileCheck, DollarSign, Upload, MessageSquare } from "lucide-react";

const activities = [
  {
    id: 1,
    type: "approval",
    message: "Logo approved by KwikBet",
    time: "2 hours ago",
    icon: FileCheck,
    status: "success"
  },
  {
    id: 2,
    type: "payment",
    message: "Invoice paid: $2,500",
    time: "4 hours ago",
    icon: DollarSign,
    status: "success"
  },
  {
    id: 3,
    type: "upload",
    message: "Brand guidelines uploaded",
    time: "6 hours ago",
    icon: Upload,
    status: "neutral"
  },
  {
    id: 4,
    type: "message",
    message: "New client message received",
    time: "1 day ago",
    icon: MessageSquare,
    status: "pending"
  }
];

export function RecentActivity() {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-medium">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {activities.map((activity) => (
          <div key={activity.id} className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                <activity.icon className="h-4 w-4 text-muted-foreground" />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-foreground">{activity.message}</p>
              <p className="text-xs text-muted-foreground">{activity.time}</p>
            </div>
          </div>
        ))}
        <div className="pt-2">
          <a href="#" className="text-sm text-primary hover:underline">
            View all activity →
          </a>
        </div>
      </CardContent>
    </Card>
  );
}