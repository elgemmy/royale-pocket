import { createContext, useContext } from 'react';
import { useLocation, useNavigate } from 'react-router';

import { routes } from '@/shared/config/routes';

export interface DeliveryDraft {
  entry: string;
  slug: string;
  line: string;
}

/** One in-memory return trip. A new sender, reload or direct recipient has no draft. */
export const DraftContext = createContext<{
  draft: DeliveryDraft | null;
  remember: (draft: DeliveryDraft) => void;
} | null>(null);

export function useEditDelivery() {
  const location = useLocation();
  const source: unknown = location.state;
  const draft = useContext(DraftContext)?.draft;
  const navigate = useNavigate();
  if (location.pathname !== routes.play || !draft || source !== draft.entry) return;
  return () => {
    void navigate(-1);
  };
}
