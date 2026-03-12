import type { Metadata } from 'next'
import '../styles/globals.css'

export const metadata: Metadata = {
  title: 'Website Blueprint Builder',
  description: 'Generate a professional website blueprint in minutes. Answer guided questions and get a complete master prompt for your developer or AI system.',
  keywords: 'website planning, website blueprint, web design brief, website requirements',
  openGraph: {
    title: 'Website Blueprint Builder',
    description: 'Turn your idea into a complete website plan.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
