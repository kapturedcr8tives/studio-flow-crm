import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Login() {
  const { signInWithToken } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Login failed");
      }
      const body = await res.json();
      const token = body.accessToken as string;
      if (!token) throw new Error("Missing token");
      signInWithToken(token);
      nav("/app", { replace: true });
    } catch (e: any) {
      setError(e.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-background p-6">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Sign in</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && <div className="text-sm text-destructive">{error}</div>}
          <div className="space-y-2">
            <label htmlFor="email" className="text-sm text-muted-foreground">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              className="w-full border rounded px-3 py-2 bg-background"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="password" className="text-sm text-muted-foreground">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              className="w-full border rounded px-3 py-2 bg-background"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button className="w-full" onClick={submit} disabled={loading}>{loading ? "Signing in..." : "Sign in"}</Button>
          <div className="flex items-center justify-between text-sm">
            <button className="text-primary hover:underline" onClick={() => nav("/register")}>Create account</button>
            <button className="text-muted-foreground hover:underline" onClick={() => nav("/reset-password")}>Forgot password?</button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
