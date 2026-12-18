'use client';

import { useRouter } from 'next/navigation';
import { enteredKey } from '@/lib/regulars/entry';

export function DemoButton({ className, children }: { className?: string; children: React.ReactNode }) {
  const router = useRouter();

  function enterDemo() {
    try {
      window.localStorage.setItem(enteredKey, 'demo');
    } catch {
      // Storage off: the app will still open for this visit.
    }
    router.push('/');
  }

  return <button type="button" className={className} onClick={enterDemo}>{children}</button>;
}
