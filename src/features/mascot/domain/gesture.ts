import { EASINGS, type EaseName, smoothstep } from '@/features/mascot/domain/math';

/** A bone takes r (degrees), x and y; `lids` takes open (1 is open); `look` and `crown` take x, y and r. */
export type Channel = 'r' | 'x' | 'y' | 'open';

export type PoseChannels = Readonly<Partial<Record<Channel, number>>>;

/** What every part is doing at one moment. A part that is missing is at rest. */
export type Pose = Readonly<Partial<Record<string, PoseChannels>>>;

export const REST_POSE: Pose = Object.freeze({});

/** [seconds, value, ease]. Without an ease the segment leading to the stop uses smoothstep. */
export type Stop = readonly [time: number, value: number, ease?: EaseName];

export type TrackKey = `${string}.${Channel}`;

export interface GestureDefinition {
  /** Seconds. */
  duration: number;
  /** Plays the sparkle burst while the gesture runs. */
  sparkle?: boolean;
  tracks: Readonly<Partial<Record<TrackKey, readonly Stop[]>>>;
}

interface CompiledTrack {
  part: string;
  channel: Channel;
  stops: readonly Stop[];
}

export interface CompiledGesture {
  duration: number;
  tracks: readonly CompiledTrack[];
}

/** Value of a track at `time` seconds. Holds the first value before the first stop and the last after the end. */
export function sampleTrack(stops: readonly Stop[], time: number): number {
  const first = stops[0];
  if (!first) return 0;
  if (time <= first[0]) return first[1];
  for (let i = 1; i < stops.length; i += 1) {
    const stop = stops[i];
    const previous = stops[i - 1];
    if (!stop || !previous) break;
    const [end, value, ease] = stop;
    if (time <= end) {
      const [start, from] = previous;
      const t = (time - start) / (end - start);
      return from + (value - from) * (ease ? EASINGS[ease] : smoothstep)(t);
    }
  }
  return stops[stops.length - 1]?.[1] ?? 0;
}

const CHANNELS: readonly string[] = ['r', 'x', 'y', 'open'] satisfies Channel[];
const isChannel = (value: string): value is Channel => CHANNELS.includes(value);

/** Splits the "part.channel" keys once, so sampling a frame does no string work. */
export function compileGesture(definition: GestureDefinition): CompiledGesture {
  const tracks: CompiledTrack[] = [];
  for (const [key, stops] of Object.entries<readonly Stop[] | undefined>(definition.tracks)) {
    const dot = key.lastIndexOf('.');
    const part = key.slice(0, dot);
    const channel = key.slice(dot + 1);
    if (!stops || dot <= 0 || !isChannel(channel)) continue;
    tracks.push({ part, channel, stops });
  }
  return { duration: definition.duration, tracks };
}

/** The pose `time` seconds into a gesture, or null once it is over. */
export function gesturePoseAt(gesture: CompiledGesture, time: number): Pose | null {
  if (time >= gesture.duration) return null;
  const pose: Record<string, Partial<Record<Channel, number>>> = {};
  for (const { part, channel, stops } of gesture.tracks) {
    const channels = (pose[part] ??= {});
    channels[channel] = sampleTrack(stops, time);
  }
  return pose;
}

/**
 * The next idle gesture. Works through the names in a shuffled order and never plays the same one twice
 * in a row, also across the end of one shuffled round and the start of the next.
 */
export function nextGesture<T extends string>(
  queue: readonly T[],
  last: T | undefined,
  names: readonly T[],
  random: () => number = Math.random,
): { gesture: T | undefined; queue: T[] } {
  const pending = [...queue];
  if (!pending.length) {
    const pool = [...names];
    while (pool.length) pending.push(...pool.splice(Math.floor(random() * pool.length), 1));
    if (pending[0] === last && pending.length > 1) {
      const first = pending.shift();
      if (first !== undefined) pending.push(first);
    }
  }
  const gesture = pending.shift();
  return { gesture, queue: pending };
}
