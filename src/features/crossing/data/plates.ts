/** Select one light and one resolution. The logical river is the same at both sizes. */
export async function loadPlates(day: boolean, small: boolean, courier: HTMLImageElement) {
  const load = async (name: string) => {
    const plate = new Image();
    plate.decoding = 'async';
    plate.src = (small ? '/river/small/' : '/river/') + name + '.webp';
    await plate.decode();
    return plate;
  };
  const [sky, ridge, bank, boat, water, reeds, moon, fittings, channel] = await Promise.all([
    load(day ? 'morning' : 'midnight'),
    load(day ? 'ridge-sun' : 'ridge'),
    load(day ? 'harbours-sun' : 'harbours'),
    courier.decode().then(() => courier),
    load('current'),
    load('shallows'),
    day ? null : load('luna'),
    // The flat painting remains a complete fallback on flaky connections.
    load('fittings').catch(() => undefined),
    load(day ? 'channel-sun' : 'channel').catch(() => undefined),
  ]);
  return { sky, ridge, bank, boat, water, reeds, moon, fittings, channel };
}

export type Plates = Awaited<ReturnType<typeof loadPlates>>;
