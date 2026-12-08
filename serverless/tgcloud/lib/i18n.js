import {STRINGS,AI_STRINGS} from './copy.js';
export const language=v=>['ru','kz','en'].includes(v)?v:v==='kk'?'kz':'ru';
export const tr=(lang,ru,kz,en)=>({ru,kz,en}[language(lang)]);
export function t(lang,key,params={}) {
  const text=STRINGS[language(lang)]?.[key]??STRINGS.ru[key]??key;
  return typeof text==='string'?text.replace(/\{(\w+)\}/g,(m,k)=>Object.hasOwn(params,k)?String(params[k]):m):text;
}
export const a=(lang,key)=>AI_STRINGS[language(lang)]?.[key]??AI_STRINGS.ru[key]??key;
export const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function fmt(n,d=2){return Number(n).toLocaleString('en-US',{maximumFractionDigits:d,useGrouping:false});}
// "7 декабря" / "7 желтоқсан" / "7 December" instead of an ISO date on farmer-facing cards.
const MONTHS={ru:['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'],
  kz:['қаңтар','ақпан','наурыз','сәуір','мамыр','маусым','шілде','тамыз','қыркүйек','қазан','қараша','желтоқсан'],
  en:['January','February','March','April','May','June','July','August','September','October','November','December']};
export function humanDate(iso,lang){
  const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso??''));if(!m)return String(iso??'');
  return `${Number(m[3])} ${(MONTHS[lang]??MONTHS.ru)[Number(m[2])-1]}`;
}
// Field size for lists and prompts: hectares in the farmer's language with a decimal comma for RU/KZ, small plots in m².
export function areaLabel(ha,lang){
  const dec=v=>lang==='en'?v:v.replace('.',',');
  return ha<0.1?`${dec(fmt(ha*10000,0))} ${tr(lang,'м²','м²','m²')}`:`${dec(fmt(ha,2))} ${tr(lang,'га','га','ha')}`;
}
export const volume=(n,lang)=>n>0&&n<1?`${fmt(n*1000,1)} ${tr(lang,'л','л','L')}`:`${fmt(n)} ${tr(lang,'м³','м³','m³')}`;
