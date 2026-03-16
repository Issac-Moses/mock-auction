import type { Metadata } from 'next'
import { Inter, Orbitron } from 'next/font/google'
import './globals.css'
import { Toaster } from 'react-hot-toast'
import Navbar from '@/components/layout/Navbar'

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-body',
})

const orbitron = Orbitron({
  subsets: ['latin'],
  variable: '--font-display',
})

export const metadata: Metadata = {
  title: 'IPL Mock Auction | Host Real-time Cricket Auctions',
  description: 'The ultimate platform for hosting IPL-style cricket mock auctions with real-time bidding, team management, and squad tracking.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${orbitron.variable} font-body stadium-overlay min-h-screen`}>
        <div className="particle-container">
          {/* We can add floating particles here later */}
        </div>
        <div className="relative z-10 flex flex-col min-h-screen">
          <Navbar />
          <main className="flex-grow">
            {children}
          </main>
          <footer className="py-8 text-center text-white/40 border-t border-white/5 backdrop-blur-sm">
            <p className="text-sm font-display tracking-widest uppercase">
              © {new Date().getFullYear()} IPL Mock Auction. All Rights Reserved.
            </p>
          </footer>
        </div>
        <Toaster 
          position="bottom-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1a1a2e',
              color: '#fff',
              border: '1px border white/10',
            },
          }}
        />
      </body>
    </html>
  )
}
