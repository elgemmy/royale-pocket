/** A confirmed copy or share can light the beacon. No player or deck data leaves the sender. */
const beacon = new EventTarget();
const eventName = 'signal';

export function lightBeacon() {
  beacon.dispatchEvent(new Event(eventName));
}

export function listenForSignal(handler: () => void) {
  beacon.addEventListener(eventName, handler);
  return () => {
    beacon.removeEventListener(eventName, handler);
  };
}
