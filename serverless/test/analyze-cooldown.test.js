// The analyze endpoint can trigger a weather request, so one account may not call it in a tight loop.
import test from 'node:test';
import assert from 'node:assert/strict';
import analyze from '../tgcloud/endpoints/analyze.js';

const ctx=id=>({initData:{user:{id},auth_date:Math.floor(Date.now()/1000)}});

test('a second analysis from the same account within the cooldown is refused before any work',async()=>{
  const id=9100501;
  // First call: an invalid payload still passes the cooldown gate (the bot answers it with a message).
  await analyze({payload:{}},ctx(id));
  await assert.rejects(()=>analyze({payload:{}},ctx(id)),e=>e.parameters?.code==='busy');
});

test('another account is not affected by the cooldown',async()=>{
  await analyze({payload:{}},ctx(9100502));
  await analyze({payload:{}},ctx(9100503));
});
