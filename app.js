/*! © 2026 LORD VERIFY • All rights reserved. See NOTICE.txt. */
'use strict';
const $=id=>document.getElementById(id),pr='https://github.com/PrefectHQ/prefect/pull/24420',src='https://gist.github.com/karpathy/8627fe009c40f57531cb18360106ce95/2d7d2d2c9b32b27282bb572ca72224f5c3d5c120/microgpt.py';
let ar=navigator.language.startsWith('ar'),data,secs;
const t=(en,arab)=>ar?arab:en,lines=()=>$('mode').selectedIndex===2;
function reset(){$('result').hidden=true;$('msg').textContent='';data=null;
$('numBox').hidden=!lines();$('hint').textContent=lines()?t('Use a GitHub .py file or Gist with a full commit ID. Counts blank lines and comments. UTF-8, up to 512 KiB.','ضع رابط ملف ‎.py أو Gist بإصدار ثابت كامل. نعدّ التعليقات والأسطر الفارغة. الحد 512 كيلوبايت بترميز UTF-8.'):t('Paste a pull request URL ending in /pull/123. Closed does not always mean merged.','ضع رابط طلب دمج ينتهي مثل ‎/pull/123. إغلاق الطلب لا يعني بالضرورة دمجه.')}
function translate(){document.documentElement.lang=t('en','ar');document.documentElement.dir=t('ltr','rtl');$('lang').textContent=t('العربية','English');document.querySelectorAll('[data-t]').forEach(e=>e.textContent=e.dataset.t.split('|')[+ar]);reset()}
$('lang').onclick=()=>{ar=!ar;translate()};$('url').value=pr;translate();
$('example').onclick=()=>{$('url').value=lines()?src:pr;$('num').value=243;reset()};
$('mode').onchange=()=>{if([pr,src].includes($('url').value))$('url').value=lines()?src:pr;reset()};
$('url').oninput=$('num').oninput=reset;
function stop(msg){throw new Error(msg)}
function parse(u,file){
const invalid=t('Use a public pull request URL.','استخدم رابط طلب دمج عام.'),bad=t('Use a pinned GitHub or Gist .py link with a 40-character revision.','استخدم رابط ملف بايثون مع معرّف إصدار ثابت من 40 خانة.');
if(u.length>600||/\/\.{1,2}\/|\/\/.*\/\//.test(u))stop(file?bad:invalid);
let m;if(!file){m=u.match(/^https:\/\/github\.com\/([a-zA-Z0-9_-]+\/[a-zA-Z0-9_.-]+)\/pull\/([1-9]\d{0,12})$/);if(!m)stop(invalid);return 'https://api.github.com/repos/'+m[1]+'/pulls/'+m[2]}
m=u.match(/^https:\/\/github\.com\/([\w-]+\/[\w.-]+)\/blob\/([a-f0-9]{40})\/([\w./-]+\.py)$/);if(m)return 'https://raw.githubusercontent.com/'+m.slice(1).join('/');
m=u.match(/^https:\/\/gist\.github\.com\/([\w-]+\/[a-f0-9]{32})\/([a-f0-9]{40})\/([\w-]+\.py)$/);if(m)return 'https://gist.githubusercontent.com/'+m[1]+'/raw/'+m[2]+'/'+m[3];stop(bad)}
function checkAccess(r){
 if(r.status===403||r.status===429){
  const reset=Number(r.headers.get('X-RateLimit-Reset'));
  const timed=r.headers.get('X-RateLimit-Remaining')==='0'&&reset*1000>Date.now()&&reset<1e11;
  stop('GitHub HTTP '+r.status+' · '+(timed?
   t('Rate limit reached. Retry after ','بلغت حد الطلبات. أعد المحاولة بعد ')+new Date(reset*1000).toLocaleString():
   t('Access or request limit. Retry later.','تعذّر الوصول أو بلغت حد الطلبات. أعد المحاولة لاحقًا.')));
 }
}
async function get(url,limit,signal){
let r=await fetch(url,{credentials:'omit',cache:'no-store',redirect:'error',signal});checkAccess(r);if(r.status!==200)stop('GitHub HTTP '+r.status+' · '+t('Check public access or request limits.','تحقق من إتاحة الرابط أو حدود الطلبات.'));
const mime=(r.headers.get('Content-Type')||'').split(';')[0].trim().toLowerCase()
if(limit===524288?mime!=='text/plain':mime!=='application/json')stop(t('Unexpected response type.','نوع الاستجابة غير متوقع.'))
return readLimited(r,limit)
}
async function readLimited(r,limit){
if(!r.body)stop(t('Empty response.','استجابة فارغة.'));
let reader=r.body.getReader(),arr=[],len=0;
while(true){let {done,value}=await reader.read();if(done)break;len+=value.length;if(len>limit){await reader.cancel();stop(t('Response exceeds size limit.','تجاوز الملف حد الحجم.'))}arr.push(value)}
return new Blob(arr).arrayBuffer()}
async function hashBytes(bytes){
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
}
async function confirmMerge(endpoint,merged,signal){
 const url=endpoint+'/merge';
 const response=await fetch(url,{credentials:'omit',cache:'no-store',redirect:'error',signal});
 checkAccess(response);
 const status=response.status;
 if(status!==(merged?204:404)){
  stop(t('GitHub merge check disagreed or was unavailable.','اختلفت نتيجة فحص الدمج أو تعذّر إتمامه.')+' HTTP '+status);
 }
 const proof={mergeCheckURL:url,mergeCheckStatus:status};
 if(status===404){
  // A generic 404 can also mean the resource is no longer accessible.
  const ambiguous=t('Cannot distinguish this response from an access error.','تعذّر تمييز هذه الاستجابة عن خطأ في الوصول.');
  const type=(response.headers.get('Content-Type')||'').split(';')[0].trim().toLowerCase();
  if(type!=='application/json')stop(ambiguous);
  const bytes=await readLimited(response,16384);
  let err;
  try{err=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))}catch{stop(ambiguous)}
  if(err?.message!=='Not Found'||String(err.status)!=='404'||
     err.documentation_url!=='https://docs.github.com/rest/pulls/pulls#check-if-a-pull-request-has-been-merged')stop(ambiguous);
  proof.mergeCheckBodySHA256=await hashBytes(bytes);
 }
 return proof;
}
function validPR(j,u){
 if(typeof j?.url!=='string'||j.url.toLowerCase()!==parse(u,false).toLowerCase()||
    !Object.hasOwn(j,'created_at')||!Object.hasOwn(j,'closed_at'))return false;
 if(!j||typeof j.html_url!=='string'||j.html_url.toLowerCase()!==u.toLowerCase()||!Number.isSafeInteger(j.number)||!u.endsWith('/'+j.number)||typeof j.merged!=='boolean'||!['open','closed'].includes(j.state))return false;
 const now=Date.now();
 const stamp=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(s)&&
   Number.isFinite(Date.parse(s))&&Date.parse(s)<=now&&new Date(s).toISOString()===s.slice(0,-1)+'.000Z';
 if('created_at' in j&&!stamp(j.created_at))return false;
 if('closed_at' in j){
   if(j.state==='open'&&j.closed_at!==null)return false;
   if(j.state==='closed'&&(!stamp(j.closed_at)||('created_at' in j&&j.closed_at<j.created_at)))return false;
 }
 if(!j.merged)return j.merged_at===null;
 return j.state==='closed'&&stamp(j.merged_at)&&(!('created_at' in j)||j.created_at<=j.merged_at)&&
   (!('closed_at' in j)||j.merged_at<=j.closed_at);
}
function display(status,detail,color){$('status').textContent=status;$('detail').textContent=detail;$('result').style.setProperty('--tone',color);$('evidence').hidden=!data;$('result').hidden=false;$('result').scrollIntoView({block:'nearest'})}
$('go').onclick=async()=>{
reset();const start=performance.now(),file=lines(),u=$('url').value.trim().replace(/\/$/,''),ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),18000);
const toggle=b=>['go','url','mode','num','lang','example'].forEach(k=>$(k).disabled=b);
toggle(true);$('go').textContent=t('Checking…','جارٍ الفحص…');
try{
let endpoint=parse(u,file),expected=file?$('num').value:$('mode').selectedIndex===0;
if(file&&!/^(0|[1-9]\d{0,5})$/.test(expected))stop(t('Enter a whole number from 0 to 999999.','أدخل عددًا صحيحًا من 0 إلى 999999.'));
if(file)expected=Number(expected);
let bytes=await get(endpoint,file?524288:2097152,ctrl.signal),text=new TextDecoder('utf-8',{fatal:true}).decode(bytes),actual,mergedAt,proof={};
if(file){if(text.includes('\0'))stop(t('Binary content.','ملف ثنائي.'));text=text.replace(/\r\n?/g,'\n');actual=(text.match(/\n/g)||[]).length+Number(!!text&&!text.endsWith('\n'))}
else{let j=JSON.parse(text);if(!validPR(j,u))stop(t('Inconsistent metadata.','بيانات غير متسقة.'));
 proof=await confirmMerge(endpoint,j.merged,ctrl.signal);
 actual=j.merged;mergedAt=j.merged_at}
const match=expected===actual,at=new Date().toISOString(),fmt=v=>file?String(v):v?t('Merged','مدموج'):t('Not merged','غير مدموج');
const digest=await hashBytes(bytes);
secs=((performance.now()-start)/1000).toFixed(2);
data={product:'LORD VERIFY Web Beta 02',scope:file?'Physical lines including blanks and comments':'GitHub merge status only',u,endpoint,...proof,expected,actual,mergedAt,verdict:match?'Verified':'Contradicted',checkedUTC:at,responseSHA256:digest,requestSeconds:Number(secs)};
$('original').href=u;$('source').href=endpoint;
window.pilot?.(match?'verified':'contradicted',file,performance.now()-start,u===(file?src:pr));display(match?t('Verified','مؤكد'):t('Contradicted','متناقض'),t('Claim: ','الادعاء: ')+fmt(expected)+'\n'+t('Observed: ','النتيجة: ')+fmt(actual)+(!file?t('\nBoth GitHub checks agree.','\nاتفق فحصا GitHub.'):'')+(mergedAt?'\n'+t('Merged at: ','تاريخ الدمج: ')+mergedAt:'')+'\n'+t('Checked: ','وقت الفحص: ')+at+'\n'+t('Request: ','مدة الطلب: ')+secs+t(' s',' ثانية'),match?'#29f5c5':'#ff9487')
}catch(e){window.pilot?.('unverified',file,performance.now()-start,u===(file?src:pr));display(t('Unverified','غير محسوم'),e.constructor===Error?e.message:t('Unable to read GitHub data. Check connectivity, access or encoding.','تعذّرت قراءة البيانات. تحقق من الاتصال والإتاحة والترميز.'),'#ffce7a')}
finally{clearTimeout(timer);toggle(false);$('go').textContent=t('Verify','تحقّق الآن')}
};
$('report').onclick=()=>{if(!data)return;let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='lord-verify-'+Date.now()+'.json';a.click();window.pilot?.('export',lines(),0,data.u===(lines()?src:pr));setTimeout(()=>URL.revokeObjectURL(a.href),60000)};
$('copy').onclick=async()=>{let s=t('LORD VERIFY pilot | Manual review ___ sec | With LORD ___ sec | Would pay ___ per month | Problems ___','تجربة لورد | مراجعة يدوية ___ ثانية | مع لورد ___ ثانية | قد أدفع ___ شهريًا | ملاحظات ___');try{await navigator.clipboard.writeText(s);$('msg').textContent=t('Copied. Fill in your measurements before sending.','تم النسخ. أكمل الأرقام قبل الإرسال.')}catch{$('msg').textContent=s}};