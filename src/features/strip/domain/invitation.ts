export const INVITATION_LIMIT = 96;

export function invitationLine(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, INVITATION_LIMIT);
}

export function withInvitation(query: string, raw: string): string {
  const line = invitationLine(raw);
  if (!line) return query;
  const params = new URLSearchParams(query);
  params.set('line', line);
  return params.toString();
}
