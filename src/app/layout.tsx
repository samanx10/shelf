import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Literata } from "next/font/google";
import { CommandPalette } from "@/components/search/command-palette";
import { SIDEBAR_SCRIPT } from "@/lib/sidebar-config";
import { READER_SCRIPT } from "@/lib/reader-config";
import { OS_SCRIPT } from "@/lib/platform-config";
import "./globals.css";

const sans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
// Literata was designed for long reading on screens.
const serif = Literata({ variable: "--font-literata", subsets: ["latin"], style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: { default: "Shelf: free visual books", template: "%s · Shelf" },
  description:
    "Free, visual, evidence-based books you can read anywhere: How to Think in the AI Era and From Zero to Envoy Gateway Contributor.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfbfa" },
    { media: "(prefers-color-scheme: dark)", color: "#101012" },
  ],
};

// Light, dark or system, set before first paint so there is no flash.
const THEME_SCRIPT = `try{var t=localStorage.getItem("shelf:theme")||"system";if(t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${mono.variable} ${serif.variable} antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT + SIDEBAR_SCRIPT + READER_SCRIPT + OS_SCRIPT }} />
      </head>
      <body data-hue="graphite" className="min-h-dvh bg-sk-floor font-sans text-sk-ink">
        <a href="#content" className="skip-link">
          Skip to content
        </a>
        {children}
        <CommandPalette />
      </body>
    </html>
  );
}
