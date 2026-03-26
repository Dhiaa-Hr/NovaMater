import type { Metadata } from 'next'
import { Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google'
import './globals.css'

const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });

export const metadata: Metadata = {
  title: 'NovaMater | Maternal Health Intelligence',
  description: 'Clinical-grade gestational diabetes risk assessment and management.',
}

import { LanguageProvider } from './lib/LanguageContext'
import { PredictionProvider } from './lib/PredictionContext'
import { ChatBot } from '@/components/chatbot'


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@48,400,0,0" rel="stylesheet"/>
      </head>
      <body className={`${playfair.variable} ${jakarta.variable} font-body antialiased bg-slate-50 dark:bg-slate-950`}>
        <LanguageProvider>
          <PredictionProvider>
            {children}
            <ChatBot />
          </PredictionProvider>
        </LanguageProvider>
      </body>
    </html>
  )
}