import type { Metadata } from "next";
import { Toaster } from "sileo";
import "./globals.css";

export const metadata: Metadata = {
  title: "Catbox — Share files with a cleaner interface",
  description: "Permanent-ish file host — catbox.moe. Guest upload, no account, no API key.",
  keywords: ["file sharing", "Catbox", "file uploader"],
  icons: { icon: "/favicon.svg", apple: "/icon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}<Toaster position="top-right" theme="system" /></body></html>;
}
