import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ClickSpark from "../components/ClickSpark";
import Script from "next/script";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ApexWealth - Personal Expense Tracker",
  description: "Track your income, manage expenses, and set up budgets in real-time with ApexWealth.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" />
      </head>
      <body className="min-h-full flex flex-col">
        <ClickSpark sparkColor="#3b82f6" sparkCount={8} sparkRadius={25} sparkSize={12} duration={450} easing="ease-out">
          {children}
        </ClickSpark>
      </body>
    </html>
  );
}
