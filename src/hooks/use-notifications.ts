import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface NotificationItem {
  id: string;
  title: string;
  body?: string;
  created_at?: string;
  read?: boolean;
  type?: string;
  link?: string; // optional deep link
}

export function useNotifications() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from("notifications")
          .select("id, title, body, created_at, read, type, link")
          .order("created_at", { ascending: false })
          .limit(20);
        if (error) throw error;
        if (mounted) setItems((Array.isArray(data) ? (data as NotificationItem[]) : []) || []);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();

    // realtime subscription
    const channel = supabase
      .channel("notifications-feed")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications" },
        (payload: { new?: unknown }) => {
          const next = (payload && typeof payload === 'object' && 'new' in payload) ? (payload.new as NotificationItem) : undefined;
          if (next) setItems((prev) => [next, ...prev]);
        }
      )
      .subscribe();

    return () => {
      mounted = false;
      supabase.removeChannel(channel);
    };
  }, []);

  const unreadCount = useMemo(() => items.filter((n) => !n.read).length, [items]);

  return { items, unreadCount, loading } as const;
}
