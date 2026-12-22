
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import {
  House,
  CircleUserRound,
  History,
  Moon,
  Sun,
  CheckCircle2,
  Dumbbell,
  ChartNoAxesCombined,
  LogOut,
} from "lucide-react";

import { Button, Modal, useOverlayState } from "@heroui/react";
import NewWorkoutModal from "./new-workout-modal";
import { logout } from "@/actions/auth";
import { THEME_KEY } from "@/lib/brand";
import Brand from "./brand";

const navigation = [
  {
    label: "Dashboard", short: "Home",
    href: "/",
    icon: House,
  },
  {
    label: "Muscle Groups", short: "Muscles",
    href: "/exercises",
    icon: Dumbbell,
  },
  {
    label: "Training Insights", short: "Insights",
    href: "/insights",
    icon: ChartNoAxesCombined,
  },
  {
    label: "Workout History", short: "History",
    href: "/workouts",
    icon: History,
  },
];

type Theme = "dark" | "light";

const themeEvent = `${THEME_KEY}-change`;

function subscribeToTheme(callback: () => void) {
  window.addEventListener(themeEvent, callback);
  return () => window.removeEventListener(themeEvent, callback);
}

function getThemeSnapshot(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function getServerThemeSnapshot(): Theme {
  return "dark";
}

function SignedInCard({
  name,
  email,
  initials,
}: {
  name: string;
  email: string | null;
  initials: string;
}) {
  return (
    <section
      aria-label="Signed in account"
      className="rounded-2xl bg-background p-3.5"
    >
      <div className="flex min-w-0 items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand/15 text-sm font-bold text-brand"
        >
          {initials || "A"}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted">
            Signed in as
          </p>
          <p className="truncate text-sm font-semibold" title={name}>
            {name}
          </p>
          {email && name !== email && (
            <p className="truncate text-xs text-muted" title={email}>
              {email}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

type ToastContextValue = {
  showToast: (message: string) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function useAppToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useAppToast must be used within AppShell.");
  }

  return context;
}

export default function AppShell({
  children,
  user,
}: {
  children: React.ReactNode;
  user: { name?: string | null; email?: string | null };
}) {
  const pathname = usePathname();
  const account = useOverlayState({ defaultOpen: false });
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );

  const [toast, setToast] = useState<{
    message: string;
  } | null>(null);

  const accountName = user.name?.trim() || user.email || "Account";
  const accountInitials = accountName
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  useEffect(() => {
    if (!toast) return;

    const timeoutId = window.setTimeout(() => {
      setToast(null);
    }, 4000);

    return () => window.clearTimeout(timeoutId);
  }, [toast]);

  function showToast(message: string) {
    setToast({ message });
  }

  function toggleTheme() {
    const nextTheme: Theme =
      theme === "dark" ? "light" : "dark";

    document.documentElement.dataset.theme = nextTheme;
    window.dispatchEvent(new Event(themeEvent));

    try {
      localStorage.setItem(THEME_KEY, nextTheme);
    } catch {
      // The theme still changes for the current page if storage is unavailable.
    }

    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${THEME_KEY}=${nextTheme}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
  }

  function navLink(item: (typeof navigation)[number], mobile = false) {
    const active = pathname === item.href || pathname.startsWith(item.href + "/");
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={mobile
          ? `relative flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${active ? "text-brand" : "text-muted"}`
          : `flex items-center gap-3 rounded-xl px-4 py-3 font-medium transition-colors ${active ? "bg-brand/10 text-brand" : "text-muted hover:bg-background hover:text-foreground"}`}
      >
        <item.icon size={mobile ? 22 : 20} strokeWidth={active ? 2.4 : 1.8} aria-hidden />
        {mobile ? item.short : item.label}
      </Link>
    );
  }

  const identity = <SignedInCard name={accountName} email={user.email ?? null} initials={accountInitials} />;
  const signOut = (
    <form action={logout}>
      <button type="submit" className="flex min-h-11 w-full items-center gap-3 rounded-xl px-4 font-medium text-muted hover:bg-background hover:text-foreground">
        <LogOut size={19} aria-hidden /> Sign out
      </button>
    </form>
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      <div className="min-h-dvh">
        <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col gap-6 overflow-y-auto border-r border-border bg-surface p-5 lg:flex">
          <div className="flex h-10 items-center px-2"><Brand /></div>
          {identity}
          <nav aria-label="Main" className="space-y-1">
            {navigation.map(item => navLink(item))}
          </nav>
          <div className="mt-auto border-t border-border pt-3">{signOut}</div>
        </aside>
        <div className="lg:pl-64">
          <header className="app-header sticky top-0 z-20 bg-background/95 backdrop-blur-lg lg:border-b lg:border-border">
            <div className="mx-auto flex h-[60px] max-w-7xl items-center justify-between px-4 sm:px-8 lg:h-20 lg:justify-end lg:gap-4 xl:px-12">
              <div className="lg:hidden"><Brand /></div>
              <div className="flex items-center gap-1">
                <button
                  type="button" onClick={toggleTheme}
                  aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                  className="flex size-11 items-center justify-center rounded-full text-muted hover:bg-surface hover:text-foreground"
                >
                  {theme === "dark" ? <Sun size={21} aria-hidden /> : <Moon size={21} aria-hidden />}
                </button>
                <Modal state={account}>
                  <Button isIconOnly variant="ghost" aria-label="Account" onPress={account.open} className="size-11 rounded-full lg:hidden">
                    <CircleUserRound size={24} strokeWidth={1.75} aria-hidden />
                  </Button>
                  <Modal.Backdrop isDismissable>
                    <Modal.Container size="sm" className="sheet">
                      <Modal.Dialog aria-label="Account" className="gap-4 p-5">
                        <Modal.Header>
                          <Modal.Heading className="text-lg font-semibold">Account</Modal.Heading>
                          <Modal.CloseTrigger />
                        </Modal.Header>
                        {identity}
                        {signOut}
                      </Modal.Dialog>
                    </Modal.Container>
                  </Modal.Backdrop>
                </Modal>
              </div>
              <div className="hidden lg:block"><NewWorkoutModal onSaved={showToast} /></div>
            </div>
          </header>
          <main className="app-main mx-auto w-full max-w-7xl pt-3 sm:pt-6 lg:pt-8">
            {children}
          </main>
        </div>
        <nav aria-label="Main" className="mobile-tabs fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 items-center border-t border-border bg-surface lg:hidden">
          {navigation.slice(0, 2).map(item => navLink(item, true))}
          <div className="flex justify-center"><NewWorkoutModal mobile onSaved={showToast} /></div>
          {navigation.slice(2).map(item => navLink(item, true))}
        </nav>

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed right-4 top-20 z-[60] flex max-w-[calc(100vw-2rem)] items-start gap-3 rounded-xl border border-brand/40 bg-surface px-4 py-3 text-foreground shadow-xl sm:right-8 sm:max-w-md"
          >
            <CheckCircle2
              size={20}
              className="mt-0.5 shrink-0 text-brand"
              aria-hidden="true"
            />

            <p className="text-sm font-medium">{toast.message}</p>

            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="ml-2 text-muted transition-colors hover:text-foreground"
            >
              ×
            </button>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}
