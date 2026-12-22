
import localFont from "next/font/local";
import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { APP_NAME, THEME_KEY } from "@/lib/brand";
import "./globals.css";

const figtree = localFont({
  src: "./fonts/figtree.woff2",
  weight: "300 900",
  display: "swap",
  variable: "--font-figtree",
});

export const viewport: Viewport = { viewportFit: "cover" };

export const metadata: Metadata = {
  applicationName: APP_NAME,
  appleWebApp: { title: APP_NAME },
  title: {
    default: `${APP_NAME} | Training journal`,
    template: `%s | ${APP_NAME}`,
  },
  description:
    `Track your training days, minutes, and muscle groups in ${APP_NAME}, your personal training journal.`,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  // Honor the previous preference until the user next switches themes.
  const preference = cookieStore.get(THEME_KEY) ?? cookieStore.get("emom-theme");
  const theme = preference?.value === "light" ? "light" : "dark";

  return (
    <html lang="en" className={figtree.variable} data-theme={theme}>
      <body>{children}</body>
    </html>
  );
}
