// The code inside a share link: everything about a result in about 54 characters. No page needed, so tests can use it.
const b64 = (u) =>
    btoa(String.fromCharCode(...u))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, ""),
  un64 = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
export const DECK = 24; // the pairs everyone with the same deck sees
export const cleanName = (s) =>
  String(s || "")
    .replace(/[\u0000-\u001f<>]/g, "")
    .trim()
    .slice(0, 16);

// 1 version · 1 deck · 3 picks (24 bits) · 12 families · 16 axes · 1 crowd · 1 said + 1 · 2 number of picks · name
export function pack(r) {
  const q = (v) => (v == null ? 255 : Math.round(Math.max(0, Math.min(1, v)) * 254)),
    bits = [0, 0, 0];
  r.picks.forEach((c, i) => {
    if (c === 1) bits[i >> 3] |= 1 << (i & 7);
  });
  return b64(
    Uint8Array.from([
      1,
      r.deck,
      ...bits,
      ...r.fams.map(q),
      ...r.axes.map(q),
      q(r.crowd),
      (r.said ?? -1) + 1,
      (r.n >> 8) & 255,
      r.n & 255,
      ...new TextEncoder().encode(cleanName(r.name)),
    ]),
  );
}
export function unpack(s, { nf, nx, decks }) {
  // null for anything that is not a valid code
  try {
    const u = un64(s),
      base = 5 + nf + nx + 4;
    if (u[0] !== 1 || u.length < base || u.length > base + 64 || u[1] >= decks || u[base - 3] > nf) return null;
    const q = (v) => (v === 255 ? null : v / 254);
    return {
      deck: u[1],
      picks: Array.from({ length: DECK }, (_, i) => (u[2 + (i >> 3)] >> (i & 7)) & 1),
      fams: Array.from(u.slice(5, 5 + nf), q),
      axes: Array.from(u.slice(5 + nf, 5 + nf + nx), q),
      crowd: q(u[base - 4]),
      said: u[base - 3] - 1,
      n: (u[base - 2] << 8) | u[base - 1],
      name: cleanName(new TextDecoder().decode(u.slice(base))),
    };
  } catch {
    return null;
  }
}
