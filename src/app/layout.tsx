import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/context/AuthContext'
import { ThemeProvider } from '@/context/ThemeContext'
import { MusicProvider } from '@/context/MusicContext'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import FloatingStack from '@/components/floating/FloatingStack'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'ToolForge — AI-Powered Tools',
  description: 'Summarize, translate, generate passwords, shorten URLs and more.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <ThemeProvider>
          <AuthProvider>
          <MusicProvider>
            <Navbar />
            {children}
            <Footer />
            <FloatingStack />
          </MusicProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}