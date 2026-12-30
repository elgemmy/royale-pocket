import { type ReactNode, useState } from 'react';

import { type DeliveryDraft, DraftContext } from '@/features/strip/application/deliveryDraft';

export function DeliveryDraftProvider({ children }: { children: ReactNode }) {
  const [draft, remember] = useState<DeliveryDraft | null>(null);
  return <DraftContext value={{ draft, remember }}>{children}</DraftContext>;
}
