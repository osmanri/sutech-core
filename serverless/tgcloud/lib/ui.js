import {user,navigateUser} from './store.js';
import {tr,a} from './i18n.js';
import {renderScreen,retireMessage} from './screens.js';
export const APP_URL='https://app8796056339.tgcloud.ai/';
function buttonStyle(data) {
 if(/^(?:delete:|confirmdelete:|ai:delete(?:$|:)|pilot:(?:leave|delete)$)/u.test(data))return 'danger';
 if(/^(?:plan$|retry$|water:|pilot:join$)|^p:[^:]+:[^:]+:calculate$/u.test(data))return 'success';
 if(/^(?:ai(?:$|:)|explain:|export:)/u.test(data))return 'primary';
}
export const button=(text,data,style=buttonStyle(data))=>({text,callback_data:data,...(style?{style}:{})});
export const keyboard=rows=>({inline_keyboard:rows.filter(row=>row.length).map(row=>row.map(item=>item.web_app&&!item.style?{...item,style:'success'}:item))});
export const back=lang=>[button(tr(lang,'‹ Назад','‹ Артқа','‹ Back'),'home')];
export function homeKeys(lang) {return keyboard([
  [button(tr(lang,'Рассчитать полив','Суаруды есептеу','Calculate irrigation'),'plan')],
  [button(tr(lang,'Горшок','Құмыра','Pot'),'pot'),button(tr(lang,'Мои поля','Алқаптарым','My fields'),'fields')],
  [button(a(lang,'button'),'ai'),button(tr(lang,'Ещё','Тағы','More'),'more')]
]);}
export const ignoreDelete=(chat,id)=>retireMessage(chat,id);
export async function screen(id,text,markup,expectedGeneration=null,plain=false) {
  let u=await user(id);if(expectedGeneration!==null && u.generation!==expectedGeneration)return null;
  const params={chat_id:id,text:text.slice(0,4000),...(plain?{}:{parse_mode:'HTML'}),reply_markup:markup??keyboard([back(u.lang)]),link_preview_options:{is_disabled:true}};
  return renderScreen(id,params,expectedGeneration??u.generation);
}
export const navigate=(id,mode='home',expectedEpoch=null)=>navigateUser(id,mode,expectedEpoch);
export const home=(id,lang,generation=null)=>screen(id,tr(lang,'<b>Su-Tech</b>\nПолив, поля и помощь по растениям. Выберите действие.','<b>Su-Tech</b>\nСуару, алқаптар және өсімдіктерге көмек. Әрекетті таңдаңыз.','<b>Su-Tech</b>\nIrrigation, fields and plant advice. Choose an action.'),homeKeys(lang),generation);
export function languages(lang) {return keyboard([[button('Русский','lang:ru',lang==='ru'?'primary':undefined),button('Қазақша','lang:kz',lang==='kz'?'primary':undefined),button('English','lang:en',lang==='en'?'primary':undefined)],back(lang)]);}
export const aiBack=lang=>[button(tr(lang,'‹ К ИИ-агроному','‹ ЖИ-агрономға','‹ AI agronomist'),'ai')];
export function aiKeys(lang){return keyboard([
  [button(a(lang,'new_button'),'ai:new'),button(tr(lang,'История ИИ','ЖИ тарихы','AI history'),'ai:history')],
  [button(tr(lang,'Настройки ИИ','ЖИ баптаулары','AI settings'),'ai:tools')],back(lang)
]);}
export function aiToolsKeys(lang){return keyboard([
  [button(a(lang,'deep_button'),'ai:deep')],
  [button(tr(lang,'Культура на фото','Фотодағы дақыл','Crop in photo'),'ai:crop')],
  [button(tr(lang,'Фото для обучения','Оқытуға арналған фото','Training photos'),'ai:photo-data')],
  [button(tr(lang,'Рассчитать полив в чате','Чатта суару есебі','Calculate in chat'),'plan')],aiBack(lang)
]);}
