'use client';

import { useState, useTransition } from 'react';

// Newsletter form states
type FormState = 'idle' | 'loading' | 'success' | 'error';

// API URL for newsletter subscription
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4291';

/**
 * Newsletter signup form component
 * Displays an email input with validation and submission handling
 */
export function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [formState, setFormState] = useState<FormState>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [isPending, startTransition] = useTransition();

  // Basic email validation pattern
  const isValidEmail = (value: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value);
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Client-side validation
    if (!email.trim()) {
      setErrorMessage('Please enter your email address');
      setFormState('error');
      return;
    }

    if (!isValidEmail(email)) {
      setErrorMessage('Please enter a valid email address');
      setFormState('error');
      return;
    }

    startTransition(async () => {
      setFormState('loading');
      setErrorMessage('');

      try {
        const response = await fetch(`${API_URL}/api/newsletter/subscribe`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email.trim() }),
        });

        const data = await response.json();

        if (!response.ok) {
          setErrorMessage(data.error || 'Failed to subscribe');
          setFormState('error');
          return;
        }

        // Success - clear form and show success message
        setEmail('');
        setFormState('success');

        // Reset to idle state after 5 seconds
        setTimeout(() => setFormState('idle'), 5000);
      } catch {
        setErrorMessage('Unable to connect. Please try again later.');
        setFormState('error');
      }
    });
  };

  // Show success state
  if (formState === 'success') {
    return (
      <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-center">
        <p className="font-medium text-green-800">Thanks for subscribing!</p>
        <p className="mt-1 text-sm text-green-600">
          You&apos;ll receive our latest updates and marketplace news.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <div className="flex gap-2">
          <input
            id="newsletter-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              // Clear error when user starts typing
              if (formState === 'error') {
                setFormState('idle');
                setErrorMessage('');
              }
            }}
            placeholder="Enter your email"
            disabled={isPending}
            className="flex-1 rounded-lg border border-[--color-border] bg-[--color-background] px-4 py-2 text-[--color-foreground] placeholder:text-[--color-muted] focus:border-[--color-primary] focus:outline-none focus:ring-1 focus:ring-[--color-primary] disabled:opacity-50"
            aria-describedby={formState === 'error' ? 'newsletter-error' : undefined}
          />
          <button
            type="submit"
            disabled={isPending}
            className="rounded-lg bg-[--color-primary] px-4 py-2 font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {isPending ? 'Subscribing...' : 'Subscribe'}
          </button>
        </div>
      </div>

      {/* Error message */}
      {formState === 'error' && errorMessage && (
        <p id="newsletter-error" className="text-sm text-red-600" role="alert">
          {errorMessage}
        </p>
      )}

      {/* Privacy notice */}
      <p className="text-xs text-[--color-muted]">
        Get notified about new ad slots, sponsor opportunities, and marketplace updates. We respect
        your privacy.
      </p>
    </form>
  );
}
