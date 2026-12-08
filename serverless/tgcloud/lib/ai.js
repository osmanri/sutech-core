import {fetch,api} from 'sdk';
import {get,putGuarded,list,lock,unlock,setting,reserveAI,releaseAI,user,saveUser,ownerState,nonce} from './store.js';
import {inScope} from './scope.js';
import {PROMPTS} from './knowledge.js';
import {screen,aiKeys} from './ui.js';
import {a,tr,esc} from './i18n.js';
import {quickReply,CONVERSATION_STYLE} from './conversation.js';
import {diagnosisConfig,recognize,diagnosisPrompt,diagnosisNotice,recordComparison,cropPrompt,safePhotoReply} from './diagnosis.js';
function base64(bytes){
 const chars='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';let out='';
 for(let i=0;i<bytes.length;i+=3){const n=(bytes[i]<<16)|((bytes[i+1]??0)<<8)|(bytes[i+2]??0);out+=chars[(n>>>18)&63]+chars[(n>>>12)&63]+(i+1<bytes.length?chars[(n>>>6)&63]:'=')+(i+2<bytes.length?chars[n&63]:'=');}
 return out;
}
export function imageMime(bytes){
 if(!bytes.length||bytes.length>4194304)throw new Error(bytes.length?'large_image':'bad_image');
 if(bytes[0]===255&&bytes[1]===216&&bytes[2]===255)return 'image/jpeg';
 if([137,80,78,71,13,10,26,10].every((x,i)=>bytes[i]===x))return 'image/png';
 throw new Error('bad_image');
}
// Photos sent as files keep EXIF (often with GPS). The AI needs only the pixels: drop JPEG APP1 (EXIF/XMP) and APP13 (IPTC)
// segments and PNG text/EXIF chunks. Anything that does not parse cleanly is returned unchanged.
export function stripMetadata(bytes){
 try{
  const b=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);
  if(b[0]===255&&b[1]===216){
   const out=[b.subarray(0,2)];let i=2;
   while(i+4<=b.length&&b[i]===255){
    const marker=b[i+1];
    if(marker===0xDA){out.push(b.subarray(i));i=b.length;break;}    // start of scan: the rest is image data
    const len=(b[i+2]<<8)|b[i+3];if(len<2||i+2+len>b.length)return bytes;
    if(marker!==0xE1&&marker!==0xED)out.push(b.subarray(i,i+2+len));
    i+=2+len;
   }
   if(i!==b.length)return bytes;
   const total=out.reduce((n,x)=>n+x.length,0),r=new Uint8Array(total);let o=0;for(const x of out){r.set(x,o);o+=x.length;}return r;
  }
  if(b[0]===137&&b[1]===80){
   const out=[b.subarray(0,8)];let i=8;
   while(i+12<=b.length){
    const len=((b[i]<<24)>>>0)+(b[i+1]<<16)+(b[i+2]<<8)+b[i+3],type=String.fromCharCode(b[i+4],b[i+5],b[i+6],b[i+7]);
    if(i+12+len>b.length)return bytes;
    if(!['eXIf','tEXt','iTXt','zTXt'].includes(type))out.push(b.subarray(i,i+12+len));
    i+=12+len;if(type==='IEND')break;
   }
   const total=out.reduce((n,x)=>n+x.length,0),r=new Uint8Array(total);let o=0;for(const x of out){r.set(x,o);o+=x.length;}return r;
  }
 }catch{/* fall through */}
 return bytes;
}
export async function providerReply({key,model,text,lang,history=[],image=null,deep=false,evidence=''}) {
 if(!/^[A-Za-z0-9._-]+$/.test(model??''))throw new Error('configuration');
 const parts=[{text}];
 if(image)parts.unshift({inlineData:{mimeType:imageMime(image),data:base64(image)}});
 const gen=model.startsWith('gemini-3')?{maxOutputTokens:4096,thinkingConfig:{thinkingLevel:deep?'MEDIUM':'LOW'}}:{temperature:.25,maxOutputTokens:1200};
 // Acceptance deadline only: SDK fetch cannot be interrupted on the live host.
 const deadline=Date.now()+25000;
 const response=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,{
  method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},
  body:JSON.stringify({systemInstruction:{parts:[{text:(PROMPTS[lang]??PROMPTS.ru)+CONVERSATION_STYLE+evidence}]},contents:[...history,{role:'user',parts}],generationConfig:gen})});
 if(Date.now()>=deadline)throw new Error('unavailable');
 if(!response.ok){const error=new Error(response.status===429?'quota':[400,401,403,404].includes(response.status)?'configuration':'unavailable');error.httpStatus=response.status;throw error;}
 const data=await response.json();if(Date.now()>=deadline)throw new Error('unavailable');
 const candidate=data.candidates?.[0];
 if(!candidate||!['STOP','MAX_TOKENS',undefined].includes(candidate.finishReason))throw new Error('no_answer');
 const answer=(candidate.content?.parts??[]).filter(p=>typeof p.text==='string'&&!p.thought).map(p=>p.text).join('\n').trim().slice(0,3500);
 if(!answer)throw new Error('no_answer');
 const responseParts=candidate.content.parts.filter(p=>typeof p.text==='string'||p.thoughtSignature).map(p=>Object.fromEntries(Object.entries(p).filter(([k])=>['text','thought','thoughtSignature'].includes(k))));
 return {answer,responseParts};
}
export async function generate(id,text,lang,image=null,deep=false,expectedEpoch=null) {
 if(text.length>2000)throw new Error('long_text');
 const {epoch}=await ownerState(id,expectedEpoch);
 const guard=`ai:${id}`,token=await lock(guard,75);if(!token)throw new Error('busy');
 const deadline=Date.now()+60000;
 try {
  const u=await user(id,null,epoch),generation=u.generation;
  const local=image?null:quickReply(text,lang);
  if(local){await screen(id,local,aiKeys(lang),generation,true);return {ok:true,local:true,characters:local.length};}
  const session=await get(`ai-context:${id}`,id);
  let history=session&&Date.now()-session._updated<1800000?session.history??[]:[];
  if(image)history=[];
  if(!inScope(text,history,!!image))throw new Error('off_topic');
  const key=await setting('gemini_key');if(!key)throw new Error('not_configured');
  let model=await setting(deep?'gemini_deep_model':'gemini_model');
  if(session?.model!==model)history=[];
  if(image){imageMime(image);image=stripMetadata(image);}
  const ticket=await reserveAI(id);
  // A greeting must not consume the user's selected next-question deep mode.
  if(u.aiDeep){u.aiDeep=false;await saveUser(id,u);}
  await screen(id,esc(a(lang,image?'working':'thinking')),aiKeys(lang),generation);
  await api.sendChatAction({chat_id:id,action:'typing'});
  const outcome=image?await recognize(image,u.photoCrop,await diagnosisConfig(id)):null;
  if((await user(id)).generation!==generation)return {cancelled:true};
  if(Date.now()>=deadline)throw new Error('unavailable');
  const evidence=(image?cropPrompt(u.photoCrop):'')+diagnosisPrompt(outcome);
  let reply;
  try{reply=await providerReply({key,model,text,lang,history,image,deep,evidence});}
  catch(e){
   // One explicit transient failure can be retried. Unknown network failures,
   // expired responses, auth and quota errors must not start another request.
   // No answer reached the farmer, so the reservation is given back to the daily limit.
   if(![500,502,503,504,...(deep?[400,404]:[])].includes(e.httpStatus)){await releaseAI(ticket).catch(()=>{});throw e;}
   if((await user(id)).generation!==generation)return {cancelled:true};
   if(Date.now()>=deadline)throw new Error('unavailable');
   if(deep){model=await setting('gemini_model');history=image?[]:session?.model===model?session.history:[];reply=await providerReply({key,model,text,lang,history,image,deep:false,evidence});reply.answer=a(lang,'deep_fallback')+'\n\n'+reply.answer;}
   else reply=await providerReply({key,model,text,lang,history,image,deep,evidence});
  }
  if(image)reply=safePhotoReply(reply,lang);
  const notice=diagnosisNotice(outcome,lang);
  const {responseParts}=reply,answer=(notice?notice+'\n\n':'')+reply.answer;
  const latest=await user(id);
  // A late AI response must not replace a screen the farmer has navigated to.
  if(latest.generation!==generation||latest.mode!=='ai')return {cancelled:true};
  if(Date.now()>=deadline)throw new Error('unavailable');
  history=[...history,{role:'user',parts:[{text:(image?'[new plant photo] ':'')+text}]},{role:'model',parts:responseParts}].slice(-8);
  const fence={lease:[guard,token],generation,mode:'ai',epoch};
  await putGuarded(`ai-context:${id}`,id,'ai-context',{history,model},fence);
  const answerId=`ai-answer:${nonce()}`;
  await putGuarded(answerId,id,'ai-answer',{question:text,answer,model,has_image:!!image,created:Date.now()},fence);
  try{await recordComparison(id,outcome,answerId,epoch);}catch{/* Optional shadow telemetry must not discard an answer. */}
  await screen(id,answer,aiKeys(lang),generation,true);return {ok:true,characters:answer.length};
 } catch(e){if(e.message==='stale')return {cancelled:true};throw e;}
 finally {await unlock(guard,token);}
}
export async function aiHistory(id,lang,page=0) {
 const items=await list(id,'ai-answer',5,page*5);
 return items.map((x,i)=>({id:x._id,text:`<b>${i+1+page*5}. ${esc(x.question.slice(0,80))}</b>\n${esc(x.answer)}`}));
}
