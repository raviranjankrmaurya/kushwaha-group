import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "../lib/auth";
import { QueryProvider } from "../lib/query-provider";

export const metadata: Metadata = {
  title: "KUSHWAHA GROUP — Administration",
  description: "Administration dashboard for the KUSHWAHA GROUP platform.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <QueryProvider>
          <AuthProvider>{children}</AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
