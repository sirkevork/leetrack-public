import type { Metadata } from "next";
import { Bricolage_Grotesque, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

// The primary heading font — clean, bold, modern
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
});

// The monospace font used for technical values (BPM, key, code)
const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Leetrack | AI Music Production Coach",
  description:
    "Finish your tracks with AI coaching that actually listens to your music and tells you what to do next — in your DAW.",
  metadataBase: new URL("https://leetrack.com"),
  openGraph: {
    title: "Leetrack | Finish Your Tracks with AI Coaching",
    description:
      "AI-powered creative coaching for music producers. Upload your unfinished track and get actionable, DAW-specific guidance to help you finish it.",
    url: "https://leetrack.com",
    siteName: "Leetrack",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Leetrack | Finish Your Tracks with AI Coaching",
    description:
      "AI-powered creative coaching for music producers. Upload your unfinished track and get actionable, DAW-specific guidance to help you finish it.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${bricolage.variable} ${plexMono.variable} antialiased min-h-screen relative flex flex-col font-mono selection:bg-primary/30 selection:text-primary transition-colors duration-300`}
      >
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
