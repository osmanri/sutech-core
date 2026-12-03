import test from 'node:test';
import assert from 'node:assert/strict';
import { setFetch } from 'sdk';
import { calculateField, checkMoisture, report, waterField } from '../tgcloud/lib/fields.js';

const payload = { balance_version: 2, crop: 'cotton', day_of_growth: 60, soil_type: 'loam',
  moisture_condition: 'normal', irrigation_type: 'drip', area: 1, area_unit: 'hectare',
  latitude: 44.85, longitude: 65.5, field_type: 'open' };
setFetch(async () => ({ ok: true, json: async () => ({
  timezone: 'Asia/Qyzylorda', utc_offset_seconds: 18000,
  daily_units: { et0_fao_evapotranspiration: 'mm', precipitation_sum: 'mm' },
  daily: { time: [new Date(Date.now() + 18000000).toISOString().slice(0, 10)],
    et0_fao_evapotranspiration: [3], precipitation_sum: [0] },
}) }));

test('unknown soil and moisture show an initial range instead of a single instruction', async () => {
  const row = await calculateField(76501, { ...payload, soil_estimated: true, moisture_estimated: true, growth_day_source: 'stage' });
  const advice = report(row, 'ru');
  assert.match(advice, /Диапазон по состоянию почвы/);
  assert.match(advice, /Проверьте землю под поверхностью/);
  assert.match(advice, /Возраст приблизительный/);
  assert.doesNotMatch(advice, /Подать воды:/);
  const checked = await checkMoisture(76501, row.id, 'wet');
  assert.doesNotMatch(report(checked, 'ru'), /Диапазон по состоянию почвы/);
  assert.match(report(checked, 'ru'), /Сегодня можно не поливать/);
});

test('an unknown soil and an explicit standard calendar keep the saved field and watering record', async () => {
  const first = await calculateField(76502, { ...payload, soil_type: 'clay', moisture_condition: 'dry' });
  const watered = await waterField(76502, first.id, 20, first.deficit, first.revision);
  const next = await calculateField(76502, { ...payload, soil_estimated: true, stage_days: [30, 50, 60, 55] });
  assert.equal(next.id, first.id);
  assert.equal(next.submit, 'existing');
  assert.equal(next.deficit, watered.deficit);
  assert.equal(next.payload.soil_type, 'clay');
});

test('a farmer can record real watering even when the previous recommendation was zero', async () => {
  const row = await calculateField(76503, { ...payload, moisture_condition: 'recent' });
  const wet = await checkMoisture(76503, row.id, 'wet');
  assert.equal(wet.deficit, 0);
  const saved = await waterField(76503, row.id, 20, wet.deficit, wet.revision);
  assert.equal(saved.events.at(-1).applied_m3, 20);
});
