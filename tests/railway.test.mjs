import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, equip, sanitize } from '../progression.js'
import { route, seasonOf, nextStop, direction } from '../continent.js'
import { advance, offline, contract, postcard, offset, Simulation } from '../sim.js'
import { dimensions, carCenter } from '../train.js'

test('old saves migrate and garbage does not get to the renderer', () => {
  assert.equal(sanitize(null), null)
  assert.equal(sanitize({ version: 9 }), null)
  const s = sanitize({
    version: 0,
    fares: 120,
    miles: NaN,
    level: 9,
    engine: 4,
    levels: [6, -1, 2],
    owned: [6, 6],
    cars: [8, 6, 6, null, 20],
    cards: [null, {}],
    contract: { to: 3, car: 6 },
  })
  assert.equal(s.cash, 120)
  assert.equal(s.miles, 0)
  assert.equal(s.engine, 0)
  assert.deepEqual(s.levels, [0, 0, 2, 0, 0])
  assert.deepEqual(s.cars, [6])
  assert.equal(s.contract, null)
  assert.deepEqual(s.cards, [])
})
test('a terminal arrival reverses direction without double-counting miles or fares', () => {
  for (const skipped of [true, false]) {
    const s = { ...fresh(), miles: 2999.999, speed: 65, skipped }
    const before = offset(s)
    advance(s, 1, route(s))
    assert.equal(direction(s), -1)
    assert.equal(nextStop(s), 2850)
    assert.equal(seasonOf(s), 1)
    assert.equal(s.heritage, skipped ? 0 : 1)
    assert.ok(Math.abs(offset(s) - before - 0.001) < 1e-8)
    const paid = s.cash
    advance(s, 1, route(s))
    assert.equal(s.cash, paid)
    assert.equal(s.cards.length, 1)
  }
})
test('offline dispatch respects brakes, clock skew, tender capacity and return trips', () => {
  const s = fresh()
  for (const elapsed of [-1, 0, 59, NaN]) assert.equal(offline(s, elapsed), null)
  assert.equal(offline({ ...s, notch: 0 }, 3600), null)
  assert.equal(offline(s, 100000).hours, 4)
  const express = { ...fresh(), engine: 5, engines: [0, 5], notch: 3, levels: [4, 0, 0, 0, 4] }
  const receipt = offline(express, 1e7)
  assert.equal(receipt.hours, 24)
  assert.ok(receipt.miles > 9000 && receipt.miles < 24 * 3 * 150 && receipt.cash > 0)
  assert.equal(express.legs, 3)
  assert.ok(express.miles > 0 && express.miles < 3000)
  assert.equal(express.heritage, 3)
})
test('freight stays coupled until delivery and previously bought cars are free to refit', () => {
  const s = { ...fresh(), miles: 149.999, speed: 32 }
  const job = contract(s)
  equip(s, 'car', job.car)
  s.contract = job
  assert.match(equip(s, 'car', job.car), /Deliver/)
  const paid = s.cash
  advance(s, 1, route(s))
  assert.equal(s.contract, null)
  assert.ok(s.cash >= paid + 300)
  const earned = s.cash
  equip(s, 'car', job.car)
  equip(s, 'car', job.car)
  assert.equal(s.cash, earned)
  assert.equal(s.cars.at(-1), job.car)
  assert.ok(carCenter(s, 2) < carCenter(s, 1))
})
test('buying an engine changes the running gear only when affordable', () => {
  const s = fresh()
  equip(s, 'engine', 5)
  assert.equal(dimensions(s).count, 2)
  s.cash = 3800
  equip(s, 'engine', 5)
  assert.equal(s.cash, 0)
  assert.equal(dimensions(s).count, 8)
  assert.deepEqual(sanitize(JSON.parse(JSON.stringify(s))).engines, [0, 5])
})
test('scenic stops work in both directions, and a stamp book holds the newest 100 cards', () => {
  for (const legs of [0, 1]) {
    const s = { ...fresh(), legs, views: true, miles: legs ? 75.001 : 74.999, speed: 20 }
    advance(s, 1, route(s))
    assert.equal(s.miles, 75)
    assert.equal(s.dwell, 10)
    for (let i = 0; i < 150; i++) postcard(s, String(i))
    assert.equal(s.cards.length, 100)
    assert.equal(s.cards.at(-1).note, '50')
  }
})
test('whistling twice at the same crossing awards only one tip', () => {
  const s = { ...fresh(), miles: 6 }
  const sim = new Simulation(s, { whistle() {}, release() {} }, () => {})
  for (let i = 0; i < 2; i++) {
    sim.whistle(true, route(s))
    sim.whistle(false)
  }
  assert.equal(s.cash, 428)
})
