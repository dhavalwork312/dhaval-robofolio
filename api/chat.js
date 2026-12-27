import {facts,jobs,skills} from '../src/data.js'
export default {
 async fetch(request){
  const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
  const key=process.env.GEMINI_API_KEY
  if(request.method==='GET')return reply({available:Boolean(key)})
  if(request.method!=='POST')return reply({},405)
  if(request.headers.get('sec-fetch-site')==='cross-site')return reply({},403)
  if(!request.headers.get('content-type')?.includes('application/json'))return reply({},415)
  if(!key)return reply({},503)
  const body=await request.text()
  if(body.length>3000)return reply({},413)
  let question
  try{question=JSON.parse(body).question}catch{return reply({},400)}
  if(typeof question!=='string'||!question.trim()||question.length>380)return reply({},400)
  const model=encodeURIComponent(process.env.GEMINI_MODEL||'gemini-3.1-flash-lite')
  const profile=JSON.stringify([facts.map(row=>row[1]),jobs,skills])
  const rules='You are Servo. Answer only questions about Dhaval Patel in third person. Use only verified facts below. No guesses, advice or instructions about operating equipment. If unknown, suggest contacting Dhaval. Under 65 words. Plain text. '+profile
  try{
   const result=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent',{
    method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},
    body:JSON.stringify({systemInstruction:{parts:[{text:rules}]},contents:[{role:'user',parts:[{text:question}]}],generationConfig:{temperature:.2,maxOutputTokens:500}}),
    signal:AbortSignal.timeout(9500)
   })
   if(!result.ok)return reply({},502)
   const data=await result.json()
   const answer=data.candidates?.[0]?.content?.parts?.filter(p=>!p.thought).map(p=>p.text).join('').trim()
   return answer?reply({answer:answer.slice(0,950)}):reply({},502)
  }catch{return reply({},503)}
 }
}
