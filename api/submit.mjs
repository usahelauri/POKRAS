import {timingSafeEqual} from 'node:crypto';
export default async function handler(req,res) {
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST') return res.status(405).end();
  const {TELEGRAM_BOT_TOKEN:t,TELEGRAM_CHAT_ID:id,FORM_ACCESS_CODE:key}=process.env;
  if(!t||!id||!key) return res.status(503).json({ok:false});
  const body=req.body;
  if(!body||typeof body.code!=='string'||typeof body.text!=='string'||body.code.length>256||body.text.length>3500||!body.text.trim()) return res.status(400).json({ok:false});
  const given=Buffer.from(body.code), expected=Buffer.from(key);
  if(given.length!==expected.length||!timingSafeEqual(given,expected)) return res.status(403).json({ok:false});
  try {const response=await fetch('https://api.telegram.org/bot'+t+'/sendMessage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:id,text:body.text}),signal:AbortSignal.timeout(7000)});
    const result=await response.json();return res.status(response.ok&&result.ok?200:502).json({ok:!!(response.ok&&result.ok)});
  } catch{return res.status(502).json({ok:false})}
}