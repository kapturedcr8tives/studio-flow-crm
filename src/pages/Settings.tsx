import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { User, Bell, CreditCard, Shield } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { uploadToBucket } from "@/integrations/supabase/storage";
import { api } from "@/lib/api";
import { toast } from "@/hooks/use-toast";

const Settings = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [active, setActive] = useState("profile");

  // URL <-> Tab sync
  useEffect(() => {
    const parts = location.pathname.split("/").filter(Boolean);
    const last = parts[parts.length - 1];
    const allowed = ["profile", "notifications", "billing", "security"] as const;
    if (!last || last === "settings") {
      navigate("/settings/profile", { replace: true });
      return;
    }
    if ((allowed as readonly string[]).includes(last)) setActive(last);
  }, [location.pathname, navigate]);

  const onTab = (val: string) => {
    setActive(val);
    navigate(`/settings/${val}`);
  };

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-display">Settings</h1>
          <p className="text-body text-muted-foreground mt-1">
            Manage your account and application preferences
          </p>
        </div>

        <Tabs value={active} onValueChange={onTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="billing">Billing</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <User className="mr-2 h-5 w-5" />
                    Profile Settings
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ProfileSettings />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="notifications">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Bell className="mr-2 h-5 w-5" />
                    Notifications
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">Configure your notification preferences</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="billing">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <CreditCard className="mr-2 h-5 w-5" />
                    Billing
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <BillingSettings />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="security">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Shield className="mr-2 h-5 w-5" />
                    Security
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <SecuritySettings />
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

export default Settings;

function ProfileSettings() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load current user
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const me = await api.me();
        if (!mounted) return;
        setName(me.name || "");
        setEmail(me.email || "");
        setAvatarUrl(me.avatar_url || "");
        try {
          localStorage.setItem("auth:user:id", me.id);
        } catch {
          // ignore localStorage failures (private mode, etc.)
          void 0;
        }
      } catch {
        // ignore
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const onUpload = async () => {
    if (!avatarFile) return;
    const { publicUrl } = await uploadToBucket("avatars", avatarFile, "users");
    setAvatarUrl(publicUrl);
  };

  const onSave = async () => {
    setSaving(true);
    try {
      const updated = await api.updateMe({ name, email, avatar_url: avatarUrl });
      if (updated?.id) {
        try {
          localStorage.setItem("auth:user:id", updated.id);
        } catch {
          // ignore localStorage failures
          void 0;
        }
      }
      toast({ title: "Profile updated" });
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {loading && <p className="text-sm text-muted-foreground">Loading profile…</p>}
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="avatar">Avatar</Label>
        <Input id="avatar" type="file" accept="image/*" onChange={(e) => setAvatarFile(e.target.files?.[0] || null)} />
        <div className="flex gap-2">
          <Button variant="outline" onClick={onUpload} disabled={!avatarFile}>Upload</Button>
          {avatarUrl && (
            <a className="text-sm text-primary underline" href={avatarUrl} target="_blank" rel="noreferrer">View</a>
          )}
        </div>
      </div>
      <div className="pt-2">
        <Button onClick={onSave} disabled={saving}>{saving ? "Saving..." : "Save Changes"}</Button>
      </div>
    </div>
  );
}

function BillingSettings() {
  const [historyOpen, setHistoryOpen] = useState(false);
  const [invoices, setInvoices] = useState<Array<{ id: string; invoiceNumber?: string; amount?: number; status?: string }>>([]);
  const [loading, setLoading] = useState(false);

  const openHistory = async () => {
    setHistoryOpen(true);
    setLoading(true);
    try {
      const list = await api.listInvoices();
      const arr = Array.isArray(list) ? list : [];
      setInvoices(arr as Array<{ id: string; invoiceNumber?: string; amount?: number; status?: string }>);
    } catch {
      setInvoices([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-lg border p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-medium">Current Plan</div>
            <div className="text-sm text-muted-foreground">Starter · $0/month</div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={openHistory}>Invoice History</Button>
            <Button
              onClick={async () => {
                try {
                  const list = await api.listInvoices();
                  const arr = Array.isArray(list) ? list : [];
                  const unpaid = arr.find((i) => i.status !== "paid");
                  if (!unpaid) {
                    toast({ title: "No unpaid invoices" });
                    return;
                  }
                  const successUrl = `${window.location.origin}/settings/billing?status=success`;
                  const cancelUrl = `${window.location.origin}/settings/billing?status=cancel`;
                  const { url } = await api.stripeCheckout({ invoiceId: unpaid.id, successUrl, cancelUrl });
                  window.location.href = url;
                } catch {
                  toast({ title: "Stripe checkout failed" });
                }
              }}
            >
              Stripe Checkout
            </Button>
          </div>
        </div>
      </div>

      <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invoice History</DialogTitle>
          </DialogHeader>
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading...</p>
          ) : invoices.length === 0 ? (
            <p className="text-sm text-muted-foreground">No invoices found.</p>
          ) : (
            <div className="space-y-2">
              {invoices.map((inv) => (
                <div key={inv.id} className="flex items-center justify-between rounded border p-2">
                  <div className="text-sm">{inv.invoiceNumber || inv.id}</div>
                  <div className="text-sm text-muted-foreground">{inv.status} · ${inv.amount ?? 0}</div>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SecuritySettings() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [twoFA, setTwoFA] = useState(false);
  const [saving, setSaving] = useState(false);

  const onSave = async () => {
    setSaving(true);
    try {
      // Placeholder: Wire to your auth provider
      await new Promise((r) => setTimeout(r, 600));
    } finally {
      setSaving(false);
    }
  };

  const sessions = [
    { id: "current", device: "This device", ip: "127.0.0.1", lastActive: new Date().toLocaleString() },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="cur">Current password</Label>
        <Input id="cur" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="new">New password</Label>
        <Input id="new" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
      </div>
      <div className="flex items-center gap-2">
        <input id="tfa" type="checkbox" checked={twoFA} onChange={(e) => setTwoFA(e.target.checked)} />
        <Label htmlFor="tfa">Enable Two-Factor Authentication (stub)</Label>
      </div>
      <Button onClick={onSave} disabled={saving}>{saving ? "Saving..." : "Save Security Settings"}</Button>

      <div className="space-y-2">
        <div className="font-medium">Active Sessions</div>
        <div className="rounded border">
          {sessions.map((s) => (
            <div key={s.id} className="flex items-center justify-between p-2">
              <div className="text-sm">{s.device} · {s.ip}</div>
              <div className="text-xs text-muted-foreground">{s.lastActive}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}