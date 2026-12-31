// Live shared state via Vercel KV / Upstash Redis REST if env vars set, else in-memory fallback
let mem={steps:{}};
export default async function handler(req,res){
 const url=process.env.KV_REST_API_URL||process.env.UPSTASH_REDIS_REST_URL;
 const token=process.env.KV_REST_API_TOKEN||process.env.UPSTASH_REDIS_REST_TOKEN;
 async function kv(cmd){const r=await fetch(url,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify(cmd)});return r.json()}
 if(req.method==='GET'){
   if(url&&token){try{const d=await kv(['GET','yt-countdown']);return res.json(d.result?JSON.parse(d.result):{steps:{}})}catch{}}
   return res.json(mem);
 }
 if(req.method==='POST'){
   const body=typeof req.body==='string'?JSON.parse(req.body):req.body;
   mem=body;
   if(url&&token){try{await kv(['SET','yt-countdown',JSON.stringify(body)])}catch{}}
   return res.json({ok:true});
 }
 res.status(405).end();
}
