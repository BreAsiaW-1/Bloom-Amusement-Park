
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const normalizedEmail = email.trim().toLowerCase();

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: normalizedEmail,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to log in.");
      }

      if (normalizedEmail.endsWith("@bloom.com")) {
        router.push("/dashboard");
      } else {
        // Customer account page will be added separately.
        router.push("/");
      }

      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#102c25] px-5 py-12">
      {/* Decorative background */}
      <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#d96753]/20 blur-3xl" />
      <div className="absolute -bottom-40 -right-20 h-[500px] w-[500px] rounded-full bg-[#e9b4a6]/10 blur-3xl" />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl bg-[#f7f5ed] shadow-2xl lg:grid-cols-2">
        {/* Branding panel */}
        <section className="relative flex min-h-[260px] flex-col justify-between overflow-hidden bg-[#183d32] p-8 text-white sm:p-12 lg:min-h-[650px]">
          <div className="absolute -right-20 top-20 h-72 w-72 rounded-full border-[35px] border-white/5" />
          <div className="absolute -bottom-24 -left-20 h-80 w-80 rounded-full border-[45px] border-[#d96753]/20" />

          <div className="relative z-10">
            <Link
              href="/"
              className="text-sm font-semibold uppercase tracking-[0.3em] text-[#e9b4a6]"
            >
              Bloom Amusement Park
            </Link>

            <h1 className="mt-12 max-w-md text-4xl font-black leading-tight sm:text-5xl">
              The fun starts before you arrive.
            </h1>

            <p className="mt-5 max-w-sm leading-7 text-white/75">
              Sign in to continue your Bloom experience, manage your park
              operations, or get ready for your next adventure.
            </p>
          </div>

          <div className="relative z-10 mt-12">
            <div className="flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-[#e77d68]" />
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">
                Adventure is waiting
              </span>
            </div>
          </div>
        </section>

        {/* Login form */}
        <section className="flex items-center justify-center px-7 py-12 sm:px-12">
          <div className="w-full max-w-md">
            <Link
              href="/"
              className="text-sm font-medium text-[#747d73] transition hover:text-[#183d32]"
            >
              ← Back to Bloom
            </Link>

            <div className="mt-10">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#d96753]">
                Welcome back
              </p>

              <h2 className="mt-3 text-3xl font-black text-[#183d32]">
                Sign in to Bloom
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#747d73]">
                Enter your email and password to access your account.
              </p>
            </div>

            <form onSubmit={handleLogin} className="mt-9 space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-[#24362f]"
                >
                  Email address
                </label>

                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#dedfd6] bg-white px-4 py-3.5 text-sm text-[#24362f] outline-none transition placeholder:text-[#a2a69d] focus:border-[#183d32] focus:ring-2 focus:ring-[#183d32]/10"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-sm font-semibold text-[#24362f]"
                  >
                    Password
                  </label>
                </div>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-[#dedfd6] bg-white px-4 py-3.5 pr-20 text-sm text-[#24362f] outline-none transition placeholder:text-[#a2a69d] focus:border-[#183d32] focus:ring-2 focus:ring-[#183d32]/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#747d73] hover:text-[#183d32]"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#d96753] px-5 py-4 font-bold text-white shadow-md transition hover:bg-[#c75b48] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign in"}
              </button>
            </form>

            <p className="mt-8 text-center text-xs leading-6 text-[#92978e]">
              Employee and administrator accounts must be created by a Bloom
              administrator.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
