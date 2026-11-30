import test from 'node:test';
import assert from 'node:assert/strict';
import {liveMessages} from 'sdk';
import {action,callback,message} from '../tgcloud/lib/bot.js';

function chat(id,language_code='ru') {
  let messageId=2000;
  const sender={id,language_code},privateChat={id,type:'private'};
  const last=()=>[...liveMessages.values()].filter(m=>m.chat_id===id).at(-1);
  const buttons=()=>last().reply_markup.inline_keyboard.flat();
  const say=text=>message({message_id:messageId++,date:Math.floor(Date.now()/1000),chat:privateChat,from:sender,text},{});
  const press=async data=>{
    assert.ok(buttons().some(b=>b.callback_data===data),`Missing button ${data}`);
    await callback({id:`${id}-${messageId++}`,from:sender,message:{message_id:last().message_id,chat:privateChat},data},{});
  };
  return {last,buttons,say,press};
}

test('pot setup uses the measured dose and waits when the soil is still wet',async()=>{
  const id=9701,{last,buttons,say,press}=chat(id);
  await action(id,'home');
  assert.ok(buttons().some(b=>b.text.includes('Горшок')&&b.callback_data==='pot'));
  await press('pot');await press('pot:setup');
  assert.match(last().text,/1\/3/);
  await say('1024');assert.match(last().text,/0 до 1023/);assert.match(last().text,/1\/3/);
  await say('Soil:300');assert.match(last().text,/2\/3/);
  await say('300');assert.match(last().text,/совпали/i);assert.match(last().text,/2\/3/);
  await say('700');assert.match(last().text,/3\/3/);
  await say('0');assert.match(last().text,/от 1 до 1000/);assert.match(last().text,/3\/3/);
  await say('35 мл');assert.match(last().text,/настройка сохранена/i);
  await say('Soil:550');assert.match(last().text,/пока не поливай/i);assert.match(last().text,/0 мл/);
  await press('pot');await say('700');
  assert.match(last().text,/пора полить/i);assert.match(last().text,/35 мл/);
});

test('calibration works in reverse, survives a cancelled change and is private',async()=>{
  const first=chat(9702,'en'),second=chat(9703,'en');
  await first.say('/start pot_en');
  await first.press('pot:setup');await first.say('800');await first.say('500');await first.say('24.5 ml');
  await first.say('501');assert.match(first.last().text,/Wait before watering/);
  await first.press('pot:setup');await first.say('750');await first.say('/menu');
  await first.say('/pot');await first.say('Soil:499');
  assert.match(first.last().text,/Time to water/);assert.match(first.last().text,/24\.5 mL/);
  await second.say('/pot');
  assert.ok(second.buttons().some(b=>b.text==='Set up the pot'&&b.callback_data==='pot:setup'));
  assert.doesNotMatch(second.last().text,/24\.5/);
});

test('the pot screen works in Kazakh and rejects non-sensor input',async()=>{
  const {last,say,press}=chat(9704,'kk');
  await say('/start pot_kz');await press('pot:setup');
  await say('flower');assert.match(last().text,/1023-ке дейінгі/);
  await say('300');await say('700');await say('35');
  await say('500');assert.match(last().text,/Әзірге суарма/);assert.match(last().text,/0 мл/);
});
