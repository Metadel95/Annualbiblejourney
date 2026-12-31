const push=require("web-push"),redis=require("../_redis"),plan=require("../../plan.json");
const TEXT={morning:"Today’s reading",midday:"A midday moment",night:"Before you rest"};
module.exports=async(req,res)=>{
if(!process.env.CRON_SECRET||req.headers.authorization!==`Bearer ${process.env.CRON_SECRET}`)return res.status(401).end();
const {slot}=req.query,body=plan[new Date(Date.now()+3*36e5).toISOString().slice(0,10)];
if(!body||!TEXT[slot])return res.json({sent:0});
push.setVapidDetails(process.env.SITE_URL,process.env.VAPID_PUBLIC_KEY,process.env.VAPID_PRIVATE_KEY);
const all=Object.values(await redis.hgetall("subs")||{}).filter(x=>x.slots.includes(slot));
const out=await Promise.allSettled(all.map(x=>push.sendNotification(x.sub,JSON.stringify({title:TEXT[slot],body})).catch(async e=>{if(e.statusCode===404||e.statusCode===410)await redis.hdel("subs",x.sub.endpoint);throw e})));
res.json({sent:out.filter(o=>o.status==="fulfilled").length})};
