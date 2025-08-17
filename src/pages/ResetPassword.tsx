import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ResetPassword() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const token = useMemo(() => params.get("token"), [params]);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    setError(null);
  }, [token]);

  const submitRequest = async () => {
    setError(null);
    try {
      const r = await fetch(`/api/auth/forgot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!r.ok) throw new Error("Failed to send reset link");
      setSent(true);
    } catch (e: any) {
      setError(e.message || "Failed to send reset link");
    }
  };

  const submitReset = async () => {
    setError(null);
    if (!password || password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    try {
      const r = await fetch(`/api/auth/reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      if (!r.ok) {
        const data = await r.json().catch(() => null);
        throw new Error(data?.error || "Failed to reset password");
      }
      setDone(true);
    } catch (e: any) {
      setError(e.message || "Failed to reset password");
    }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-background p-6">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>{token ? "Set a new password" : "Reset your password"}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && <div className="text-sm text-destructive">{error}</div>}
          {token ? (
            done ? (
              <>
                <div className="text-sm">Your password has been updated successfully.</div>
                <Button className="w-full" onClick={() => nav("/login")}>Go to Login</Button>
              </>
            ) : (
              <>
                <div className="space-y-2">
                  <label className="text-sm text-muted-foreground">New password</label>
                  <input type="password" className="w-full border rounded px-3 py-2 bg-background" value={password} onChange={(e)=>setPassword(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-muted-foreground">Confirm password</label>
                  <input type="password" className="w-full border rounded px-3 py-2 bg-background" value={confirm} onChange={(e)=>setConfirm(e.target.value)} />
                </div>
                <Button className="w-full" onClick={submitReset}>Set new password</Button>
                <Button variant="ghost" className="w-full" onClick={()=>nav("/login")}>Back to Login</Button>
              </>
            )
          ) : (
            sent ? (
              <div className="text-sm">If an account exists for {email}, a reset link has been sent.</div>
            ) : (
              <>
                <div className="space-y-2">
                  <label className="text-sm text-muted-foreground">Email</label>
                  <input className="w-full border rounded px-3 py-2 bg-background" value={email} onChange={(e)=>setEmail(e.target.value)} />
                </div>
                <Button className="w-full" onClick={submitRequest}>Send reset link</Button>
              </>
            )
          )}
        </CardContent>
      </Card>
    </div>
  );
}
