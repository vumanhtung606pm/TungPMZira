"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import ThemeBackground from "@/components/ThemeBackground";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      let response: Response | undefined;

      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          response = await fetch("http://localhost:4000/auth/login", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              email,
              password,
            }),
          });
          break;
        } catch (error) {
          if (!(error instanceof TypeError)) {
            throw error;
          }

          if (attempt === 2) {
            throw new Error(
              "Unable to connect to the server. Please check that the API is running and try again."
            );
          }

          await new Promise((resolve) =>
            window.setTimeout(resolve, 500 * (attempt + 1))
          );
        }
      }

      if (!response) {
        throw new Error("Unable to connect to the server.");
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      router.push("/");
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const normalizedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!name.trim()) {
      setError("Name is required.");
      return;
    }

    if (!password) {
      setError("Password is required.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("http://localhost:4000/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          email: normalizedEmail,
          password,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Sign up failed");
      }

      setName("");
      setPassword("");
      setIsSignUp(false);
      setSuccess("Registration successful. You can now sign in.");
      window.setTimeout(() => setSuccess(""), 4000);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  const switchForm = () => {
    setIsSignUp((current) => !current);
    setError("");
    setPassword("");
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#08060d] px-6 text-white">
      <ThemeBackground />

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 text-center">
          <div className="mb-3 flex justify-center">
            <svg
              aria-hidden="true"
              viewBox="0 0 100 72"
              className="h-16 w-24 overflow-visible drop-shadow-[0_0_14px_rgba(180,0,255,0.7)]"
            >
              <defs>
                <linearGradient id="login-logo-gradient" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#20e9ff" />
                  <stop offset="0.48" stopColor="#8715ff" />
                  <stop offset="1" stopColor="#f000ed" />
                </linearGradient>
              </defs>
              <path
                d="M8 8h84v15H39l53 34v15H8V57h53L8 23V8Z"
                fill="url(#login-logo-gradient)"
                stroke="#35eaff"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M19 16h61M20 64h60"
                fill="none"
                stroke="white"
                strokeOpacity="0.72"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <circle cx="79" cy="16" r="2" fill="#a6fbff" />
              <circle cx="20" cy="64" r="2" fill="#ffa1ff" />
            </svg>
          </div>

          <h1 className="bg-gradient-to-r from-cyan-300 via-violet-400 to-fuchsia-400 bg-clip-text text-2xl font-semibold tracking-wide text-transparent drop-shadow-[0_0_12px_rgba(180,0,255,0.45)]">
            TungPMZira
          </h1>

          <p className="mt-2 text-sm text-zinc-400">
            Manage smarter. Ship faster
          </p>
        </div>

        {/* Login card */}
        <div className="rounded-2xl border border-white/10 bg-[#100d17]/80 p-8 shadow-2xl shadow-black/60 backdrop-blur-2xl">
          <div className="mb-7">
            <h2 className="text-lg font-medium text-zinc-100">
              {isSignUp ? "Create your account" : "Welcome back"}
            </h2>

            <p className="mt-1 text-sm text-zinc-500">
              {isSignUp
                ? "Sign up to get started."
                : "Sign in to continue to your workspace."}
            </p>
          </div>

          <form
            onSubmit={isSignUp ? handleSignUp : handleSubmit}
            noValidate={isSignUp}
            className="space-y-5"
          >
            {isSignUp && (
              <div>
                <label className="mb-2 block text-sm text-zinc-300">
                  Name
                </label>

                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/10"
                  required={isSignUp}
                />
              </div>
            )}

            <div>
              <label className="mb-2 block text-sm text-zinc-300">
                Email
              </label>

              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/10"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-zinc-300">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 pr-12 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-0 flex items-center px-4 text-zinc-400 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-500"
                >
                  {showPassword ? (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-5 w-5"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"
                      />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  ) : (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-5 w-5"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.5 9.5 7-.4 1-1.3 2.3-2.6 3.5M6.2 6.2C3.9 7.7 2.4 10 2 12c1 2.5 4.5 7 10 7 1.3 0 2.5-.3 3.6-.8"
                      />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="group relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-violet-700 via-fuchsia-600 to-purple-500 px-4 py-3 text-sm font-medium text-white shadow-lg shadow-fuchsia-700/25 transition hover:scale-[1.01] hover:shadow-fuchsia-500/40 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="relative z-10">
                {loading
                  ? isSignUp
                    ? "Signing up..."
                    : "Signing in..."
                  : isSignUp
                    ? "Sign Up"
                    : "Sign In"}
              </span>

              <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            </button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs text-zinc-500">
            <span className="h-px flex-1 bg-white/10" />
            <span>Or</span>
            <span className="h-px flex-1 bg-white/10" />
          </div>

          <button
            type="button"
            onClick={switchForm}
            disabled={loading}
            className="w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-sm font-medium text-white transition hover:border-white/40 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSignUp ? "Sign In" : "Sign Up"}
          </button>
        </div>

        {success && (
          <div
            role="status"
            aria-live="polite"
            className="fixed right-6 top-6 z-50 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-5 py-3 text-sm text-emerald-300 shadow-xl shadow-emerald-950/30 backdrop-blur-xl"
          >
            {success}
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-zinc-600">
          <span className="h-px w-8 bg-zinc-800" />
          <span>TungPMZira</span>
          <span className="text-zinc-500">•</span>
          <span className="text-zinc-500">Workspace</span>
          <span className="h-px w-8 bg-zinc-800" />
        </div>
      </div>
    </main>
  );
}