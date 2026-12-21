import { Walker } from '../walk.js'
import { apron } from '../depot.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, sanitize } from '../progression.js'
import * as world from '../continent.js'
import * as rail from '../sim.js'

test('41 free destinations, no arrival or paid miles even after save and dispatch', () => {
  let s = fresh()
  for (const place of world.places) {
    s.contract = { car: 2, to: place.mile }
    s.speed = 45
    s.dwell = 4
    rail.jump(s, place.mile)
    s = sanitize(JSON.parse(JSON.stringify(s)))
    assert.ok(rail.canWalk(s))
    assert.equal(rail.offline(s, 3600), null)
    assert.equal(s.miles, place.mile)
    assert.equal(s.skipped, true)
    assert.equal(s.cash, 400)
    assert.equal(s.contract, null)
    assert.equal(s.paidMiles, 0)
    assert.equal(s.heritage, 0)
    assert.notEqual(s.miles, world.nextStop(s))
  }
  assert.equal(s.visited.length, 41)
  assert.equal(s.cards.length, 0)
  assert.equal(
    new Set(world.places.filter((p) => p.scenic).map((p) => world.route({ ...s, miles: p.mile }).region))
      .size,
    7,
  )
  s.notch = 3
  rail.offline(s, 4 * 3600)
  assert.equal(s.heritage, 0)
  assert.ok(s.paidMiles > 0)
})
test('walk requires a real stop; a requested overlook holds the train', () => {
  const s = { ...fresh(), miles: 74.995, speed: 35, planned: 75 }
  assert.ok(!rail.canWalk(s))
  rail.advance(s, 1, world.route(s))
  assert.ok(rail.canWalk(s))
  assert.equal(s.notch, 0)
  assert.equal(s.planned, null)
  assert.deepEqual(s.visited, [0, 1])
  s.miles = 75.01
  assert.ok(!rail.canWalk(s))
})
test('six puffs start a sunset, but only the final frame pays Calm and stamps a vista', () => {
  const s = fresh()
  rail.jump(s, 75)
  const sim = new rail.Simulation(s, { inhale() {}, breath() {} }, () => {})
  const tick = (n) => {
    for (let i = 0; i < n; i++) sim.update(1 / 60, world.route(s), false, i / 60)
  }
  for (let j = 0; j < 6; j++) {
    sim.inhale()
    sim.breathe()
    tick(60)
  }
  assert.equal(s.cards.length, 0)
  assert.equal(s.calm, 0)
  tick(330)
  assert.equal(s.cards.length, 1)
  assert.deepEqual(s.completed, [1])
  assert.equal(s.calm, 30)
  s.notch = 1
  const regular = { ...s, calm: 0 }
  for (const t of [regular, s]) rail.advance(t, 1, world.route(t))
  assert.ok(Math.abs(s.cash - 400 - (regular.cash - 400) * 1.2) < 1e-7)
})
test('a span is carved locally, with a smooth approach and track intact at either end', () => {
  const w = world.route({ ...fresh(), miles: 1505 })
  const rel = (x) => world.terrainH(w.pos + x, w.z(x), w) - w.y(x)
  assert.ok(rel(0) < -7)
  for (const d of [-1, 1]) {
    assert.ok(rel(d * 90) > -1)
    for (let i = 1; i <= 90; i++) assert.ok(Math.abs(rel(d * i) - rel(d * (i - 1))) < 1.2)
  }
})
test('diagonal walking, release, a full turn and a guided seat stay on the apron', () => {
  const foot = new Walker()
  const tick = (n) => {
    for (let i = 0; i < n; i++) foot.tick(1 / 60, false, { montage: null })
  }
  foot.keys.add('w')
  foot.keys.add('d')
  tick(600)
  assert.equal(foot.x, apron.right)
  assert.equal(foot.z, apron.near)
  foot.keys.clear()
  tick(120)
  assert.ok(Math.hypot(foot.vx, foot.vz) < 1e-5)
  const before = foot.look
  foot.turn(Math.PI * 2, 0)
  assert.equal(foot.look, before - Math.PI * 2)
  foot.guideTo(false)
  tick(320)
  assert.ok(foot.near)
  foot.guideTo(true)
  tick(60)
  assert.ok(foot.seated)
})
test('a skipped partial coast crossing never pays Heritage, a complete return trip does', () => {
  const s = fresh()
  rail.jump(s, 2925)
  s.miles = 2999.999
  s.notch = 2
  s.speed = 35
  rail.advance(s, 1, world.route(s))
  assert.equal(s.heritage, 0)
  assert.equal(s.skipped, false)
  const receipt = rail.offline(s, 24 * 3600)
  assert.ok(receipt.miles > 0)
  assert.equal(s.heritage, 0)
  s.miles = 0.001
  rail.advance(s, 1, world.route(s))
  assert.equal(s.heritage, 1)
})
