import { describe, expect, it } from 'vitest';

import { catalogue } from './catalogue';

import { readDeckLink, searchCards } from '@/features/strip/domain/deckLink';
import { gameDeckUrl, incomingQuery } from '@/features/strip/domain/strip';

const ids = '26000021;26000014;26000038;26000030;26000010;27000000;28000000;28000011';
const hog = [
  'hog-rider',
  'musketeer',
  'ice-golem',
  'ice-spirit',
  'skeletons',
  'cannon',
  'fireball',
  'the-log',
];
const read = (text: string) => readDeckLink(text, catalogue);
const cardIds = (text: string) => {
  const reading = read(text);
  return reading.ok ? reading.cards.map((card) => card.id) : reading.problem;
};

describe('reading a pasted deck link', () => {
  it.each([
    ['the web link', `https://link.clashroyale.com/deck/en?deck=${ids}`],
    ['an encoded link', `https://link.clashroyale.com/deck/en?deck=${ids.replaceAll(';', '%3B')}`],
    [
      'the in-game share link',
      `https://link.clashroyale.com/en?clashroyale://copyDeck?deck=${ids}&l=Royals&tt=159000000`,
    ],
    ['a link inside a message', `Try this! https://link.clashroyale.com/deck/en?deck=${ids}&id=ABC now`],
  ])('reads %s and keeps the card order', (_, text) => {
    expect(cardIds(text)).toEqual(hog);
  });

  it('reads a Royale Pocket link with its name', () => {
    const reading = read(`https://example.com/play?${incomingQuery('My Hog', hog)}`);
    expect(reading).toMatchObject({ ok: true, name: 'My Hog' });
  });

  it('reads back the game link this app creates, for every card', () => {
    for (let start = 0; start + 8 <= catalogue.length; start += 4) {
      const cards = catalogue.slice(start, start + 8);
      expect(cardIds(gameDeckUrl(cards))).toEqual(cards.map((card) => card.id));
    }
  });

  it.each([
    ['hello', 'not-a-deck'],
    [`https://example.com/?deck=${ids}`, 'not-a-deck'],
    ['https://example.com/play?name=x&cards=zap', 'not-a-deck'],
    ['https://link.clashroyale.com/deck/en?deck=26000021;26000014', 'wrong-count'],
    [`https://link.clashroyale.com/deck/en?deck=${ids.replace('26000014', '26000021')}`, 'wrong-count'],
    [`https://link.clashroyale.com/deck/en?deck=${ids.replace('26000014', '99999999')}`, 'unknown-card'],
  ])('explains why %s does not work', (text, problem) => {
    expect(read(text)).toEqual({ ok: false, problem });
  });
});

describe('searching cards', () => {
  it.each([
    ['pekka', ['Mini P.E.K.K.A', 'P.E.K.K.A']],
    ['x bow', ['X-Bow']],
    [' LOG ', ['The Log']],
    ['zzz', []],
  ])('finds %s', (query, names) => {
    expect(searchCards(catalogue, query).map((card) => card.name)).toEqual(names);
  });
});

describe('the catalogue', () => {
  it('has unique ids and game ids', () => {
    expect(new Set(catalogue.map((card) => card.id)).size).toBe(catalogue.length);
    expect(new Set(catalogue.map((card) => card.gameId)).size).toBe(catalogue.length);
  });
});
