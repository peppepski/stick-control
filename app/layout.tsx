import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Stick Control — Drum Exercise Generator & Metronome",
  description:
    "Generate random sticking exercises (R/L patterns) in the spirit of George Lawrence Stone's Stick Control, with a built-in metronome.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
