import type { Metadata } from "next";
import { DM_Serif_Display, Geist } from "next/font/google";
import "./globals.css";

const sans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const display = DM_Serif_Display({
  variable: "--font-display-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Taleem Radar | Admissions, Scholarships, Internships & Hackathons",
  description:
    "Find admissions, scholarships, internships and hackathons for Pakistani students, check eligibility and get a document checklist.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} antialiased`}>
      <body className="bg-canvas font-sans text-paper">{children}</body>
    </html>
  );
}
