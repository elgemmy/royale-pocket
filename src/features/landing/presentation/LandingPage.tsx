import { useRef } from 'react';

import { ClosingSection } from '@/features/landing/presentation/ClosingSection';
import { DeckSection } from '@/features/landing/presentation/DeckSection';
import { HeroSection } from '@/features/landing/presentation/HeroSection';
import { ShareSection } from '@/features/landing/presentation/ShareSection';
import { type KipHandle } from '@/features/mascot';

/** The marketing page at "/". Each section is mobile first and stacks on phones. */
export function LandingPage() {
  const champion = useRef<KipHandle>(null);
  // Kip celebrates a shared deck. He ignores it when he is off screen or busy.
  const celebrate = () => {
    champion.current?.play('flourish');
  };

  return (
    <>
      <HeroSection />
      <DeckSection onShared={celebrate} />
      <ShareSection champion={champion} onShared={celebrate} />
      <ClosingSection />
    </>
  );
}
