import Link from 'next/link';
import { NewsletterForm } from './newsletter-form';

/**
 * Site footer with newsletter signup and navigation links
 */
export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-[--color-border] bg-gray-50">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-8 md:grid-cols-3">
          {/* Newsletter Section */}
          <div className="md:col-span-2">
            <h3 className="mb-2 text-lg font-semibold">Stay Updated</h3>
            <p className="mb-4 text-sm text-[--color-muted]">
              Subscribe to our newsletter for the latest ad slots, sponsor opportunities, and
              marketplace updates.
            </p>
            <NewsletterForm />
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 text-lg font-semibold">Quick Links</h3>
            <nav className="space-y-2">
              <Link
                href="/marketplace"
                className="block text-[--color-muted] transition-colors hover:text-[--color-foreground]"
              >
                Browse Marketplace
              </Link>
              <Link
                href="/login"
                className="block text-[--color-muted] transition-colors hover:text-[--color-foreground]"
              >
                Sign In
              </Link>
            </nav>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 border-t border-[--color-border] pt-8 text-center text-sm text-[--color-muted]">
          <p>&copy; {currentYear} Anvara. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
