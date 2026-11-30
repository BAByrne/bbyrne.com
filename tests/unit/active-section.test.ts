import { activeSection } from '../../lib/active-section';

test.each([
  [[500, 900], false, 0],
  [[100, 900], false, 0],
  [[-400, 120], false, 1],
  [[-400, 141], false, 0],
  [[-900, -400, 600], true, 2],
  [[], false, 0],
  [[], true, 0],
])('activeSection(%j, atBottom %s) is %i', (tops, atBottom, expected) => {
  expect(activeSection(tops, atBottom)).toBe(expected);
});

test('the threshold can be passed', () => {
  expect(activeSection([-400, 50, 200], false, 300)).toBe(2);
});
