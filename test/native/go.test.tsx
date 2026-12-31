import { expect, jest, test } from '@jest/globals';
import { router } from 'expo-router';
import { go } from '../../src/lib/go';

test('a double press opens a screen once, and a quick press on the next screen still counts', () => {
  const push = jest.spyOn(router, 'push').mockImplementation(() => {});
  go('/daily');
  go('/daily');
  go('/players');
  expect(push.mock.calls).toEqual([['/daily'], ['/players']]);
});
