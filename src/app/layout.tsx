import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Fraunces, Caveat, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { site } from "@/data/content";
import { env } from "@/lib/env";
import { THEME_INIT_SCRIPT } from "@/lib/theme-script";
import { Providers } from "@/components/Providers";
import "./globals.css";

const fontSerif = Fraunces({
  variable: "--font-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const fontHand = Caveat({
  variable: "--font-hand",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const fontMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
  title: `${site.name} — ${site.role}`,
  description: `Portfolio of ${site.name}. Switch on the old computer, talk to its terminal, then follow the graphite pencil through experience, projects and skills.`,
  openGraph: {
    title: `${site.name} — ${site.role}`,
    description: `Portfolio of ${site.name}. Switch on the old computer, talk to its terminal, then follow the graphite pencil through experience, projects and skills.`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — ${site.role}`,
    description: `Portfolio of ${site.name}.`,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#121416" },
    { media: "(prefers-color-scheme: light)", color: "#ebe7dc" },
  ],
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <html
      lang="en"
      data-theme="dark"
      // The inline theme script changes data-theme before hydration, on purpose.
      suppressHydrationWarning
      className={`${fontSerif.variable} ${fontHand.variable} ${fontMono.variable}`}
    >
      <head>
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <Providers>{children}</Providers>
        <Analytics />
      </body>
    </html>
  );
}
