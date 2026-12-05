import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pocket2s",
};

export const viewport: Viewport = { themeColor: "#333333" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="m-0 bg-[#333333] font-[-apple-system,BlinkMacSystemFont,'Segoe_UI',Roboto,sans-serif] antialiased text-[lightgray]">
        {children}
      </body>
    </html>
  );
}
