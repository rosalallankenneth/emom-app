import Link from "next/link";
import Brand from "@/components/brand";
import { APP_NAME } from "@/lib/brand";

export default function AuthCard({
  mode,
  children,
  loading = false,
}: {
  mode: "login" | "register";
  children: React.ReactNode;
  loading?: boolean;
}) {
  const isLogin = mode === "login";

  return (
    <main className="auth-screen flex min-h-dvh items-center justify-center px-4 py-8 sm:py-12">
      <div className="w-full max-w-md">
        <Brand centered />
        <section className="rounded-3xl border border-border bg-surface p-5 shadow-xl shadow-black/5 sm:p-8">
          <h1 className="page-title">{isLogin ? "Welcome back" : "Create your account"}</h1>
          <p className="mt-2 text-sm leading-5 text-muted">
            {isLogin ? "Sign in to your training journal." : "Track your workouts and progress in one place."}
          </p>
          <div className="mt-6">{children}</div>

          {loading ? (
            <div aria-hidden="true" className="mt-6 flex animate-pulse justify-center border-t border-border pt-5">
              <div className="h-4 w-48 rounded bg-border" />
            </div>
          ) : (
            <p className="mt-6 border-t border-border pt-5 text-center text-sm text-muted">
              {isLogin ? `New to ${APP_NAME}?` : "Already have an account?"}{" "}
              <Link
                href={isLogin ? "/register" : "/login"}
                className="font-semibold text-foreground underline decoration-brand underline-offset-4 hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                {isLogin ? "Create an account" : "Sign in"}
              </Link>
            </p>
          )}
        </section>
        <p className="mt-6 text-center text-sm text-muted">Train consistently. Progress naturally.</p>
      </div>
    </main>
  );
}
