const CORS={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type'};
const json=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'Content-Type':'application/json; charset=utf-8',...CORS}});
export const onRequestOptions=()=>new Response(null,{headers:CORS});
export async function onRequestPost({request,env}){
  const buf=await request.arrayBuffer();
  if(!buf.byteLength)return json({error:'empty'},400);
  if(buf.byteLength>3_000_000)return json({error:'big'},413);
  const b=new Uint8Array(buf);let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode.apply(null,b.subarray(i,i+32768));
  try{
    const r=await env.AI.run('@cf/openai/whisper-large-v3-turbo',{audio:btoa(s)});
    return json({text:(r.text||'').trim()});
  }catch(e){return json({error:'ai'},503)}
}
