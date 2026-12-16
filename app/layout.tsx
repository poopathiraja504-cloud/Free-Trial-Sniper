import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Free-Trial Sniper", description: "Never pay for a forgotten free trial again." };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
