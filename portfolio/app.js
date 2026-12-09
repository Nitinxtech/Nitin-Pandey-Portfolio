/* ===================== EDIT YOUR DETAILS HERE ===================== */
var CFG={name:"Nitin Pandey",role:"Software Development Engineer",city:"Noida, India",email:"nitinpandey.dev@gmail.com",
 links:[["GitHub","https://github.com/"],["LinkedIn","https://www.linkedin.com/"],["X / Twitter","https://x.com/"]]};
var J=[
 {t:"exp",now:1,tag:"Experience · Now",title:"Software Development Engineer",co:"CG Infinity",when:"Oct 2026 — Present",place:"Noida, India",
  sum:"Building physician workflow modules for a production healthcare mobile app.",
  pts:["Developed core physician workflow modules for a production-grade healthcare mobile application using React Native, Expo and Redux Toolkit.","Integrated REST APIs, centralized state management, file uploads/downloads, form validation and push notifications."],tech:["React Native","Expo","Redux Toolkit","REST APIs"]},
 {t:"exp",tag:"Experience",title:"Software Development Engineer Intern",co:"CG Infinity",when:"Oct 2025 — Oct 2026",place:"Noida, India",
  sum:"Helped move an internal HRMS to a layered .NET architecture and built trading-platform logic.",
  pts:["Helped migrate an internal HRMS to a six-layer .NET N-tier architecture.","Refactored leave management logic and data access patterns.","Implemented business logic for a metals storage and trading platform using ASP.NET MVC and CQRS."],tech:[".NET","ASP.NET MVC","CQRS","N-tier"]},
 {t:"proj",h:28,title:"RecruitBit",tag:"Project · AI hiring",sum:"AI hiring platform with real-time transcription, multi-role workflows and interview analytics.",
  long:"An AI hiring platform with real-time transcription, multi-role workflows, candidate evaluation and interview analytics.",
  stats:[["Live","Transcription"],["Access","Multi-role"],["Insight","Analytics"]],tech:["Next.js","TypeScript","OpenAI API","PostgreSQL","Prisma","WebSockets"],links:[["Live demo","https://github.com/"],["Source","https://github.com/"]],url:"projects/recruitbit"},
 {t:"proj",h:168,title:"CollabScript",tag:"Project · Real-time",sum:"A multi-user collaborative code editor with rooms, multi-file sync and code execution.",
  long:"A multi-user collaborative code editor with room-based sessions, multi-file synchronization, authentication and code execution.",
  stats:[["Sessions","Room-based"],["Files","Multi-file sync"],["Auth","JWT"]],tech:["React","Node.js","WebSockets","Tailwind CSS","JWT"],links:[["Live demo","https://github.com/"],["Source","https://github.com/"]],url:"projects/collabscript"},
 {t:"proj",h:292,title:"TripMate",tag:"Project · Full-stack web",sum:"An MVC hotel booking platform with listings, reservations and map-based discovery.",
  long:"An MVC hotel booking platform with discovery, listings, reservation workflows and geolocation-based mapping.",
  stats:[["Pattern","MVC"],["Maps","Mapbox"],["Data","MongoDB"]],tech:["Node.js","Express","MongoDB","Mapbox","EJS"],links:[["Live demo","https://github.com/"],["Source","https://github.com/"]],url:"projects/tripmate"},
 {t:"skill",tag:"Skills",title:"The Toolkit",sum:"What I reach for when building software.",
  groups:[["Frontend & mobile",["React","Next.js","React Native","Expo","Redux Toolkit","Tailwind CSS","ShadCN","HTML/CSS"]],["Backend & data",["Node.js","Express",".NET Web API","ASP.NET MVC","PostgreSQL","MongoDB","Prisma","REST APIs"]],["Languages & architecture",["Java","JavaScript","TypeScript","C#","SQL","N-tier","Microservices","CQRS","WebSockets","JWT","RBAC","OOP","DSA"]],["Cloud & tools",["Azure","AWS","Docker","Git","GitHub","Vercel"]]]},
 {t:"edu",tag:"Foundation",title:"How it started",sum:"B.Tech in Computer Science, cloud certifications and a few hackathon podiums.",chips:["B.Tech CSE","AZ-900","AWS","500+ DSA"],
  entries:[["2022 — 2026","Dronacharya Group of Institutions","B.Tech in Computer Science and Engineering · Greater Noida, India · CGPA 8.29"],["Certifications","Cloud","Microsoft Azure Fundamentals (AZ-900) and AWS Academy Cloud Foundations."],["Achievements","Hackathons and DSA","1st runner-up at CG Infinity Hackathon (2025), 4th position at CG Infinity Hackathon (2026), and 500+ DSA problems solved."]]}
];
/* ================================================================== */
var $=function(i){return document.getElementById(i)};
var pad=function(n){return(n<10?"0":"")+n};
var reduced=matchMedia("(prefers-reduced-motion:reduce)").matches;
var coarse=matchMedia("(pointer:coarse)").matches;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

/* ---------- pencil cursor (desk + footer) ---------- */
(function(){var svg="<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'><g transform='translate(3 29) rotate(-45)' stroke='#fff' stroke-width='.9' stroke-linejoin='round'><path d='M0 0L7 -2.5V2.5Z' fill='#d9bf92'/><path d='M0 0L2.7 -.95V.95Z' fill='#1b1c1f'/><rect x='7' y='-2.5' width='15' height='5' fill='#2f3136'/><rect x='7' y='-2.5' width='15' height='1.6' fill='#5b5e66' stroke='none'/><rect x='22' y='-2.5' width='3.6' height='5' fill='#c9ccd2'/><rect x='25.6' y='-2.5' width='3' height='5' rx='1' fill='#c4432b'/></g></svg>";
 document.documentElement.style.setProperty("--pcur",'url("data:image/svg+xml,'+encodeURIComponent(svg)+'") 3 29, auto')})();

/* ---------- theme ---------- */
function curTheme(){return document.documentElement.getAttribute("data-theme")==="light"?"light":"dark"}
function applyTheme(t){document.documentElement.setAttribute("data-theme",t);$("tsw").setAttribute("aria-checked",t==="dark");try{localStorage.setItem("theme",t)}catch(e){}}
function toggleTheme(){var t=curTheme()==="dark"?"light":"dark";
 if(!document.startViewTransition||reduced){applyTheme(t);return t}
 var r=$("tsw").getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,R=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
 var tr=document.startViewTransition(function(){applyTheme(t)});
 tr.ready.then(function(){document.documentElement.animate({clipPath:["circle(0px at "+x+"px "+y+"px)","circle("+R+"px at "+x+"px "+y+"px)"]},{duration:650,easing:"ease-in-out",pseudoElement:"::view-transition-new(root)"})}).catch(function(){});
 return t}
$("tsw").setAttribute("aria-checked",curTheme()==="dark");
$("tsw").onclick=function(){audio();tap();toggleTheme()};

/* ---------- SOUND ---------- */
var AC=null,gn,bp,muted=false,LV={s:0,k:0,d:0,f:0};
function audio(){if(AC){if(AC.state==="suspended")AC.resume();return}
 try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
 var n=AC.sampleRate*2,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=Math.random()*2-1;
 var src=AC.createBufferSource();src.buffer=b;src.loop=true;
 bp=AC.createBiquadFilter();bp.type="bandpass";bp.frequency.value=3200;bp.Q.value=.8;
 var hp=AC.createBiquadFilter();hp.type="highpass";hp.frequency.value=1400;
 gn=AC.createGain();gn.gain.value=0;
 src.connect(bp);bp.connect(hp);hp.connect(gn);gn.connect(AC.destination);src.start();AC.nb=b}
function scratch(l){if(!AC||!gn)return;var t=AC.currentTime;
 gn.gain.setTargetAtTime(muted||l<.02?0:l*(.16+Math.random()*.26),t,.02);
 if(l>.02)bp.frequency.setTargetAtTime(2200+Math.random()*3400,t,.03)}
function burst(f1,f2,dur,vol){if(!AC||muted)return;var s=AC.createBufferSource();s.buffer=AC.nb;var f=AC.createBiquadFilter();f.type="bandpass";f.Q.value=1.2;
 var g=AC.createGain(),t=AC.currentTime;f.frequency.setValueAtTime(f1,t);f.frequency.exponentialRampToValueAtTime(f2,t+dur);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+dur*.2);g.gain.exponentialRampToValueAtTime(.001,t+dur);
 s.connect(f);f.connect(g);g.connect(AC.destination);s.start(t,Math.random()*1.5,dur+.05)}
var tap=function(){burst(900,300,.09,.5)},whoosh=function(){burst(300,3500,1.1,.5)},thunk=function(){burst(180,60,.3,.9)},key=function(){burst(2400,1200,.035,.14)};
function mix(){var l=Math.max(LV.s,LV.k,LV.d,LV.f);LV.f*=.82;scratch(l)}
function setSound(on){audio();muted=!on;$("snd").textContent=muted?"♪ sound off":"♪ sound on";if(muted)scratch(0);return on}
$("snd").onclick=function(){setSound(muted)};

/* ---------- static fill ---------- */
$("nm").textContent=CFG.name;$("rt").textContent=CFG.role;
$("iM").href="mailto:"+CFG.email;$("fm").href="mailto:"+CFG.email;$("fm").textContent=CFG.email;
$("fl").innerHTML=CFG.links.map(function(l){return'<a target="_blank" rel="noopener" href="'+l[1]+'">'+l[0]+' ↗</a>'}).join("");
$("alt").innerHTML='Prefer email? <a href="mailto:'+CFG.email+'">'+CFG.email+'</a>';
$("dt").textContent=new Date().toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"});
(function(){var h="";for(var i=0;i<42;i++)h+="<i></i>";h+='<i class="sp"></i>';$("kb").innerHTML=h})();
function clock(){var t=new Date();try{$("ck").textContent=t.toLocaleTimeString("en-GB",{timeZone:"Asia/Kolkata",hour12:false});$("clk").textContent=t.toLocaleTimeString("en-GB",{hour12:false});$("xpc").textContent=t.toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"})}catch(e){}}
clock();setInterval(clock,1000);

/* ---------- island ---------- */
var I=$("isl");
I.onclick=function(e){if(!e.target.closest("a,button")){I.classList.toggle("x");audio();tap()}};
document.addEventListener("click",function(e){if(!e.target.closest(".isl"))I.classList.remove("x")});
I.addEventListener("keydown",function(e){if(e.target===I&&(e.key==="Enter"||e.key===" ")){e.preventDefault();I.classList.toggle("x")}});
$("iDesk").onclick=function(e){e.stopPropagation();I.classList.remove("x");scrollTo({top:0,behavior:"smooth"})};
$("iJ").onclick=function(e){e.stopPropagation();I.classList.remove("x");startJourney()};

/* ---------- draggable desk parts ---------- */
document.querySelectorAll(".part").forEach(function(p){
 var sx=0,sy=0,ox=0,oy=0,on=false;p.__m=false;
 p.addEventListener("pointerdown",function(e){if(e.button>0)return;if(p.id==="pMon"&&e.pointerType==="touch")return;on=true;p.__m=false;sx=e.clientX;sy=e.clientY;try{p.setPointerCapture(e.pointerId)}catch(x){}});
 p.addEventListener("pointermove",function(e){if(!on)return;var dx=e.clientX-sx,dy=e.clientY-sy;if(!p.__m&&Math.abs(dx)+Math.abs(dy)>5){p.__m=true;p.classList.add("drag");audio();tap()}
  if(p.__m)p.style.transform="translate("+(ox+dx)+"px,"+(oy+dy)+"px)"});
 function up(e){if(!on)return;on=false;if(p.__m){p.classList.remove("drag");ox+=e.clientX-sx;oy+=e.clientY-sy;thunk()}}
 p.addEventListener("pointerup",up);p.addEventListener("pointercancel",up)});
$("pKb").addEventListener("click",function(){if(!this.__m){audio();key()}});
$("pMs").addEventListener("click",function(){if(!this.__m){audio();tap()}});
$("pMg").addEventListener("click",function(){if(!this.__m){audio();burst(500,200,.25,.5)}});

/* ---------- PORTRAIT: pencil sketch ---------- */
/* sketch.jpg  -> your finished pen drawing, revealed by a scribbling pencil.
   me.jpg / upload -> a photo is turned into a graphite sketch (colour-dodge), then revealed the same way.
   neither -> a generic figure is sketched. */
var SK={mode:"fallback",img:null,src:null},faceImg=null,faceURL="",sk={run:0,done:0};
var inside=false;
$("pen").innerHTML=$("pencilsvg").outerHTML.replace(/id="(\w+)"/g,'id="$1p"').replace(/url\(#(\w+)\)/g,'url(#$1p)').replace('id="pencilsvgp"','');
function loadList(list){return new Promise(function(res){var q=list.slice();(function nx(){if(!q.length)return res(null);var im=new Image();im.onload=function(){res(im)};im.onerror=nx;im.src=q.shift()})()})}
function setFace(u){$("av").style.backgroundImage='url("'+u+'")'}
function fallbackFig(x){var s=7;function r(){s=(s*16807)%2147483647;return s/2147483647}
 x.fillStyle="#dcdad4";x.fillRect(0,0,300,300);
 x.fillStyle="#1c1c1e";x.beginPath();x.moveTo(0,300);x.lineTo(6,258);x.quadraticCurveTo(30,218,108,206);x.lineTo(192,206);x.quadraticCurveTo(270,218,294,258);x.lineTo(300,300);x.fill();
 x.fillStyle="#a39e95";x.fillRect(126,166,48,48);
 x.fillStyle="#2e2e33";x.beginPath();x.moveTo(120,204);x.lineTo(180,204);x.lineTo(150,294);x.fill();
 x.strokeStyle="#6a6a72";x.lineWidth=3;x.beginPath();x.moveTo(120,204);x.lineTo(94,262);x.lineTo(130,300);x.moveTo(180,204);x.lineTo(206,262);x.lineTo(170,300);x.stroke();
 x.fillStyle="#a49f95";x.beginPath();x.ellipse(105,126,8,15,0,0,7);x.ellipse(195,126,8,15,0,0,7);x.fill();
 var g=x.createRadialGradient(150,118,8,150,126,64);g.addColorStop(0,"#d9d4ca");g.addColorStop(1,"#8a857b");x.fillStyle=g;x.beginPath();x.ellipse(150,122,45,58,0,0,7);x.fill();
 x.fillStyle="#111";x.beginPath();x.ellipse(150,84,50,32,0,0,7);x.fill();
 for(var i=0;i<80;i++){var a=Math.PI*(.92+r()*1.16);x.beginPath();x.arc(150+Math.cos(a)*(48+r()*8),90+Math.sin(a)*(44+r()*6),9+r()*9,0,7);x.fill()}
 for(i=0;i<34;i++){x.beginPath();x.arc(108+r()*84,64+r()*30,8+r()*7,0,7);x.fill()}
 x.strokeStyle="#1a1a1a";x.lineWidth=4.5;x.lineCap="round";x.beginPath();x.moveTo(122,109);x.lineTo(142,106);x.moveTo(158,106);x.lineTo(178,109);x.stroke();
 x.fillStyle="#222";x.beginPath();x.ellipse(132,121,7,3.6,0,0,7);x.ellipse(168,121,7,3.6,0,0,7);x.fill();
 x.strokeStyle="#7b766c";x.lineWidth=2.2;x.beginPath();x.moveTo(149,122);x.quadraticCurveTo(144,142,146,145);x.quadraticCurveTo(150,148,156,144);x.stroke();
 x.fillStyle="#3b3631";x.beginPath();x.ellipse(150,156,16,4.5,0,0,7);x.fill();x.fillStyle="#8a6a64";x.beginPath();x.ellipse(150,165,10,3.6,0,0,7);x.fill()}
function blur(a,w,h,r){var t=new Float32Array(a.length),o=new Float32Array(a.length),x,y,s,k,d=2*r+1,cl=function(v,m){return v<0?0:v>m?m:v};
 for(y=0;y<h;y++){s=0;for(k=-r;k<=r;k++)s+=a[y*w+cl(k,w-1)];for(x=0;x<w;x++){t[y*w+x]=s/d;s+=a[y*w+cl(x+r+1,w-1)]-a[y*w+cl(x-r,w-1)]}}
 for(x=0;x<w;x++){s=0;for(k=-r;k<=r;k++)s+=t[cl(k,h-1)*w+x];for(y=0;y<h;y++){o[y*w+x]=s/d;s+=t[cl(y+r+1,h-1)*w+x]-t[cl(y-r,h-1)*w+x]}}
 return o}
function buildSource(){
 if(SK.mode==="sketch"){SK.src=SK.img;faceURL=SK.img.src;setFace(faceURL);return}
 var N=400,c=document.createElement("canvas");c.width=c.height=N;var x=c.getContext("2d"),data=null;
 if(faceImg){try{var s=Math.min(faceImg.width,faceImg.height),sx=(faceImg.width-s)/2,sy=(faceImg.height-s)*.08;x.drawImage(faceImg,sx,sy,s,s,0,0,N,N);data=x.getImageData(0,0,N,N).data}catch(e){data=null;c=document.createElement("canvas");c.width=c.height=N;x=c.getContext("2d")}}
 if(!data){var f=document.createElement("canvas");f.width=f.height=300;fallbackFig(f.getContext("2d"));x.drawImage(f,0,0,N,N);data=x.getImageData(0,0,N,N).data}
 var n=N*N,gr=new Float32Array(n),inv=new Float32Array(n),i;
 for(i=0;i<n;i++){var g=.299*data[i*4]+.587*data[i*4+1]+.114*data[i*4+2];gr[i]=g;inv[i]=255-g}
 var bl=blur(blur(inv,N,N,7),N,N,7);
 function ss(a,b,v){v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)}
 var o=document.createElement("canvas");o.width=o.height=N;var ox=o.getContext("2d"),im=ox.createImageData(N,N),d=im.data;
 for(i=0;i<n;i++){var b=bl[i],v=(255-b)<1?255:Math.min(255,gr[i]*255/(255-b));v=255*Math.pow(v/255,1.55);
  var px=i%N,py=(i/N)|0,dx=(px/N-.5)/.56,dy=(py/N-.47)/.64,m=1-ss(.6,1,Math.sqrt(dx*dx+dy*dy));v=255-(255-v)*m;
  var u=v/255;d[i*4]=30+209*u;d[i*4+1]=31+203*u;d[i*4+2]=34+185*u;d[i*4+3]=255}
 ox.putImageData(im,0,0);SK.src=o;faceURL=o.toDataURL("image/jpeg",.9);setFace(faceURL)}
/* pencil path: patches of quick back-and-forth strokes, centre first, two passes at different angles */
function scribblePath(W,H){var cols=6,rows=Math.max(6,Math.round(6*H/W)),cw=W/cols,ch=H/rows,pts=[],cx0=W*.5,cy0=H*.42;
 for(var pass=0;pass<2;pass++){var cells=[],r,c;for(r=0;r<rows;r++)for(c=0;c<cols;c++){var X=(c+.5)*cw,Y=(r+.5)*ch;cells.push({X:X,Y:Y,d:Math.hypot((X-cx0)/W,(Y-cy0)/H)+Math.random()*(pass?.35:.2)})}
  cells.sort(function(a,b){return a.d-b.d});
  var ang=(pass?-38:34)*Math.PI/180,dx=Math.cos(ang),dy=Math.sin(ang),px=-dy,py=dx,L=Math.max(cw,ch)*1.3,n=5,alpha=pass?.7:.5,lw=ch*.52;
  cells.forEach(function(cell){for(var s=0;s<n;s++){var off=(s-(n-1)/2)*ch*.24+(Math.random()-.5)*ch*.08,j=(Math.random()-.5)*cw*.25,dir=s%2?-1:1;
   pts.push([cell.X+px*off+dx*L*.5*dir+j,cell.Y+py*off+dy*L*.5*dir,alpha,lw,s===0?0:1]);
   pts.push([cell.X+px*off-dx*L*.5*dir-j,cell.Y+py*off-dy*L*.5*dir,alpha,lw,1])}})}
 return pts}
function playSketch(){if(sk.run||!SK.src)return;sk.run=1;sk.done=0;
 var c=$("cv"),W=c.width,H=c.height,x=c.getContext("2d"),pen=$("pen");
 var m=document.createElement("canvas");m.width=W;m.height=H;var mx=m.getContext("2d");mx.lineCap="butt";mx.lineJoin="round";
 var t=document.createElement("canvas");t.width=W;t.height=H;var tx=t.getContext("2d");
 var pts=scribblePath(W,H),P=0,per=Math.max(2,Math.ceil(pts.length/230)),fade=0,prev=null;
 $("cap").textContent="sketching…";pen.style.opacity=1;
 function paint(){x.fillStyle="#efeadb";x.fillRect(0,0,W,H);tx.globalCompositeOperation="source-over";tx.clearRect(0,0,W,H);tx.drawImage(SK.src,0,0,W,H);tx.globalCompositeOperation="destination-in";tx.drawImage(m,0,0);tx.globalCompositeOperation="source-over";x.drawImage(t,0,0)}
 function place(p,wob){var k=c.clientWidth/W;pen.style.transform="translate("+(p[0]*k)+"px,"+(p[1]*k)+"px)";pen.firstChild.style.transform="rotate("+(32+wob)+"deg)"}
 (function f(){
  if(P<pts.length){var e=Math.min(pts.length,P+per);
   for(;P<e;P++){var p=pts[P];if(p[4]&&prev){mx.strokeStyle="rgba(255,255,255,"+p[2]+")";mx.lineWidth=p[3];mx.beginPath();mx.moveTo(prev[0],prev[1]);mx.lineTo(p[0],p[1]);mx.stroke()}prev=p}
   paint();
   x.strokeStyle="rgba(24,24,28,.38)";x.lineWidth=1.1;x.beginPath();var a=Math.max(0,P-26);for(var j=a;j<P;j++){if(!pts[j][4]||j===a)x.moveTo(pts[j][0],pts[j][1]);else x.lineTo(pts[j][0],pts[j][1])}x.stroke();
   place(pts[P-1],Math.sin(P*.9)*5);LV.k=.65;requestAnimationFrame(f)}
  else if(fade<14){fade++;mx.fillStyle="rgba(255,255,255,.2)";mx.fillRect(0,0,W,H);paint();LV.k=.3;requestAnimationFrame(f)}
  else{mx.fillStyle="#fff";mx.fillRect(0,0,W,H);paint();LV.k=0;pen.style.opacity=0;sk.run=0;sk.done=1;$("cap").textContent="self-portrait · graphite 2B"}})()}
function initSketch(){var c=$("cv");buildSource();
 if(SK.mode==="sketch"){var im=SK.img;c.width=600;c.height=Math.max(300,Math.round(600*im.naturalHeight/im.naturalWidth))}else{c.width=600;c.height=600}
 var x=c.getContext("2d");x.fillStyle="#efeadb";x.fillRect(0,0,c.width,c.height)}
function useImage(im){faceImg=im;SK.mode="photo";sk.run=0;sk.done=0;initSketch();if(inside)playSketch()}
$("fi").onchange=function(){var f=this.files[0];if(!f)return;var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var c=document.createElement("canvas"),s=Math.min(1,700/Math.max(im.width,im.height));c.width=im.width*s;c.height=im.height*s;c.getContext("2d").drawImage(im,0,0,c.width,c.height);var u=c.toDataURL("image/jpeg",.85);try{localStorage.setItem("face",u)}catch(e){}var i2=new Image();i2.onload=function(){useImage(i2)};i2.src=u};im.src=r.result};r.readAsDataURL(f)};

/* ---------- inside: zoom + terminal ---------- */
var booted=false,room=$("room"),IN=$("in"),TO=$("tout"),TI=$("tin"),hist=[],hp=-1;
var PS="visitor@nitin:~$";
function out(h,c){var d=document.createElement("div");d.className="ln"+(c?" "+c:"");d.innerHTML=h;TO.appendChild(d);TO.scrollTop=TO.scrollHeight;return d}
function sec(t){return'<div class="sec">'+t+'</div>'}
function bl(a){return a.map(function(p){return'<div class="b">▸ '+p+'</div>'}).join("")}
function tg(a){return'<div class="tg2">'+a.map(function(x){return"<i>"+x+"</i>"}).join("")+'</div>'}
function of(t){return J.filter(function(j){return j.t===t})}
var CMD={
 help:function(){out(sec("commands")+'<div class="hlp">'+[["whoami","who is behind the archive"],["experience","roles and what I did there"],["projects","things I built"],["skills","the toolkit"],["education","how it started"],["contact","write to me"],["sketch","watch the portrait being drawn"],["neofetch","system card"],["ls · cat &lt;file&gt;","browse the files"],["theme","switch light / dark"],["sound","scratch sound on/off"],["clear","clear the screen"],["enter","leave the terminal and follow the pencil"],["exit","back to the desk"]].map(function(r){return"<span>"+r[0]+"</span><span class='dim'>"+r[1]+"</span>"}).join("")+'</div>')},
 whoami:function(){out(sec("whoami")+'<div class="who">'+(faceURL?'<img src="'+faceURL+'" alt="graphite self-portrait">':'')+'<div><span class="hl">Nitin Pandey</span><br>Software Development Engineer at CG Infinity, Noida.<br><span class="dim">I build web, mobile and the systems underneath: React, React Native, Node.js and .NET.</span><br>B.Tech CSE (CGPA 8.29) · AZ-900 · 500+ DSA problems.<br><span class="dim">Hackathons: 1st runner-up (2025), 4th place (2026).</span></div></div>')},
 experience:function(){var h=sec("experience");of("exp").forEach(function(j){h+='<div class="blk"><span class="hl">'+j.title+'</span> <span class="dim">@ '+j.co+'</span><div class="dim">'+j.when+' · '+j.place+'</div>'+bl(j.pts)+tg(j.tech)+'</div>'});out(h)},
 projects:function(){var h=sec("projects");of("proj").forEach(function(j,i){h+='<div class="blk"><span class="hl">'+(i+1)+". "+j.title+'</span> <span class="dim">· '+j.tag.replace("Project · ","")+'</span><div>'+j.long+'</div>'+tg(j.tech)+'</div>'});out(h)},
 skills:function(){var h=sec("skills");of("skill")[0].groups.forEach(function(g){h+='<div class="blk"><span class="hl">'+g[0]+'</span>'+tg(g[1])+'</div>'});out(h)},
 education:function(){var h=sec("education");of("edu")[0].entries.forEach(function(e){h+='<div class="blk"><span class="dim">'+e[0]+'</span><br><span class="hl">'+e[1]+'</span><div>'+e[2]+'</div></div>'});out(h)},
 contact:function(){out(sec("contact")+'<div class="blk">email &nbsp; <a href="mailto:'+CFG.email+'">'+CFG.email+'</a><br>'+CFG.links.map(function(l){return l[0]+' &nbsp; <a target="_blank" rel="noopener" href="'+l[1]+'">'+l[1].replace("https://","")+'</a>'}).join("<br>")+'<div class="dim">type <b>mail</b> to open your mail app, or <b>enter</b> and write a proper letter at the end of the journey.</div></div>')},
 mail:function(){out("opening your mail app…","dim");location.href="mailto:"+CFG.email},
 sketch:function(){out("sketching on the right. watch the pencil →","dim");sk.done=0;playSketch()},
 photo:function(){out("pick a photo and I will sketch it.","dim");$("fi").click()},
 neofetch:function(){out(sec("neofetch")+'<div class="who">'+(faceURL?'<img src="'+faceURL+'" alt="">':'')+'<div><span class="hl">visitor</span>@<span class="hl">nitin</span><br>─────────────<br><b>os</b> &nbsp; NP-OS 1.0 graphite<br><b>role</b> &nbsp; Software Development Engineer<br><b>host</b> &nbsp; CG Infinity<br><b>shell</b> &nbsp; pencil 2B<br><b>stack</b> &nbsp; React · React Native · Node · .NET<br><b>uptime</b> &nbsp; since Oct 2025<br><b>status</b> &nbsp; open to opportunities</div></div>')},
 ls:function(){out('<span class="hl">about.txt</span>  <span class="hl">experience.txt</span>  <span class="hl">projects.txt</span>  <span class="hl">skills.txt</span>  <span class="hl">education.txt</span>  <span class="hl">contact.txt</span><div class="dim">try: cat about.txt</div>')},
 cat:function(a){var f=(a[0]||"").toLowerCase().replace(/\.txt$/,"");var m={about:"whoami",experience:"experience",projects:"projects",skills:"skills",education:"education",contact:"contact"};if(!f)out("usage: cat &lt;file&gt;","err");else if(m[f])CMD[m[f]]();else out("cat: "+esc(a[0])+": no such file","err")},
 theme:function(){var t=toggleTheme();out("theme: "+t,"dim")},
 sound:function(a){var v=(a[0]||"").toLowerCase(),on=v==="on"?true:v==="off"?false:muted;setSound(on);out("sound: "+(on?"on":"off"),"dim")},
 clear:function(){TO.innerHTML=""},
 history:function(){out(hist.length?hist.map(function(h,i){return(i+1)+"  "+esc(h)}).join("<br>"):"no history yet","dim")},
 date:function(){out(new Date().toString(),"dim")},
 echo:function(a){out(esc(a.join(" ")))},
 enter:function(){out("following the pencil…","dim");setTimeout(function(){leave();setTimeout(startJourney,1300)},500)},
 exit:function(){out("logging off…","dim");setTimeout(leave,400)},
 rm:function(){out("rm: permission denied. the archive is read-only (nice try).","err")},
 sudo:function(a){if(a.join(" ").toLowerCase()==="hire nitin"){out('[sudo] password for visitor: ********<br><span class="hl">permission granted.</span> sending an offer letter to <a href="mailto:'+CFG.email+'">'+CFG.email+'</a> ↗')}else out("sudo: you are not in the sudoers file. this incident will be reported.","err")}
};
var AL={about:"whoami",exp:"experience",work:"experience",project:"projects",skill:"skills",edu:"education",journey:"enter",quit:"exit",logout:"exit",cls:"clear",neo:"neofetch","?":"help",portrait:"sketch"};
function run(raw){var t=raw.trim();out('<span class="ps">'+PS+'</span> '+esc(raw),"cmd");if(!t)return;hist.push(t);hp=hist.length;
 var p=t.split(/\s+/),c=p[0].toLowerCase();c=AL[c]||c;
 if(CMD[c])CMD[c](p.slice(1));else out("command not found: "+esc(p[0])+". try <b>help</b>","err")}
$("tform").onsubmit=function(e){e.preventDefault();var v=TI.value;TI.value="";audio();tap();run(v)};
TI.addEventListener("keydown",function(e){key();
 if(e.key==="ArrowUp"){e.preventDefault();if(hp>0){hp--;TI.value=hist[hp]}}
 else if(e.key==="ArrowDown"){e.preventDefault();if(hp<hist.length-1){hp++;TI.value=hist[hp]}else{hp=hist.length;TI.value=""}}
 else if(e.key==="Tab"){e.preventDefault();var v=TI.value.toLowerCase();if(!v)return;var all=Object.keys(CMD).concat(Object.keys(AL)),m=all.filter(function(n){return n.indexOf(v)===0});if(m.length===1)TI.value=m[0];else if(m.length>1)out(m.join("  "),"dim")}
 else if(e.key==="l"&&e.ctrlKey){e.preventDefault();CMD.clear()}});
$("chips").innerHTML=["help","whoami","experience","projects","skills","education","contact","sketch","theme","enter"].map(function(c){return'<button type="button" class="chip'+(c==="enter"?" p":"")+'" data-c="'+c+'">'+c+'</button>'}).join("");
$("chips").onclick=function(e){var b=e.target.closest("button");if(!b)return;audio();tap();run(b.dataset.c)};
IN.addEventListener("click",function(e){if(!coarse&&!e.target.closest("button,a,input,.page")&&!window.getSelection().toString())TI.focus({preventScroll:true})});
function bootTerm(){TO.innerHTML="";var L=["NP-OS 1.0 · graphite edition","[ ok ] pencil .............. sharpened","[ ok ] archive ............ mounted (2 roles · 3 projects)","[ ok ] sound card ......... scratchy","&nbsp;","welcome, visitor. type <b>help</b> to explore, or <b>enter</b> to follow the pencil."];L.forEach(function(l,i){setTimeout(function(){out(l);if(i===L.length-1&&!coarse)TI.focus({preventScroll:true})},reduced?0:i*300)})}
function enter(){if(inside)return;inside=true;audio();whoosh();scrollTo(0,0);document.body.classList.add("lk","ins");
 var r=$("scr").getBoundingClientRect(),s=Math.max(innerWidth/r.width,innerHeight/r.height)*1.02,cx=r.left+r.width/2,cy=r.top+r.height/2;
 room.style.transformOrigin=cx+"px "+cy+"px";room.style.transform="translate("+(innerWidth/2-cx)+"px,"+(innerHeight/2-cy)+"px) scale("+s+")";
 setTimeout(function(){IN.classList.add("on");IN.setAttribute("aria-hidden","false");IN.scrollTop=0;
  if(!booted){booted=true;bootTerm();setTimeout(function(){if(!sk.run&&!sk.done)playSketch()},900)}else if(!coarse)TI.focus({preventScroll:true})},reduced?0:950)}
function leave(){if(!inside)return;IN.classList.remove("on");IN.setAttribute("aria-hidden","true");whoosh();room.style.transform="";
 setTimeout(function(){inside=false;document.body.classList.remove("lk","ins")},1250)}
$("pMon").addEventListener("click",function(){if(!this.__m)enter()});
$("pMon").onkeydown=function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();enter()}};
$("bootBtn").onclick=enter;$("out").onclick=leave;

/* ---------- the journey: graphite line + pencil ---------- */
var S=$("st"),SV=$("sv"),NS="http://www.w3.org/2000/svg",G=[],L=1,Nn=[],W=0,H=0,cur=0,tgt=0,idx=-2,rest={x:0,y:-100},mob=false;
function mk(t,a,p){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);(p||SV).appendChild(e);return e}
function tags(a){return a.map(function(x){return"<i>"+x+"</i>"}).join("")}
function cardHTML(j){
 if(j.t==="exp")return(j.now?'<span class="live">NOW</span>':'')+'<small>'+j.tag+'</small><h3>'+j.title+'</h3><p><b>'+j.co+'</b> · '+j.when+'</p><p style="margin-top:6px">'+j.sum+'</p><span class="more">Open work order →</span>';
 if(j.t==="proj")return'<div class="th"></div><div class="bd"><small>'+j.tag+'</small><h3>'+j.title+'</h3><p>'+j.sum+'</p><span class="more">Open project →</span></div>';
 var ch=j.chips||j.groups.map(function(g){return g[0]});return'<small>'+j.tag+'</small><h3>'+j.title+'</h3><p>'+j.sum+'</p><div class="chips2">'+tags(ch)+'</div><span class="more">Open file →</span>'}
function build(){W=S.clientWidth;mob=W<700;var g=mob?270:340,n=J.length;H=150+n*g+130;S.style.height=H+"px";SV.setAttribute("width",W);SV.setAttribute("height",H);
 SV.innerHTML='<defs><filter id="gf" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2" result="d"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 3 0 0 0 -.75" result="s"/><feComposite in="d" in2="s" operator="in"/></filter></defs>';
 var f=mk("g",{filter:"url(#gf)",stroke:"var(--gr)",fill:"none","stroke-linecap":"round"});
 var pts=[[mob?26:W*.5,0]];J.forEach(function(s,i){pts.push([mob?(i%2?36:16):W*(i%2?.78:.22),130+i*g])});pts.push([mob?26:W*.5,H-24]);
 var d="M"+pts[0][0]+","+pts[0][1];for(var i=1;i<pts.length;i++){var a=pts[i-1],b=pts[i],h=(b[1]-a[1])*.5;d+=" C"+a[0]+","+(a[1]+h)+" "+b[0]+","+(b[1]-h)+" "+b[0]+","+b[1]}
 G=[mk("path",{d:d,"stroke-width":2.4,opacity:.92},f),mk("path",{d:d,"stroke-width":.7,opacity:.4,transform:"translate(2,-1.5)"},f)];
 L=G[0].getTotalLength();G.forEach(function(p){p.style.strokeDasharray=L});
 var old=$("mk");old.innerHTML="";Nn=[];
 J.forEach(function(s,i){var p=pts[i+1],lo=0,hi=L;for(var k=0;k<26;k++){var m=(lo+hi)/2;G[0].getPointAtLength(m).y<p[1]?lo=m:hi=m}
  var g2=mk("g",{class:"rg"});mk("circle",{cx:p[0],cy:p[1],r:11},g2);mk("circle",{cx:p[0],cy:p[1],r:2.5,fill:s.now?"var(--acc)":"var(--ink)",stroke:"none"},g2);
  [[-20,0,-7,0],[7,0,20,0],[0,-20,0,-7],[0,7,0,20]].forEach(function(q){mk("line",{x1:p[0]+q[0],y1:p[1]+q[1],x2:p[0]+q[2],y2:p[1]+q[3]},g2)});
  var el=document.createElement("button");el.className="kc "+(s.t==="edu"?"skill":s.t);el.type="button";el.style.top=(p[1]-(s.t==="proj"?60:44))+"px";
  el.style.setProperty("--r",((i%2?1:-1)*(.6+i%3*.3))+"deg");if(s.h)el.style.setProperty("--h",s.h);
  if(mob){el.style.left="56px";el.style.right="12px";el.style.width="auto"}else{el.style[i%2?"left":"right"]="3%"}
  el.innerHTML=cardHTML(s);el.onclick=function(){openM(i)};old.appendChild(el);Nn.push({l:lo,c:g2,e:el,t:s.title})});
 var b=$("go").getBoundingClientRect(),sr=S.getBoundingClientRect();rest={x:b.right-sr.left+24,y:b.top+b.height*.72-sr.top};
 tgt=cur=Math.min(cur,L);draw()}
function draw(){G.forEach(function(p){p.style.strokeDashoffset=L-cur});var pt=G[0].getPointAtLength(cur),k=Math.min(1,cur/90);k=k*k*(3-2*k);
 var x=rest.x+(pt.x-rest.x)*k,y=rest.y+(pt.y-rest.y)*k;$("pn").style.transform="translate("+x+"px,"+y+"px)";$("pn").classList.toggle("idle",cur<2);
 var kk=-1;Nn.forEach(function(n,i){var on=cur>=n.l-6;n.c.classList.toggle("on",on);n.e.classList.toggle("on",on);if(on)kk=i});
 if(kk!==idx){idx=kk;$("pl").textContent=kk<0?"Open to work":pad(kk+1)+" / "+pad(Nn.length)+" · "+Nn[kk].t;$("ch").textContent=kk<0?"Scroll to begin":"Chapter "+pad(kk+1)+" — "+Nn[kk].t}
 $("bar").style.width=(cur/L*100)+"%"}
function sc(){var r=S.getBoundingClientRect();tgt=Math.max(0,Math.min(L,(innerHeight*.6-r.top)*(L/(H-innerHeight*.2))))}
function loop(){var df=tgt-cur,sp=0;if(Math.abs(df)>.4){var st=df*.14;cur+=st;sp=Math.abs(st);draw()}LV.s=Math.min(1,sp/9);mix();requestAnimationFrame(loop)}
function startJourney(){audio();tap();var top=S.getBoundingClientRect().top+scrollY;scrollTo({top:top-innerHeight*.5,behavior:"smooth"})}
$("go").onclick=startJourney;
addEventListener("scroll",sc,{passive:true});var rt,lw=innerWidth;
addEventListener("resize",function(){clearTimeout(rt);rt=setTimeout(function(){if(innerWidth!==lw){lw=innerWidth;build();sc();dsize()}},150)});

/* ---------- modals ---------- */
var mo=$("mo");
function mExp(j,i){return'<div class="m-exp"><i class="hole h1"></i><i class="hole h2"></i><i class="hole h3"></i>'+(j.now?'<div class="stp">ACTIVE</div>':'')+'<small>WORK ORDER № '+pad(i+1)+'</small><h2>'+j.title+'</h2><div class="co">'+j.co+'</div><div class="meta"><span>'+j.when+'</span><span>'+j.place+'</span></div><ul>'+j.pts.map(function(p){return"<li>"+p+"</li>"}).join("")+'</ul><div class="tg">'+tags(j.tech)+'</div></div>'}
function mProj(j){return'<div class="m-proj" style="--h:'+j.h+'"><div class="wbar"><i></i><i></i><i></i><span>'+j.url+'</span></div><div class="shot"></div><div class="pb"><small>'+j.tag.toUpperCase()+'</small><h2>'+j.title+'</h2><p>'+j.long+'</p><div class="stats">'+j.stats.map(function(s){return"<div><b>"+s[1]+"</b><span>"+s[0]+"</span></div>"}).join("")+'</div><div class="tg">'+tags(j.tech)+'</div>'+j.links.map(function(l,k){return'<a class="btn'+(k?" o":"")+'" target="_blank" rel="noopener" href="'+l[1]+'">'+l[0]+' ↗</a>'}).join("")+'</div></div>'}
function mSkill(j){var d=0;return'<div class="m-skill"><small>SKETCHBOOK · THE TOOLKIT</small><h2>'+j.title+'</h2>'+j.groups.map(function(g){return'<h4>'+g[0]+'</h4><div class="cl">'+g[1].map(function(s){return'<i style="--d:'+(d++)+'">'+s+'</i>'}).join("")+'</div>'}).join("")+'</div>'}
function mEdu(j){return'<div class="m-skill"><small>SKETCHBOOK · FOUNDATION</small><h2>'+j.title+'</h2>'+j.entries.map(function(e){return'<div class="ed"><small>'+e[0].toUpperCase()+'</small><h4>'+e[1]+'</h4><p>'+e[2]+'</p></div>'}).join("")+'</div>'}
function openM(i){var j=J[i];audio();tap();$("mc").innerHTML=j.t==="exp"?mExp(j,i):j.t==="proj"?mProj(j):j.t==="edu"?mEdu(j):mSkill(j);$("shx").scrollTop=0;void $("mc").offsetWidth;mo.classList.add("o");document.body.classList.add("lk")}
function closeM(){if(!mo.classList.contains("o"))return;mo.classList.remove("o");if(!inside)document.body.classList.remove("lk")}
$("xx").onclick=closeM;mo.onclick=function(e){if(e.target===mo)closeM()};
addEventListener("keydown",function(e){if(e.key==="Escape"){if(mo.classList.contains("o"))closeM();else leave()}});

/* ---------- contact letter ---------- */
var air=$("air");
$("lt").onsubmit=function(e){e.preventDefault();var m=$("msg").value.trim();if(!m){$("msg").focus();$("msg").placeholder="Write something first :)";return}
 audio();thunk();air.classList.add("fold");
 setTimeout(function(){whoosh();air.classList.add("fly")},1250);
 setTimeout(function(){air.classList.add("done");
  var body=m+"\n\n— "+($("fr").value||"")+" ("+($("fe").value||"")+")";location.href="mailto:"+CFG.email+"?subject="+encodeURIComponent("Hello from your portfolio")+"&body="+encodeURIComponent(body)},2500)};
$("again").onclick=function(){air.classList.remove("fold","fly","done");$("msg").value=""};

/* ---------- footer: giant name + doodle wall ---------- */
var dd=$("dd"),dx=dd.getContext("2d"),down=false,lx=0,ly=0;
function dcol(){return curTheme()==="light"?"26,27,30":"229,226,214"}
function dsize(){var r=$("ft").getBoundingClientRect(),dp=Math.min(2,devicePixelRatio||1),img=null;try{img=dd.width?dx.getImageData(0,0,dd.width,dd.height):null}catch(e){}
 dd.width=r.width*dp;dd.height=r.height*dp;dx.setTransform(dp,0,0,dp,0,0);dx.lineCap="round";if(img)dx.putImageData(img,0,0)}
function pos(e){var r=dd.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]}
dd.addEventListener("pointerdown",function(e){audio();down=true;var p=pos(e);lx=p[0];ly=p[1];try{dd.setPointerCapture(e.pointerId)}catch(x){}});
addEventListener("pointerup",function(){down=false});
dd.addEventListener("pointermove",function(e){if(!down)return;var p=pos(e),sp=Math.hypot(p[0]-lx,p[1]-ly),c=dcol();
 for(var k=0;k<3;k++){dx.strokeStyle="rgba("+c+","+(k?.22:.7)+")";dx.lineWidth=k?.8:1.6;dx.beginPath();dx.moveTo(lx+(k?Math.random()*2-1:0),ly+(k?Math.random()*2-1:0));dx.lineTo(p[0]+(k?Math.random()*2-1:0),p[1]+(k?Math.random()*2-1:0));dx.stroke()}
 LV.f=Math.max(LV.f,Math.min(1,sp/14));lx=p[0];ly=p[1]});
$("er").onclick=function(){dx.clearRect(0,0,dd.width,dd.height);tap()};
$("fTop").onclick=function(e){e.preventDefault();scrollTo({top:0,behavior:"smooth"})};
dsize();
if("IntersectionObserver"in window){new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){$("gi").classList.add("in");$("sw").classList.add("in")}})},{threshold:.25}).observe($("gi"))}else{$("gi").classList.add("in");$("sw").classList.add("in")}

/* ---------- boot ---------- */
build();sc();loop();
function loadAssets(){
 return loadList(["sketch.jpg","sketch.jpeg","sketch.png"]).then(function(im){
  if(im){SK.mode="sketch";SK.img=im;return}
  var s=null;try{s=localStorage.getItem("face")}catch(e){}
  return loadList(s?[s]:["me.jpg","me.jpeg","me.png"]).then(function(p){faceImg=p;SK.mode=p?"photo":"fallback"})})}
loadAssets().then(function(){initSketch();if(inside&&!sk.run&&!sk.done)playSketch()});
addEventListener("load",function(){build();sc();dsize()});
