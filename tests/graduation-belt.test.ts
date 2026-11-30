import assert from 'node:assert/strict';
import {test} from 'node:test';
import {graduationBelt} from '../src/modules/student-account/graduation-diploma.ts';

function bjj(grade: string, degrees: number) {
  return graduationBelt({grade, degrees, discipline: 'BJJ Gi', grade_color: null});
}

test('the BJJ diploma has a rank tab even at zero stripes and adds fine stripes from right to left', () => {
  const white = bjj('White', 0);
  const four = bjj('Blue', 4);
  const tab = four.layers[1];
  assert.equal(white.layers.length, 2);
  assert.equal(tab.color, '#20262e');
  assert.ok(tab.x > four.width / 2 && tab.x + tab.width < four.width);
  const stripes = four.layers.slice(2);
  assert.equal(stripes.length, 4);
  assert.deepEqual(bjj('Blue', 1).layers.at(-1), stripes[0]);
  assert.deepEqual(stripes.map(stripe => stripe.x), stripes.map(stripe => stripe.x).sort((a, b) => b - a));
  for (const stripe of stripes) {
    assert.ok(stripe.x > tab.x && stripe.x + stripe.width < tab.x + tab.width);
    assert.ok(stripe.y > 0 && stripe.y + stripe.height < four.height);
    assert.equal(stripe.color, '#ffffff');
  }
});

test('black has a red tab, coral ranks alternate colours and red remains solid', () => {
  const black = bjj('Black', 6);
  assert.equal(black.layers[1].color, '#ad2835');
  assert.equal(black.layers.filter(stripe => stripe.color === '#ffffff').length, 6);
  for (const [grade, degree, accent] of [['Red / Black', 7, '#242c36'], ['Red / White', 8, '#f4f5f7']] as const) {
    const coral = bjj(grade, degree);
    assert.equal(coral.layers[0].color, '#bd4141');
    assert.equal(coral.layers.length, 5);
    assert.ok(coral.layers.slice(1).every(segment => segment.color === accent && segment.height === coral.height));
  }
  for (const degrees of [9, 10]) {
    assert.deepEqual(bjj('Red', degrees).layers, [{x: 0, y: 0, width: 320, height: 34, color: '#bd4141'}]);
  }
  assert.equal(graduationBelt({grade: 'Black', degrees: 3, discipline: 'Judo', grade_color: null}).layers.length, 1);
});
