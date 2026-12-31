const redis=require("./_redis");
const HOSTS=/(\.googleapis\.com|\.push\.apple\.com|\.mozilla\.com|\.windows\.com)$/;
module.exports=async(req,res)=>{
if(req.method==="GET")return res.json({key:process.env.VAPID_PUBLIC_KEY});
try{const {sub,slots}=req.body,u=new URL(sub.endpoint);
if(req.method!=="POST"||u.protocol!=="https:"||!HOSTS.test(u.hostname))return res.status(400).end();
const s=slots.filter(x=>["morning","midday","night"].includes(x));
if(s.length)await redis.hset("subs",{[sub.endpoint]:{sub,slots:s}});else await redis.hdel("subs",sub.endpoint);
res.status(200).end()}catch{res.status(400).end()}};
