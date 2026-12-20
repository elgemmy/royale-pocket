import { PageMessage } from '@/app/pages/PageMessage';

/** Stands in for pages that are designed but not built yet, so no link in the app is dead. */
export function ComingSoonPage({ title }: { title: string }) {
  return <PageMessage title={title}>This part of Royale Pocket is coming soon.</PageMessage>;
}
