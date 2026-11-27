import test from 'node:test'
import assert from 'node:assert/strict'
import { getHeroImagePosition, getHeroImagePositionValues } from './config.js'

test('hero image position defaults to centered horizontally and 36% vertically', () => {
  assert.deepEqual(getHeroImagePositionValues(), { x: 50, y: 36 })
  assert.equal(getHeroImagePosition({}), '50% 36%')
})

test('hero image position preserves zero and clamps out-of-range coordinates', () => {
  assert.deepEqual(getHeroImagePositionValues({ hero_image_pos_x: 0, hero_image_pos_y: 100 }), { x: 0, y: 100 })
  assert.deepEqual(getHeroImagePositionValues({ hero_image_pos_x: -15, hero_image_pos_y: 140 }), { x: 0, y: 100 })
  assert.equal(getHeroImagePosition({ hero_image_pos_x: '25', hero_image_pos_y: '68' }), '25% 68%')
  assert.equal(getHeroImagePosition({ hero_image_pos_x: 'abc', hero_image_pos_y: null }), '50% 36%')
})
