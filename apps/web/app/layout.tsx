import type { Metadata } from "next";
import { cn } from "@repo/ui/lib/utils";
import { Toaster } from "@repo/ui/components/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { fontVariables } from "./fonts";
import "@repo/ui/globals.css";

export const metadata: Metadata = {
  title: { default: "PlacedIn", template: "%s · PlacedIn" },
  description: "Learning sheets, roadmaps and progress tracking.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("font-sans antialiased", ...fontVariables)}
    >
      <body>
        <ThemeProvider>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
