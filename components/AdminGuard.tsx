"use client";

import { useSession } from "next-auth/react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    // Only redirect if session has fully loaded
    if (status === "loading") {
      return;
    }

    // Not authenticated - redirect to login
    if (!session) {
      router.push("/login?callbackUrl=/admin");
      return;
    }

    // Not admin - redirect to home
    if (session.user?.role !== "ADMIN") {
      router.push("/");
      return;
    }
  }, [session, status, router]);

  // Show loading state only during initial session load
  if (status === "loading") {
    return (
      <div className="container py-16 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
          <p className="text-slate-600">Loading / 加载中...</p>
        </div>
      </div>
    );
  }

  // After session loads, always render children
  // Redirects will happen via useEffect above
  return <>{children}</>;
}
