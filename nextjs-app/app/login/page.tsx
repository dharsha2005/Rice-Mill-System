"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Wheat, ArrowRight } from "lucide-react";
import { loginUser } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const data = await loginUser({
        username: username.trim(),
        password,
      });

      // Store auth data
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      localStorage.setItem("permissions", JSON.stringify(data.permissions));

      // Redirect to dashboard
      router.replace("/dashboard");
    } catch (error: unknown) {
      setError((error as Error).message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-shell">
      <section className="mill-scene" aria-label="Golden Rice">
        <div className="mill-brand">
          <Wheat size={28} /> Golden Rice
        </div>
        <div className="mill-caption">
          <h1>Mill operations</h1>
          <p>Procurement, milling and sales</p>
        </div>
      </section>
      <section className="mill-access">
        <form onSubmit={handleSubmit}>
          <p className="mill-label">Staff portal</p>
          <h2>Welcome back</h2>
          <p>Sign in to your Golden Rice workspace.</p>
          <label htmlFor="username">User ID</label>
          <input
            placeholder="Enter your user ID"
            id="username"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <label htmlFor="password">Password</label>
          <div className="password-row">
            <input
              placeholder="Enter your password"
              id="password"
              type={visible ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              aria-label={visible ? "Hide password" : "Show password"}
              onClick={() => setVisible(!visible)}
            >
              {visible ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>
          {error && <p role="alert">{error}</p>}
          <button
            type="submit"
            disabled={loading || !username.trim() || !password}
          >
            {loading ? "Signing in…" : "Sign in"} <ArrowRight size={18} />
          </button>
        </form>
      </section>
    </main>
  );
}
