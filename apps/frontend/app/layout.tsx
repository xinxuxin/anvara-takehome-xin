import type { Metadata } from 'next';
import './globals.css';
import { Nav } from './components/nav';
import { Footer } from './components/footer';

export const metadata: Metadata = {
  title: 'Anvara Marketplace',
  description: 'Sponsorship marketplace connecting sponsors with publishers',
  openGraph: {
    title: 'Anvara Marketplace',
    description: 'The sponsorship marketplace connecting sponsors with publishers',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Anvara Marketplace',
    description: 'The sponsorship marketplace connecting sponsors with publishers',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col antialiased">
        <Nav />
        <main className="mx-auto w-full max-w-6xl flex-1 p-4">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
