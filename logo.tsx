import type { Metadata } from "next";
import "@/app/globals.css";
import { Header } from "@/components/header";

export const metadata: Metadata = {
  title: "Transferradar",
  description: "Alle transfergeruchten per club, beheerd door echte clubvolgers."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl" className="dark">
      <body className="min-h-screen bg-[#F7F7F5] font-sans text-zinc-950 antialiased dark:bg-[#090B0F] dark:text-white">
        <Header />
        {children}
      </body>
    </html>
  );
}
