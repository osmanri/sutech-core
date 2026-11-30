import {lock,saveUser,unlock,user} from './store.js';
import {fmt,tr} from './i18n.js';
import {back,button,keyboard,navigate,screen} from './ui.js';

const COPY={
 title:['🪴 Горшок','🪴 Құмыра','🪴 Pot'],
 intro:['Сначала настрой один горшок. Понадобятся два показания Arduino и объём одного полива, который ты уже измерил шприцем. Бот сохранит настройки для этого чата.',
  'Алдымен бір құмыраны бапта. Arduino-ның екі көрсеткіші және шприцпен өлшеген бір суару көлемі керек. Бот баптауларды осы чат үшін сақтайды.',
  'Set up one pot with two Arduino readings and the volume of one watering measured with a syringe. The bot saves the settings for this chat.'],
 setup:['Настроить горшок','Құмыраны баптау','Set up the pot'],
 edit:['Изменить настройки','Баптауларды өзгерту','Change setup'],
 check:['Новый замер','Жаңа өлшем','New reading'],
 wet:['Влажный грунт. После того как вода впитается, сними показание в этом горшке и отправь его сюда.',
  'Ылғал топырақ. Су сіңген соң осы құмырадағы көрсеткішті өлшеп, осында жібер.',
  'Moist soil. After the water soaks in, take a reading in this pot and send it here.'],
 dry:['Пора поливать. Когда грунт подсохнет до обычного времени полива, сними второе показание на той же глубине и отправь его сюда.',
  'Суару уақыты. Топырақ әдеттегі суару уақытына дейін құрғағанда, сол тереңдікте екінші өлшемді алып, осында жібер.',
  'Ready for watering. When the soil reaches its usual watering point, take the second reading at the same depth and send it here.'],
 dose:['Доза за один полив. Напиши, сколько миллилитров ты обычно добавляешь шприцем, чтобы увлажнить грунт этого горшка. Например, 35 мл.',
  'Бір рет суару мөлшері. Осы құмыраның топырағын ылғалдандыру үшін шприцпен қанша су құятыныңды миллилитрмен жаз. Мысалы, 35 мл.',
  'One watering dose. Enter the amount of water you measured with a syringe to moisten this pot. For example, 35 mL.'],
 input:['Отправь свежий замер Arduino до полива. Можно скопировать строку из монитора порта или отправить только число.',
  'Суармас бұрын Arduino-ның жаңа өлшемін жібер. Порт мониторындағы жолды көшіруге немесе тек санды жіберуге болады.',
  'Send a fresh Arduino reading before watering. Paste the line from the serial monitor or enter just the number.'],
 example:['Например, <code>Soil:401</code> или <code>401</code>.','Мысалы, <code>Soil:401</code> немесе <code>401</code>.','For example, <code>Soil:401</code> or <code>401</code>.'],
 invalidReading:['Введи целое число от 0 до 1023.','0-ден 1023-ке дейінгі бүтін санды енгіз.','Enter a whole number from 0 to 1023.'],
 equal:['Два показания совпали. Сними второй замер, когда грунт подсохнет до обычного момента полива.',
  'Екі көрсеткіш бірдей. Топырақ әдеттегі суару уақытына дейін құрғағанда екінші өлшемді ал.',
  'The readings match. Take the second reading when the soil reaches its usual watering point.'],
 invalidDose:['Напиши объём от 1 до 1000 мл.','1-ден 1000 мл-ге дейінгі көлемді жаз.','Enter a volume from 1 to 1000 mL.'],
 saved:['Настройка сохранена.','Баптаулар сақталды.','Setup saved.'],
 water:['💧 Пора полить','💧 Суару уақыты','💧 Time to water'],
 wait:['🌱 Пока не поливай','🌱 Әзірге суарма','🌱 Wait before watering'],
 manual:['Отмерь этот объём шприцем и запиши фактический полив в журнал.',
  'Осы көлемді шприцпен өлшеп, нақты суаруды журналға жаз.',
  'Measure this amount with the syringe and enter the actual watering in your log.']
};
const words=(lang,key)=>tr(lang,...COPY[key]);
const SETUP=['wet','dry','dose'];

function parseReading(text) {
 const match=/^(?:soil:\s*)?(\d{1,4})$/i.exec(text);
 return match&&Number(match[1])<=1023?Number(match[1]):null;
}

function parseDose(text) {
 const match=/^(\d{1,4}(?:[.,]\d{1,2})?)\s*(?:мл|ml)?$/iu.exec(text);
 const ml=match?Number(match[1].replace(',','.')):NaN;
 return ml>=1&&ml<=1000?ml:null;
}

function showPot(id,u,notice='',reading=null) {
 const {lang,generation,pot,draft}=u;
 const w=key=>words(lang,key),title=`<b>${w('title')}</b>`;
 const settings=button(w(pot?'edit':'setup'),'pot:setup',pot?undefined:'success');
 if(draft){
  const {step}=draft,prompt=w(SETUP[step]);
  return screen(id,`${title} · ${step+1}/3\n\n${notice?notice+'\n\n':''}${prompt}${step<2?'\n'+w('example'):''}`,
   keyboard([[button(tr(lang,'Отмена','Бас тарту','Cancel'),'pot')],back(lang)]),generation);
 }
 if(!pot)return screen(id,`${title}\n\n${w('intro')}`,keyboard([[settings],back(lang)]),generation);
 const ml=tr(lang,'мл','мл','mL');
 if(reading===null){
  const settingsLine=tr(lang,`Порог ${pot.dry} · обычная доза ${fmt(pot.ml)} ${ml}`,`Шек ${pot.dry} · әдеттегі мөлшер ${fmt(pot.ml)} ${ml}`,`Threshold ${pot.dry} · usual dose ${fmt(pot.ml)} ${ml}`);
  return screen(id,`${title}\n\n${notice?notice+'\n\n':''}${w('input')}\n${w('example')}\n\n${settingsLine}`,keyboard([[settings],back(lang)]),generation);
 }
 const water=pot.dry>pot.wet?reading>=pot.dry:reading<=pot.dry;
 const detail=tr(lang,`Датчик ${reading} · порог ${pot.dry}`,`Датчик ${reading} · шек ${pot.dry}`,`Sensor ${reading} · threshold ${pot.dry}`);
 return screen(id,`${title}\n\n<b>${w(water?'water':'wait')} · ${fmt(water?pot.ml:0)} ${ml}</b>\n${detail}${water?'\n\n'+w('manual'):''}`,
  keyboard([[button(w('check'),'pot','primary')],[settings],back(lang)]),generation);
}

export async function potAction(id,action,epoch) {
 const u=await navigate(id,'pot',epoch);
 if(action==='pot:setup'){
  u.draft={step:0};
  await saveUser(id,u);
 }
 return showPot(id,u);
}

export async function potInput(id,session,text) {
 const lease=`pot-input:${id}`,token=await lock(lease,20);
 if(!token)return;
 try{
  const u=await user(id,null,session.epoch);
  if(u.generation!==session.generation||u.mode!=='pot'||u.draft?.step!==session.draft?.step)return;
  const error=key=>showPot(id,u,words(u.lang,key));
  if(!u.draft){
   if(!u.pot)return await showPot(id,u);
   const value=parseReading(text);
   return await (value===null?error('invalidReading'):showPot(id,u,'',value));
  }
  const d=u.draft;
  if(d.step===2){
   const ml=parseDose(text);
   if(ml===null)return await error('invalidDose');
   u.pot={wet:d.wet,dry:d.dry,ml};delete u.draft;
   await saveUser(id,u);
   return await showPot(id,u,words(u.lang,'saved'));
  }
  const value=parseReading(text);
  if(value===null)return await error('invalidReading');
  if(d.step===1&&value===d.wet)return await error('equal');
  d[SETUP[d.step]]=value;d.step++;
  await saveUser(id,u);
  return await showPot(id,u);
 }catch(e){
  if(e.message!=='stale')throw e;
 }finally{
  await unlock(lease,token);
 }
}
