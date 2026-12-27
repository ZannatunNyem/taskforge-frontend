import type { Metadata } from "next";
import "./globals.css";
import AuthProvider from "@/src/providers/AuthProvider";

export const metadata: Metadata = {
  title: "Taskforge | Task Management",
  description: "Manage projects, tasks and teams with Taskforge.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
