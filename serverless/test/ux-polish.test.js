// Farmer-facing polish: inputs people actually type, and screens that must not dead-end.
import test from 'node:test';
import assert from 'node:assert/strict';
import {accept} from '../tgcloud/lib/planner.js';

test('coordinates copied from Google or Yandex Maps are accepted',()=>{
  for(const raw of ['47.12345, 51.88765','47.12345,51.88765','47.12345 51.88765','47.12345; 51.88765']){
    const v=accept('location',raw,{});
    assert.equal(v.latitude,47.12345,raw);assert.equal(v.longitude,51.88765,raw);
  }
});

test('a decimal comma inside one coordinate still works',()=>{
  const v=accept('location','47,5 51,25',{});
  assert.equal(v.latitude,47.5);assert.equal(v.longitude,51.25);
});

import {setFetch,liveMessages,db} from 'sdk';
import {user,saveUser,put} from '../tgcloud/lib/store.js';
import {calculateField,ownedField} from '../tgcloud/lib/fields.js';
import {callback} from '../tgcloud/lib/bot.js';

const day=()=>new Date(Date.now()+18000000).toISOString().slice(0,10);
const weather=(et0=6)=>({timezone:'Asia/Atyrau',utc_offset_seconds:18000,daily_units:{et0_fao_evapotranspiration:'mm',precipitation_sum:'mm'},daily:{time:[day()],et0_fao_evapotranspiration:[et0],precipitation_sum:[0]}});
const visible=id=>[...liveMessages.values()].filter(m=>m.chat_id===id);
const field={balance_version:2,crop:'cotton',soil_type:'loam',irrigation_type:'drip',area:1,area_unit:'hectare',day_of_growth:70,moisture_condition:'normal',latitude:47.31,longitude:51.71,field_type:'open'};

test('a field whose season ended explains it and offers a new calculation or deletion, not a retry',async()=>{
  setFetch(async()=>({ok:true,json:async()=>weather()}));
  const id=9601,u=await user(id);u.lang='en';u.languageChosen=true;await saveUser(id,u);
  const row=await calculateField(id,field);
  await put(`field:${row.id}`,id,'field',{...(await ownedField(id,row.id)),planting:'2020-01-01'});   // planted long ago
  setFetch(async()=>({ok:true,json:async()=>weather(7)}));await put(`weather:v2:${field.latitude.toFixed(4)}:${field.longitude.toFixed(4)}`,0,'weather',{day:'2000-01-01'});  // new forecast
  const send=data=>callback({id:'q'+Math.random(),from:{id},message:{message_id:(visible(id).at(-1)?.message_id??1),chat:{id,type:'private'}},data},{});
  await send('fields');
  const res=await callback({id:'q1',from:{id},message:{message_id:(visible(id).at(-1)?.message_id??1),chat:{id,type:'private'}},data:`field:${row.id}`},{});void res;
  const last=visible(id).at(-1);
  assert.match(last.text,/season of this crop on this field is over/);
  assert.match(JSON.stringify(last.reply_markup??last),new RegExp(`delete:${row.id}`));
});

import {areaLabel} from '../tgcloud/lib/i18n.js';
import {message} from '../tgcloud/lib/bot.js';

test('field size reads naturally in each language',()=>{
  assert.equal(areaLabel(1.5,'ru'),'1,5 га');assert.equal(areaLabel(1.5,'en'),'1.5 ha');
  assert.equal(areaLabel(0.06,'ru'),'600 м²');assert.equal(areaLabel(0.06,'kz'),'600 м²');
});

test('a recorded watering is confirmed with its volume, "куб" is understood',async()=>{
  setFetch(async()=>({ok:true,json:async()=>weather()}));
  const id=9603,u=await user(id);u.lang='ru';u.languageChosen=true;await saveUser(id,u);
  const row=await calculateField(id,{...field,latitude:47.41});
  const send=data=>callback({id:'q'+Math.random(),from:{id},message:{message_id:(visible(id).at(-1)?.message_id??1),chat:{id,type:'private'}},data},{});
  await send('fields');await send(`water:${row.id}`);
  await message({message_id:9100,date:Math.floor(Date.now()/1000),chat:{id,type:'private'},from:{id},text:'200 л'});
  assert.match(visible(id).at(-1).text,/Записан полив: 200 л/);
  await send(`water:${row.id}`);
  await message({message_id:9101,date:Math.floor(Date.now()/1000),chat:{id,type:'private'},from:{id},text:'3 куба'});
  assert.match(visible(id).at(-1).text,/Записан полив: 3 м³/);
});

import {humanDate} from '../tgcloud/lib/i18n.js';
test('cards show a plain date, not an ISO date and a time-zone id',()=>{
  assert.equal(humanDate('2026-12-07','ru'),'7 декабря');assert.equal(humanDate('2026-12-07','kz'),'7 желтоқсан');assert.equal(humanDate('2026-05-01','en'),'1 May');
});

test('the field card keeps daily actions; delete, export and expert mode sit in field settings',async()=>{
  setFetch(async()=>({ok:true,json:async()=>weather()}));
  const id=9604,u=await user(id);u.lang='en';u.languageChosen=true;await saveUser(id,u);
  const row=await calculateField(id,{...field,latitude:47.51});
  const send=data=>callback({id:'q'+Math.random(),from:{id},message:{message_id:(visible(id).at(-1)?.message_id??1),chat:{id,type:'private'}},data},{});
  await send('fields');await send(`field:${row.id}`);
  const card=JSON.stringify(visible(id).at(-1).reply_markup??visible(id).at(-1));
  assert.match(card,new RegExp(`fieldsettings:${row.id}`));assert.doesNotMatch(card,new RegExp(`delete:${row.id}`));
  await send(`fieldsettings:${row.id}`);
  const settings=visible(id).at(-1);
  assert.match(settings.text,/Settings of the field/);
  assert.match(JSON.stringify(settings.reply_markup??settings),new RegExp(`delete:${row.id}`));
});

import {plantingDays} from '../tgcloud/lib/planner.js';
test('planting date errors say what is wrong',()=>{
  const now=Date.UTC(2026,6,1);
  assert.throws(()=>plantingDays('2026-08-01',now),/date_future/);
  assert.throws(()=>accept('day_of_growth','2020-05-01',{crop:'cotton'},now),/date_too_old/);
  assert.equal(accept('day_of_growth','2026-05-01',{crop:'cotton'},now).day_of_growth,61);
});

test('first /start explains the bot in one line per language and has no pointless Back',async()=>{
  const id=9605;
  await message({message_id:9200,date:Math.floor(Date.now()/1000),chat:{id,type:'private'},from:{id,language_code:'ru'},text:'/start'});
  const m=visible(id).at(-1);
  assert.match(m.text,/Расчёт полива для вашего поля/);assert.match(m.text,/Choose a language/);
  assert.doesNotMatch(JSON.stringify(m.reply_markup??m),/"home"/);
});

import {reserveAI,releaseAI} from '../tgcloud/lib/store.js';
test('an AI request the provider failed to answer is given back to the daily limit',async()=>{
  for(let i=0;i<19;i++)await db.run('INSERT INTO ai_usage_v2 VALUES(:id,:owner,:time)',{':id':`ux-quota-${i}`,':owner':9606,':time':Date.now()-10000-i});
  const ticket=await reserveAI(9606);assert.ok(ticket);   // the 20th and last request of the day
  await releaseAI(ticket);
  await new Promise(r=>setTimeout(r,3100));   // past the 3 s cooldown
  assert.ok(await reserveAI(9606),'the released slot can be used again');
  await new Promise(r=>setTimeout(r,3100));await assert.rejects(()=>reserveAI(9606),/daily_limit/);
});

import {stripMetadata} from '../tgcloud/lib/ai.js';
test('photo metadata (EXIF with GPS) is removed before the AI sees the image',()=>{
  const exif=[0xFF,0xE1,0x00,0x08,0x45,0x78,0x69,0x66,0x00,0x00];   // APP1 "Exif" segment
  const app0=[0xFF,0xE0,0x00,0x04,0x4A,0x46];
  const scan=[0xFF,0xDA,0x00,0x02,0x11,0x22,0xFF,0xD9];
  const jpeg=new Uint8Array([0xFF,0xD8,...app0,...exif,...scan]);
  const clean=stripMetadata(jpeg);
  assert.deepEqual([...clean],[0xFF,0xD8,...app0,...scan]);
  const broken=new Uint8Array([0xFF,0xD8,0xFF,0xE1,0xFF,0xFF]);
  assert.equal(stripMetadata(broken),broken,'unparseable input is returned unchanged');
});
