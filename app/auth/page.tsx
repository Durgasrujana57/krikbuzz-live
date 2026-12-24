"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<{ email: string; role: string } | null>(null);

  const submit = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");

      // Store token + user for demo purposes
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      setUser(data.user);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  if (user) {
    return (
      <main className="min-h-screen bg-zinc-950 text-white flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-xl bg-zinc-900 border border-zinc-800 p-6">
          <h1 className="text-xl font-bold mb-2">Logged in</h1>
          <p className="text-sm text-zinc-400 mb-1">Email: {user.email}</p>
          <p className="text-sm text-zinc-400 mb-4">
            Role: <span className="text-emerald-400">{user.role}</span>
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => router.push("/")}
              className="flex-1 bg-emerald-600 hover:bg-emerald-500 px-4 py-2 rounded-lg text-sm font-medium"
            >
              Go to match
            </button>
            <button
              onClick={logout}
              className="flex-1 bg-zinc-800 hover:bg-zinc-700 px-4 py-2 rounded-lg text-sm"
            >
              Logout
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white flex items-center justify-center px-4">
      <div className="max-w-md w-full rounded-xl bg-zinc-900 border border-zinc-800 p-6">
        <h1 className="text-xl font-bold mb-1">
          Krik<span className="text-emerald-400">buzz</span> Live
        </h1>
        <p className="text-sm text-zinc-400 mb-6">
          {mode === "login" ? "Login to your account" : "Create a fan account"}
        </p>

        <div className="space-y-3">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="w-full bg-zinc-800 rounded-lg px-3 py-2 text-sm outline-none border border-zinc-700 focus:border-emerald-500"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder="Password (min 6 chars)"
            className="w-full bg-zinc-800 rounded-lg px-3 py-2 text-sm outline-none border border-zinc-700 focus:border-emerald-500"
          />

          {error && (
            <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            onClick={submit}
            disabled={loading || !email || !password}
            className="w-full bg-emerald-600 hover:bg-emerald-500 px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
          >
            {loading ? "..." : mode === "login" ? "Login" : "Register"}
          </button>
        </div>

        <p className="text-sm text-zinc-400 mt-4 text-center">
          {mode === "login" ? "No account?" : "Already have an account?"}{" "}
          <button
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
            }}
            className="text-emerald-400 hover:underline"
          >
            {mode === "login" ? "Register" : "Login"}
          </button>
        </p>

        <p className="text-xs text-zinc-600 mt-4 text-center">
          New registrations default to <span className="text-zinc-400">fan</span> role.
        </p>
      </div>
    </main>
  );
}