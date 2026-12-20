/** These local cues carry no player, deck or message data. A confirmed
 * send has a separate channel so a draft can never light the beacon. */
const lights = new EventTarget();

export type Cue = 'clock' | 'cargo' | 'letter';

export function cueCourier(cue: Cue) {
  lights.dispatchEvent(new CustomEvent<Cue>('cueCourier', { detail: cue }));
}

export function lightBeacon() {
  lights.dispatchEvent(new Event('signal'));
}

export function listenForSignal(sent: () => void, respond: (cue: Cue) => void) {
  const receive = (event: Event) => {
    respond((event as CustomEvent<Cue>).detail);
  };
  lights.addEventListener('signal', sent);
  lights.addEventListener('cueCourier', receive);
  return () => {
    lights.removeEventListener('signal', sent);
    lights.removeEventListener('cueCourier', receive);
  };
}
