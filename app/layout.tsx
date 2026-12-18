import type { Metadata, Viewport } from "next"
import { Caveat, Jost, Unbounded } from "next/font/google"
import "./globals.css"

const display = Unbounded({ variable: "--fonte-display", subsets: ["latin"], display: "swap" })
const texto = Jost({ variable: "--fonte-texto", subsets: ["latin"], display: "swap" })
const mao = Caveat({ variable: "--fonte-mao", subsets: ["latin"], display: "swap" })

export const metadata: Metadata = {
  title: "Why knowing hasn't been enough · Breath Ambassadors",
  description: "You've tried everything to feel better. What if you've been missing something? For the woman who holds everything together and still can't shut her mind off. From Breath Ambassadors in Lake Orion, Michigan.",
  robots: { index: false, follow: false },
}

export const viewport: Viewport = {
  themeColor: "#0a0c1a",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-US" className={`${display.variable} ${texto.variable} ${mao.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  )
}
