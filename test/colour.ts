type Three = readonly [number, number, number];
const times = (m: readonly Three[], v: Three) => m.map((row) => row[0] * v[0] + row[1] * v[1] + row[2] * v[2]) as unknown as Three;
const linear = (hex: string) => [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }) as unknown as Three;

const light = (hex: string) => { const [r, g, b] = linear(hex); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a: string, b: string) => { const [dark, bright] = [light(a), light(b)].sort((x, y) => x - y); return (bright + 0.05) / (dark + 0.05); };

/** Usual sight, then red, green and blue blindness at full strength (Machado and others, 2009). */
const sights: readonly (readonly Three[])[] = [
  [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
];

/** The smallest OKLab distance between any two colours, over all four kinds of sight. */
export function closest(colours: readonly string[]): number {
  let least = Infinity;
  for (const sight of sights) {
    const seen = colours.map((hex) => {
      const lms = times([[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]], times(sight, linear(hex)).map((v) => Math.min(1, Math.max(0, v))) as unknown as Three);
      return times([[0.2104542553, 0.793617785, -0.0040720468], [1.9779984951, -2.428592205, 0.4505937099], [0.0259040371, 0.7827717662, -0.808675766]], lms.map(Math.cbrt) as unknown as Three);
    });
    seen.forEach((a, i) => seen.slice(i + 1).forEach((b) => { least = Math.min(least, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])); }));
  }
  return least;
}
