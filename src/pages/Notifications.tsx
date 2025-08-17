import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNotifications } from "@/hooks/use-notifications";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";

const Notifications = () => {
  const { items, unreadCount, loading } = useNotifications();
  const [updating, setUpdating] = useState(false);

  const markAllRead = async () => {
    if (!items || items.length === 0) return;
    setUpdating(true);
    try {
      const unreadIds = items.filter((n) => !n.read).map((n) => n.id);
      if (unreadIds.length === 0) return;
      const { error } = await (supabase as any)
        .from("notifications")
        .update({ read: true })
        .in("id", unreadIds);
      if (error) throw error;
    } finally {
      setUpdating(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-display">Notifications</h1>
            <p className="text-body text-muted-foreground mt-1">Stay up to date with activity</p>
          </div>
          <Button variant="outline" onClick={markAllRead} disabled={updating || unreadCount === 0}>
            Mark all as read
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recent</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-sm text-muted-foreground">Loading...</p>
            ) : items.length === 0 ? (
              <p className="text-sm text-muted-foreground">No notifications yet.</p>
            ) : (
              <ul className="divide-y divide-border">
                {items.map((n) => (
                  <li key={n.id} className="py-3 flex items-start gap-3">
                    <div className="pt-1">
                      <Badge variant={n.read ? "secondary" : "default"}>
                        {n.type || "info"}
                      </Badge>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{n.title}</p>
                      {n.body && <p className="text-sm text-muted-foreground mt-0.5">{n.body}</p>}
                      <p className="text-xs text-muted-foreground mt-1">{(n.created_at ? new Date(n.created_at) : new Date()).toLocaleString()}</p>
                    </div>
                    {!n.read && <span className="h-2 w-2 rounded-full bg-chart-1 mt-2" />}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default Notifications;
