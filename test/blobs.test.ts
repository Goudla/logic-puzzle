import { expect, test } from 'vitest';
import { levelBoard } from '../src/content/boards';
import { regionBlobs } from '../src/features/play/blobs';

const area = (path: string) => path.split('Z').filter(Boolean).reduce((sum, loop) => {
  const corners = [...loop.matchAll(/Q([\d.-]+) ([\d.-]+) /g)].map((m) => [Number(m[1]), Number(m[2])]);
  return sum + corners.reduce((a, [x, y], i) => { const [nx, ny] = corners[(i + 1) % corners.length]; return a + (x * ny - nx * y) / 2; }, 0);
}, 0);

test('the shapes cover their own cells and nothing else, on every board of the path', () => {
  for (let n = 1; n <= 400; n++) {
    const b = levelBoard(n, 10);
    regionBlobs(b, 40, 0, 0.01).forEach((path, region) => expect(area(path)).toBeCloseTo(b.regions.filter((r) => r === region).length * 1600, 0));
  }
});

test('a hole and a corner that meets itself are both drawn', () => {
  const ring = [0, 0, 0, 0, 1, 0, 0, 0, 0];
  expect(regionBlobs({ size: 3, regions: ring }, 40, 4, 8)[0].split('Z')).toHaveLength(3);
  expect(area(regionBlobs({ size: 3, regions: ring }, 40, 0, 1)[0])).toBeCloseTo(8 * 1600, 0);
});
