import type { Metadata } from "next";
import localFont from "next/font/local";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Motion, Welcome } from "@/components/Motion";
import "@/styles/base.css";
import "@/styles/shell.css";
import "@/styles/story.css";
import "@/styles/interactive.css";
import "@/styles/assembly.css";

const display = localFont({
  src: "../../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",
  variable: "--display",
  weight: "200 800",
});
const body = localFont({
  src: "../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  variable: "--body",
  weight: "100 900",
});
const italic = localFont({
  src: "../../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2",
  variable: "--italic",
  weight: "400",
  style: "italic",
});
const mono = localFont({
  src: "../../node_modules/@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2",
  variable: "--mono",
  weight: "100 900",
  preload: false,
});

export const metadata: Metadata = {
  title: { default: "ELORS — Intelligence. Without Boundaries.", template: "%s | ELORS" },
  description:
    "Explore the ELORS vision for personal intelligence, creative work, financial decisions and connected living.",
};

const intro = `try{if(location.pathname==='/'&&!location.hash&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!localStorage.getItem('elors.welcome')){localStorage.setItem('elors.welcome','seen');document.documentElement.dataset.intro='on';setTimeout(()=>delete document.documentElement.dataset.intro,2200)}}catch{}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={[display.variable, body.variable, italic.variable, mono.variable].join(" ")}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: intro }} />
      </head>
      <body id="top">
        <Welcome />
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Navigation />
        <main id="main">{children}</main>
        <Footer />
        <Motion />
      </body>
    </html>
  );
}
