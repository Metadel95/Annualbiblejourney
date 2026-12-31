const $=i=>document.getElementById(i);
const L={"2027-03-13":"Pentateuch","2027-04-24":"Story Books","2027-07-03":"Wisdom Literature","2027-10-16":"Prophets","2027-11-13":"Gospels","2027-12-25":"Epistles and Apocalypse"};
const today=new Date(Date.now()+3*36e5).toISOString().slice(0,10);
const at=s=>new Date(s+"T12:00:00Z"),fmt=(s,o,l="en-GB")=>at(s).toLocaleDateString(l,{timeZone:"UTC",...o});
let plan={},sel=today<"2027-01-01"?"2027-01-01":today>"2027-12-31"?"2027-12-31":today,month=+sel.slice(5,7),read=[];
try{read=JSON.parse(localStorage.getItem("read"))||[]}catch{}
function draw(){
$("date").textContent=fmt(sel,{weekday:"long",day:"numeric",month:"long"})+" · "+fmt(sel,{day:"numeric",month:"long",year:"numeric"},"en-u-ca-ethiopic");
$("passage").textContent=plan[sel]||"Rest, reflect or catch up";
$("mark").hidden=!plan[sel];const r=read.includes(sel);$("mark").textContent=r?"Read ✓":"Mark as read";$("mark").setAttribute("aria-pressed",r);
const first=`2027-${String(month).padStart(2,"0")}-01`;$("month").textContent=fmt(first,{month:"long",year:"numeric"});
const cells=["Mo","Tu","We","Th","Fr","Sa","Su"].map(d=>Object.assign(document.createElement("small"),{textContent:d}));
for(let i=(at(first).getUTCDay()+6)%7;i--;)cells.push(document.createElement("span"));
for(let d=1;d<=new Date(Date.UTC(2027,month,0)).getUTCDate();d++){
const k=first.slice(0,8)+String(d).padStart(2,"0"),b=document.createElement("button");b.textContent=d;
b.className=[L[k]&&"lec",k===today&&"now",read.includes(k)&&"read"].filter(Boolean).join(" ");
if(k===sel)b.setAttribute("aria-current","date");b.onclick=()=>{sel=k;draw()};cells.push(b)}
$("grid").replaceChildren(...cells)}
$("mark").onclick=()=>{read=read.includes(sel)?read.filter(d=>d!==sel):[...read,sel];try{localStorage.setItem("read",JSON.stringify(read))}catch{}draw()};
$("prev").onclick=()=>{month=Math.max(1,month-1);draw()};$("next").onclick=()=>{month=Math.min(12,month+1);draw()};
for(const[d,n]of Object.entries(L))$("lectures").append(Object.assign(document.createElement("p"),{textContent:fmt(d,{day:"numeric",month:"long"})+" · "+n}));
fetch("/plan.json").then(r=>r.json()).then(p=>{plan=p;draw()});

const boxes=[...document.querySelectorAll("input")];
try{const s=JSON.parse(localStorage.getItem("slots"))||[];boxes.forEach(b=>b.checked=s.includes(b.value))}catch{}
$("save").onclick=async()=>{const say=t=>$("msg").textContent=t;try{
if(!("PushManager"in window))return say("This browser can’t show reminders. On iPhone, add the site to your home screen.");
const slots=boxes.filter(b=>b.checked).map(b=>b.value);
if(slots.length&&await Notification.requestPermission()!=="granted")return say("Allow notifications in your settings, then try again.");
await navigator.serviceWorker.register("/sw.js");const reg=await navigator.serviceWorker.ready;
const {key}=await(await fetch("/api/subscribe")).json();
const sub=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
const res=await fetch("/api/subscribe",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({sub,slots})});
if(!res.ok)throw 0;localStorage.setItem("slots",JSON.stringify(slots));say("Reminders saved.")}catch{say("Couldn’t save reminders. Try again.")}};
