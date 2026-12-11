import { describe, expect, it } from 'vitest';
import { invitationLine, withInvitation } from './invitation';

describe('optional invitation', () => {
  it('leaves a bare deck unchanged', () => {
    expect(withInvitation('name=Hog&cards=a,b', '  ')).toBe('name=Hog&cards=a,b');
  });
  it('shares only one bounded line', () => {
    expect(invitationLine(' Gift\n for you ')).toBe('Gift for you');
    expect(invitationLine('x'.repeat(200))).toHaveLength(96);
    const params = new URLSearchParams(withInvitation('name=Hog&cards=a,b', 'Try without Log'));
    expect([...params.keys()]).toEqual(['name', 'cards', 'line']);
    expect(params.get('line')).toBe('Try without Log');
  });
});
