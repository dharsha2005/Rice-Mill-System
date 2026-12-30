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
      <section className="mill-scene">
        <div className="mill-brand">
          <Wheat size={32} /> Golden Rice
        </div>
        <div>
          <p className="mill-label">Mill operations</p>
          <h1>
            From paddy
            <br />
            to dispatch.
          </h1>
          <p>
            Track purchases, milling batches, stock and sales in one workspace.
          </p>
        </div>
        <svg
          viewBox="0 0 700 320"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
        >
          <circle cx="490" cy="117" r="81" fill="#edbe70" stroke="none" />
          <path
            d="M0 130Q100 70 230 130T480 135T710 110V320H0Z"
            fill="#224c42"
          />
          <path d="M0 158Q135 110 380 171T710 128V320H0Z" fill="#143c34" />
          <g fill="#163c32">
            <path d="M105 170V93L164 52L222 93V170M105 93H222M164 52H290L348 93V175H222V93H348M132 168V112H193V168M162 112V168" />
            {[244, 282, 320].map((x) => (
              <rect key={x} x={x} y="113" width="14" height="26" />
            ))}
            {[363, 417].map((x) => (
              <path
                key={x}
                d={`M${x} 178v-98l24-20 24 20v100m-48-100h48m-48 12h48m-48 55h48`}
              />
            ))}
          </g>
          <path d="M0 178Q170 150 410 177T705 154V330H0Z" fill="#10352f" />
          {Array.from({ length: 25 }, (_, i) => (
            <path
              key={i}
              d={`M${i * 31} 184 Q${i * 55 - 260} 214 ${i * 96 - 845} 340`}
              opacity=".6"
            />
          ))}
        </svg>
      </section>
      <section className="mill-access">
        <form onSubmit={handleSubmit}>
          <p className="mill-label">Staff access</p>
          <h2>Sign in</h2>
          <p>Use your Golden Rice account to continue.</p>
          <label htmlFor="username">User ID</label>
          <input
            id="username"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <label htmlFor="password">Password</label>
          <div className="password-row">
            <input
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
