'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Coffee, Mail } from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { enteredKey } from '@/lib/regulars/entry';

type Feedback = { tone: 'success' | 'error'; message: string } | null;

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [sending, setSending] = useState(false);
  const supabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );

  async function sendSignInLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setFeedback({ tone: 'error', message: 'Accounts are not connected yet. You can still try the demo below.' });
      return;
    }

    setSending(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setSending(false);

    setFeedback(error
      ? { tone: 'error', message: error.message }
      : { tone: 'success', message: 'Check your inbox. Your link is waiting.' });
  }

  function enterDemo() {
    try {
      window.localStorage.setItem(enteredKey, 'demo');
    } catch {
      // Storage off: the app will still open for this visit.
    }
    router.push('/');
  }

  return (
    <main className="welcome-shell">
      <div className="welcome-logo">
        <span className="welcome-mark" aria-hidden="true"><Coffee size={38} strokeWidth={1.8} /></span>
        <h1 className="welcome-word">regulars</h1>
      </div>
      <p className="welcome-tagline">Come for the coffee.<br />Stay for the regulars.</p>

      <section className="auth-card" aria-labelledby="auth-title">
        <h2 id="auth-title">Join with your email</h2>
        <p className="auth-description">We&apos;ll send you a link. No password to remember.</p>
        {!supabaseConfigured && (
          <div className="auth-setup-note" role="status">
            Accounts aren&apos;t connected yet (Supabase keys go in <code>.env.local</code>). Until then, use the demo.
          </div>
        )}
        <form className="auth-form" onSubmit={sendSignInLink}>
          <label htmlFor="email">Email address</label>
          <input
            autoComplete="email"
            id="email"
            name="email"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            required
            type="email"
            value={email}
          />
          <button className="auth-submit" disabled={sending || !supabaseConfigured} type="submit">
            <Mail size={16} /> {sending ? 'Sending link…' : 'Send me a link'}
          </button>
        </form>
        {feedback && <p className={`auth-feedback ${feedback.tone}`} role="status">{feedback.message}</p>}
      </section>

      <button className="welcome-demo" onClick={enterDemo}>Just looking? Try the demo</button>
      <p className="welcome-footnote">Friends, not dates. No GPS, no pressure.</p>
    </main>
  );
}
