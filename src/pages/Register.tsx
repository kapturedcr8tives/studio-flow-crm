import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Register() {
  const nav = useNavigate();
  const { signInWithToken } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [plan, setPlan] = useState("free");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name, role: "designer" }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Registration failed");
      }
      const body = await res.json();
      const token = body.accessToken as string | undefined;
      if (token) {
        signInWithToken(token);
        nav("/app", { replace: true });
      } else {
        nav("/login?registered=1", { replace: true });
      }
    } catch (e: any) {
      setError(e.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-background p-6">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Create your account</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && <div className="text-sm text-destructive">{error}</div>}
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm text-muted-foreground">Name</label>
            <input id="name" name="name" className="w-full border rounded px-3 py-2 bg-background" value={name} onChange={(e)=>setName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <label htmlFor="email" className="text-sm text-muted-foreground">Email</label>
            <input id="email" name="email" type="email" className="w-full border rounded px-3 py-2 bg-background" value={email} onChange={(e)=>setEmail(e.target.value)} />
          </div>
          <div className="space-y-2">
            <label htmlFor="password" className="text-sm text-muted-foreground">Password</label>
            <input id="password" name="password" type="password" className="w-full border rounded px-3 py-2 bg-background" value={password} onChange={(e)=>setPassword(e.target.value)} />
          </div>
          <div className="space-y-2">
            <label htmlFor="plan" className="text-sm text-muted-foreground">Plan</label>
            <select id="plan" name="plan" className="w-full border rounded px-3 py-2 bg-background" value={plan} onChange={(e)=>setPlan(e.target.value)}>
              <option value="free">Free</option>
              <option value="pro">Pro</option>
            </select>
          </div>
          <Button className="w-full" onClick={submit} disabled={loading}>{loading ? "Creating..." : "Create account"}</Button>
          <Button variant="ghost" className="w-full" onClick={()=>nav("/login")}>Back to Login</Button>
        </CardContent>
      </Card>
    </div>
  );
}
