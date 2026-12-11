import type { Metadata, Viewport } from "next";
import { Toaster } from "sileo";
import "./globals.css";

export const metadata: Metadata = {
  title: "Catbox — Drop a file, get a direct link",
  description: "Catbox file upload, up to 200 MB, with a short link included. Guest upload where Catbox accepts it; CATBOX_USERHASH on datacenter hosts.",
  keywords: ["file sharing", "Catbox", "file uploader"],
  icons: { icon: "/favicon.svg", apple: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}<Toaster position="top-center" offset={{ top: 80 }} theme="dark" /></body></html>;
}
