import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import MotionProvider from "./MotionProvider";

const cormorant = localFont({
  src: "./fonts/cormorant-infant-700.woff2",
  weight: "700",
  variable: "--font-cormorant",
  display: "swap",
});

const proza = localFont({
  src: [
    { path: "./fonts/proza-libre-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/proza-libre-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-proza",
  display: "swap",
});

const source = localFont({
  src: "./fonts/source-code-pro-600.woff2",
  weight: "600",
  variable: "--font-source",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Pocket2s",
};

export const viewport: Viewport = { themeColor: "#1a120d" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${cormorant.variable} ${proza.variable} ${source.variable}`}>
      <body className="bg-surface text-on-surface font-sans antialiased">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
