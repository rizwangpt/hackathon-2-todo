"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { isAuthenticated } from "@/lib/auth";

const FEATURES = [
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
      </svg>
    ),
    title: "Smart Task Management",
    desc: "Create, organize, and track tasks with priorities and due dates.",
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
      </svg>
    ),
    title: "Priority Filtering",
    desc: "Filter by status and priority to focus on what matters most.",
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    ),
    title: "Secure & Private",
    desc: "Your data is protected with encrypted authentication.",
  },
];

export default function LandingPage() {
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated()) {
      router.replace("/dashboard");
    }
  }, [router]);

  return (
    <main className="min-h-screen bg-gradient-to-br from-deep-950 via-purple-900 to-deep-900 flex flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 bg-lavender-500 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <span className="text-xl font-bold text-white">TaskFlow</span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/signin"
            className="px-5 py-2 text-purple-200 hover:text-white font-medium transition-colors text-sm"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="px-5 py-2 bg-lavender-500 hover:bg-lavender-400 text-white font-semibold rounded-lg transition-colors text-sm"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <div className="flex-1 flex items-center justify-center px-4">
        <div className="max-w-3xl w-full text-center animate-fade-in">
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/15 rounded-full px-4 py-1.5 mb-6">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse-soft"></span>
              <span className="text-purple-200 text-sm font-medium">Free to use &mdash; No credit card</span>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-4 leading-tight">
              Organize your work.<br />
              <span className="text-lavender-400">Achieve more.</span>
            </h1>
            <p className="text-purple-200/80 text-lg md:text-xl max-w-xl mx-auto leading-relaxed">
              A beautiful task manager with priorities, due dates, and smart filtering to keep you on track.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-16">
            <Link
              href="/signup"
              className="w-full sm:w-auto px-8 py-3.5 bg-lavender-500 hover:bg-lavender-400 text-white font-semibold rounded-xl transition-all text-base shadow-lg shadow-purple-900/40"
            >
              Start for Free
            </Link>
            <Link
              href="/signin"
              className="w-full sm:w-auto px-8 py-3.5 bg-white/10 hover:bg-white/15 text-white font-semibold rounded-xl border border-white/20 transition-all text-base"
            >
              Sign In
            </Link>
          </div>

          {/* Feature cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {FEATURES.map((f, i) => (
              <div
                key={i}
                className="glass-card rounded-xl p-5 text-left animate-slide-in-up"
                style={{ animationDelay: `${0.1 + i * 0.1}s`, animationFillMode: "both" }}
              >
                <div className="w-10 h-10 bg-lavender-500/20 rounded-lg flex items-center justify-center text-lavender-400 mb-3">
                  {f.icon}
                </div>
                <h3 className="text-white font-semibold text-sm mb-1">{f.title}</h3>
                <p className="text-purple-300/70 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center py-6 text-purple-400/50 text-xs">
        Built with Next.js & FastAPI
      </footer>
    </main>
  );
}
