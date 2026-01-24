import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import ConfigureAmplifyClientSide from "@/components/ConfigureAmplify";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "SR PHOTOGRAPHIE | Mariage, Photobooth & DJ",
  description: "Agence événementielle à Montréal spécialisée dans la photographie de mariage, services de DJ et location de Photobooth.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="scroll-smooth">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ConfigureAmplifyClientSide />
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
