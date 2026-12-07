import {EndpointError} from 'sdk';
import {caller} from '../lib/auth.js';
import {user,saveUser,lock} from '../lib/store.js';
import {deliverCalculation} from '../lib/bot.js';
export default async function(input,ctx){
 const id=caller(ctx,input),payload=input?.payload;
 if(!payload||typeof payload!=='object'||Array.isArray(payload))throw new EndpointError('Missing field',{code:'INVALID_INPUT'});
 // Cooldown: every analysis can fetch weather from the free provider, so one account must not loop this endpoint. The lease
 // is left to expire on purpose (a 2 s pause per user).
 if(!await lock(`analyze-cooldown:${id}`,2))throw new EndpointError('Too many requests, wait a moment',{code:'busy'});
 const u=await user(id);if(['ru','kz','en'].includes(payload.lang)){u.lang=payload.lang;await saveUser(id,u);}
 return deliverCalculation(id,payload,u.epoch);
}
