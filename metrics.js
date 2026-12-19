/*! © 2026 LORD VERIFY • All rights reserved. See NOTICE.txt. */
'use strict';
window.pilot=(()=>{
const endpoint='https://lord-verify-pilot-metrics.zorro352.chatgpt.site/event',key='lv.web.metrics.1',box=document.getElementById('consent'),edit=document.getElementById('privacyToggle'),dry=location.search==='?test=1';
let consent=false,counted=false,old=0,now=()=>Date.now(),lock=navigator.globalPrivacyControl===true||navigator.doNotTrack==='1';
function read(){try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}}
function save(v){try{localStorage.setItem(key,JSON.stringify(v))}catch{}}
function send(e,k,c,t){
 if(!consent||lock||(!dry&&navigator.webdriver)||location.search==='?internal=1')return;
 try{fetch(endpoint+(dry?'?test=1':''),{method:'POST',mode:'cors',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',keepalive:true,body:JSON.stringify([e,k,c,t])}).catch(()=>{})}catch{}
}
function choice(yes,last,expire){
 consent=yes&&!lock;
 box.hidden=true;edit.hidden=false;
 if(!consent){save({yes:false,expire});return}
 let ch='direct';
 try{const h=new URL(document.referrer).hostname;ch=/(^|\.)(x\.com|twitter\.com|t\.co)$/.test(h)?'x':/(^|\.)github\.com$/.test(h)?'github':'other'}catch{}
 let day=Math.floor((now()+10800000)/86400000),prev=Math.floor((last+10800000)/86400000)
 if(!counted)send(!last?'first':prev!==day?'return':'visit','web',ch,0)
 counted=true;save({yes:true,last:now(),expire})
}
function change(){box.hidden=false;edit.hidden=true}
edit.onclick=change;
document.getElementById('agree').onclick=()=>choice(true,read()?.last||0,now()+2592000000)
document.getElementById('refuse').onclick=()=>choice(false,0,now()+2592000000)
const v=read();if(lock||location.search==='?internal=1'){box.hidden=edit.hidden=true}
else if(v?.expire>now())choice(v.yes,v.last||0,v.expire)
else change()
return (e,file,ms=0,example=false)=>{const x=read();if(x?.yes&&x.expire>now())send(e,(example?'example-':'')+(file?'lines':'pr'),'none',Math.max(0,Math.min(30000,Math.round(ms/100)*100)))}
})();