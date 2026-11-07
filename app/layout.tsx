import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Manrope } from "next/font/google";
import { site } from "@/lib/site";
import { clockLabel } from "@/lib/sun";
import { preconnect, preload } from "react-dom";

const [h0, m0] = site.hours.start.split(":").map(Number);
const START = clockLabel(h0 * 60 + m0);
import "./globals.css";

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
});

const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"] });

export const metadata: Metadata = {
  title: `${site.name} · A barn for weddings in ${site.town}, ${site.state}`,
  description: `${site.kind} in ${site.town}, ${site.state}, one wedding a day. See which weekends are still free and what your day would cost, hold a date free for seven days, and watch the light fall from ${START} to the sparklers.`,
};

export const viewport: Viewport = {
  themeColor: "#1e2340",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  // The hero photo is the first screen: start fetching it with the HTML, ahead of scripts.
  preconnect("https://images.pexels.com", { crossOrigin: "anonymous" });
  preload(site.photos.hero.preview, { as: "image", fetchPriority: "high", crossOrigin: "anonymous" });
  preload(site.photos.hero.src, { as: "image", fetchPriority: "high", crossOrigin: "anonymous" });
  return (
    <html lang="en" className={`${instrument.variable} ${manrope.variable}`}>
      <body>{children}</body>
    </html>
  );
}
