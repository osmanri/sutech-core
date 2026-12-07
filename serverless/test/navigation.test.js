import test from 'node:test';
import assert from 'node:assert/strict';
import { liveMessages, setFetch } from 'sdk';
import { callback, message } from '../tgcloud/lib/bot.js';
import { calculateField } from '../tgcloud/lib/fields.js';

function chat(id) {
  const envelope = { chat: { id, type: 'private' }, from: { id, language_code: 'ru' } };
  const screen = () => [...liveMessages.values()].filter(entry => entry.chat_id === id).at(-1);
  const keys = () => screen().reply_markup.inline_keyboard.flat();
  const press = data => callback({ id: data, data, from: envelope.from, message: { ...envelope, message_id: screen().message_id } }, {});
  return {
    screen, keys, press,
    has: data => keys().some(key => key.callback_data === data),
    command: text => message({ ...envelope, text, message_id: 1 }, {}),
  };
}

test('home keeps five common actions and extra menus retain access to the site, history and demo', async () => {
  const bot = chat(82001);
  await bot.command('/menu');
  assert.deepEqual(bot.keys().map(key => key.callback_data), ['plan', 'pot', 'fields', 'ai', 'more']);
  await bot.press('more');
  assert.equal(bot.keys().find(key => key.web_app?.url)?.style, 'success');
  for (const key of ['history', 'languages', 'help', 'about', 'privacy', 'home']) assert.ok(bot.has(key));
  await bot.press('about');
  assert.ok(bot.has('demo'));
  assert.ok(bot.has('pilot'));
  await bot.press('more');
  await bot.press('history');
  assert.match(bot.screen().text, /Расчётов пока нет/);
});

test('AI settings are reachable while the main AI screen offers four actions', async () => {
  const bot = chat(82002);
  await bot.command('/ai');
  assert.deepEqual(bot.keys().map(key => key.callback_data), ['ai:new', 'ai:history', 'ai:tools', 'home']);
  assert.match(bot.screen().text, /Google Gemini/);
  await bot.press('ai:tools');
  for (const key of ['ai:deep', 'ai:crop', 'ai:photo-data', 'ai']) assert.ok(bot.has(key));
  await bot.press('ai:photo-data');
  assert.match(bot.screen().text, /Сбор фото для обучения выключен/);
  await bot.press('ai:tools');
  await bot.press('ai:crop');
  await bot.press('ai:crop:tomato');
  assert.match(bot.screen().text, /Выбор сохранён/);
});

test('field options preserve secondary actions and returning to the report uses stored data', async () => {
  const id = 82003, bot = chat(id);
  const day = new Date(Date.now() + 18_000_000).toISOString().slice(0, 10);
  const weather = {
    timezone: 'Asia/Atyrau', utc_offset_seconds: 18000,
    daily_units: { et0_fao_evapotranspiration: 'mm', precipitation_sum: 'mm' },
    daily: { time: [day], et0_fao_evapotranspiration: [5], precipitation_sum: [0] },
  };
  setFetch(async () => ({ ok: true, json: async () => weather }));
  const row = await calculateField(id, {
    balance_version: 2, crop: 'tomato', soil_type: 'loam', irrigation_type: 'drip', area: .1,
    area_unit: 'hectare', day_of_growth: 30, moisture_condition: 'dry', latitude: 47.12,
    longitude: 51.88, field_type: 'open',
  });
  await bot.command('/fields');
  await bot.press(`field:${row.id}`);
  for (const key of ['water', 'soil', 'explain', 'field-options']) assert.ok(bot.has(`${key}:${row.id}`));
  assert.ok(bot.keys().length <= 6);
  assert.equal(bot.has(`delete:${row.id}`), false);

  setFetch(async () => { throw new Error('No weather while navigating a saved field'); });
  await bot.press(`field-options:${row.id}`);
  for (const key of ['export', 'expert', 'delete', 'field-report']) assert.ok(bot.has(`${key}:${row.id}`));
  for (const vote of ['y', 'n']) assert.ok(bot.has(`vote:${row.id}:${vote}`));
  await bot.press(`field-report:${row.id}`);
  assert.ok(bot.has(`soil:${row.id}`));

  const other = chat(82004);
  await other.command('/menu');
  await other.press(`field-options:${row.id}`);
  assert.equal(other.has(`export:${row.id}`), false);
});
