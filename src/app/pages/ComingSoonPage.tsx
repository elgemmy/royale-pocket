import { PageMessage } from '@/app/pages/PageMessage';

/** Stands in for pages that are designed but not built yet, so no link in the app is dead. */
export function ComingSoonPage({ title }: { title: string }) {
  return <PageMessage title={title}>Kip is still building this part. It is coming soon.</PageMessage>;
}
