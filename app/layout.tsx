import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Book Creator",
  description: "Create and track your book ideas"
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
