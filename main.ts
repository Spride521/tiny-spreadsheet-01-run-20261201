import fs from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env,R=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d?\d?(?::\$?[A-Z]\$?[1-9]\d?\d?)?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y,q=s=>[s.charCodeAt()-64,+s.slice(1)],eV={e:'#VALUE!'},eD={e:'#DIV/0!'},eR={e:'#REF!'},eN={e:'#N/A'},eU={e:'#NUM!'},eA={e:'#NAME?'},eC={e:'#CIRC!'};
let NM,m;
function P(s){
 R.lastIndex=0;NM=[];
 let t=R.exec(s);
 const nx=()=>t=t&&R.exec(s),op=v=>t&&t[5]===v;
 const PR={'+':3,'-':3,'*':4,'/':4,'^':5,'&':2,'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1};
 const E=p=>{
  let a;
  const x=t;nx();
  if(x[5]==='-'||x[5]==='+')a=['u',x[5],E(7)];
  else if(x[1])a=['l',+x[1]];
  else if(x[2])a=['l',x[2].slice(1,-1).replaceAll('""','"')];
  else if(x[3]){const y=x[3].replaceAll('$','').split(':'),b=q(y[0]),c=q(y[1]||y[0]);a=['g',b[0],b[1],c[0],c[1]];NM.push(a)}
  else if(x[4]){const w=x[4].toUpperCase();
   if(op('(')){nx();const z=[];if(!op(')'))do{z.push(E(0))}while(op(',')&&nx());nx();a=['f',w,z]}
   else a=w==='TRUE'||w==='FALSE'?['l',w==='TRUE']:['n',w];}
  else{a=E(0);nx()}
  while(t){
   if(op('%')){nx();a=['b','/',a,['l',100]];continue}
   const o=t[5],k=PR[o];
   if(k===undefined||k<p)break;
   nx();a=['b',o,a,E(k+1)];
  }
  return a;
 };
 return E(0);
}
function wb(text){
 const C=new Map(),Y=[];
 for(const w of text.split('\n')){
  if(!w)continue;
  const[f,s]=w.split('\t'),c=f.charCodeAt()-64,r=+f.slice(1),x=s[0]==='='?{k:f,c,r,f:1,a:P(s.slice(1)),n:NM}:{k:f,c,r,v:s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s};
  if(s[0]==='=')Y.push(x);
  C.set(r*32+c,x);
 }
 const A=[...C.values()].filter(x=>x.f),D=new Map();
 for(const f of A)D.set(f,A.filter(g=>f.n.some(n=>g.c>=n[1]&&g.c<=n[3]&&g.r>=n[2]&&g.r<=n[4])));
 const K=new Set();
 for(const f of A){const S=new Set([f]),cy=x=>D.get(x).some(w=>w===f||!S.has(w)&&(S.add(w),cy(w)));if(cy(f))K.add(f)}
 const E=v=>v?.e!==undefined,J=x=>isFinite(x)?x:eU,N=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/,T=v=>typeof v==='number'?v:v===null?0:E(v)?v:typeof v==='boolean'?+v:(m=N.exec(v))?m[2]?m[1]/100:+m[1]:eV,S=v=>typeof v==='string'?v:v===null?'':E(v)?v:typeof v==='boolean'?v?'TRUE':'FALSE':String(+v.toPrecision(15)),B=v=>typeof v==='boolean'?v:E(v)?v:v===null?false:typeof v==='number'?v!==0:({TRUE:true,FALSE:false})[v.toUpperCase()]??eV,G=v=>'nsb'.indexOf((typeof v)[0]);
 const H=(a,b)=>{
  a??=[0,'',false][G(b)];
  b??=[0,'',false][G(a)];
  const x=G(a),y=G(b);
  if(x!==y)return 1-2*(x<y);
  if(x===1){const l=a.toLowerCase(),j=b.toLowerCase();return(l>j)-(l<j)}
  return(a>b)-(a<b);
 };
 const V=(c,r)=>{const x=C.get(r*32+c);if(!x||!x.f)return x?x.v:null;if(K.has(x))return eC;return x.v??=ev(x.a)??0};
 const W=n=>{const o=[],q=n.slice(1);for(let r=q[1],c;r<=q[3];r++)for(c=q[0];c<=q[2];c++)o.push(V(c,r));return o},U=a=>{const o=[];for(const n of a){if(n[0]==='g')for(const v of W(n)){if(E(v))return v;typeof v==='number'&&o.push(v)}else{const v=T(ev(n));if(E(v))return v;o.push(v)}}return o},L=(v,l,t)=>{let f=-1;for(const k in l){const x=l[k];if(x===null||E(x)||G(x)!==G(v))continue;const o=H(x,v);if(t===0){if(o===0)return+k}else if(t===1?o<=0:o>=0)f=+k;else break}return f},M=v=>E(v)?v:Math.trunc(v),C2=x=>M(T(ev(x))),$=x=>x.reduce((s,y)=>s+y,0);
 const FN={
  SUM:a=>{const x=U(a);return E(x)?x:J($(x))},
  AVERAGE:a=>{const x=U(a);if(E(x))return x;return x.length?J($(x)/x.length):eD},
  MIN:a=>{const x=U(a);return E(x)?x:x.length?J(Math.min(...x)):0},
  MAX:a=>{const x=U(a);return E(x)?x:x.length?J(Math.max(...x)):0},
  COUNT:a=>{let n=0;for(const x of a){if(x[0]==='g'){for(const v of W(x))if(typeof v==='number')n++}else{const v=ev(x);n+=v!==null&&!E(T(v))?1:0}}return n},
  IF:a=>{const c=B(ev(a[0]));if(E(c))return c;return c?ev(a[1]):a.length===3?ev(a[2]):false},
  VLOOKUP:a=>{
   const v=ev(a[0]);if(E(v))return v;if(v===null)return eN;
   if(!a[1]||a[1][0]!=='g')return eV;
   const q=a[1].slice(1),c=C2(a[2]);if(E(c))return c;
   const p=a.length===4?B(ev(a[3])):true;if(E(p))return p;
   if(c<1)return eV;
   if(c>q[2]-q[0]+1)return eR;
   const k=L(v,W(['g',q[0],q[1],q[0],q[3]]),p?1:0);
   return k<0?eN:V(q[0]+c-1,q[1]+k);
  },
  INDEX:a=>{
   if(!a[0]||a[0][0]!=='g')return eV;
   const q=a[0].slice(1);
   let r=C2(a[1]);if(E(r))return r;
   let c=1;
   if(a.length===3){c=C2(a[2]);if(E(c))return c}
   else if(q[1]===q[3]&&q[2]>q[0]){c=r;r=1}
   if(r<1||c<1)return eV;
   if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return eR;
   return V(q[0]+c-1,q[1]+r-1);
  },
  MATCH:a=>{
   const v=ev(a[0]);if(E(v))return v;if(v===null)return eN;
   if(!a[1]||a[1][0]!=='g')return eV;
   const q=a[1].slice(1);
   let t=1;
   if(a.length===3){t=C2(a[2]);if(E(t))return t;t=Math.sign(t)}
   if(q[1]!==q[3]&&q[0]!==q[2])return eN;
   const k=L(v,W(a[1]),t);
   return k<0?eN:k+1;
  },
  CONCAT:a=>{let s='';for(const x of a)for(const v of x[0]==='g'?W(x):[ev(x)]){const t=S(v);if(E(t))return t;s+=t}return s},
  LEFT:a=>sd(a,1),
  RIGHT:a=>sd(a,0),
  LEN:a=>{const t=S(ev(a[0]));return E(t)?t:t.length},
  DATE:a=>{
   const p=a.map(C2),e=p.find(E);if(e)return e;
   if(p[0]<1900||p[0]>9999)return eU;
   const s=(Date.UTC(p[0],p[1]-1,p[2])+2209161600000)/864e5;
   return s!==s||s<61||s>2958465?eU:s;
  },
  YEAR:a=>pt(a,0),
  MONTH:a=>pt(a,1),
  DAY:a=>pt(a,2),
 };
 const sd=(a,l)=>{
  const t=S(ev(a[0]));if(E(t))return t;
  const n=a.length===2?C2(a[1]):1;if(E(n))return n;
  if(n<0)return eV;
  return l?t.slice(0,n):n===0?'':t.slice(-n);
 };
 const pt=(a,k)=>{
  let n=T(ev(a[0]));if(E(n))return n;
  n=Math.floor(n);
  if(n<61||n>2958465)return eU;
  const d=new Date(864e5*n-2209161600000);
  return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];
 };
 const ev=n=>{
  if(!n)return eV;
  const k=n[0];
  if(k==='l')return n[1];
  if(k==='g')return n[1]===n[3]&&n[2]===n[4]?V(n[1],n[2]):eV;
  if(k==='n')return eA;
  if(k==='u'){const v=ev(n[2]);if(n[1]==='+')return v;const x=T(v);return E(x)?x:-x||0}
  if(k==='f'){const f=FN[n[1]];return f===undefined?eA:f(n[2])}
  return bn(n[1],ev(n[2]),ev(n[3]));
 };
 const bn=(op,a,b)=>{
  if(op==='&'){const s=S(a);if(E(s))return s;const t=S(b);return E(t)?t:s+t}
  if('=<>'.includes(op[0])){if(E(a))return a;if(E(b))return b;const o=H(a,b);return op==='<>'?o!==0:o===0?op!=='<'&&op!=='>':o<0?op[0]==='<':op[0]==='>'}
  const x=T(a);if(E(x))return x;
  const y=T(b);if(E(y))return y;
  if(op==='/')return y===0?eD:J(x/y);
  if(op==='^'){if(x===0)return y===0?eU:y<0?eD:0;const p=x**y;return p!==p?eU:J(p)}
  return J(op==='+'?x+y:op==='-'?x-y:x*y);
 };
 const fm=v=>E(v)?v.e:typeof v==='boolean'?(v?'TRUE':'FALSE'):typeof v==='string'?JSON.stringify(v):''+(v||0);
 return Y.map(x=>x.k+'\t'+fm(V(x.c,x.r))+'\n').join('');
}
for(const d of fs.readdirSync(I)){const p=O+'/'+d;fs.mkdirSync(p);fs.writeFileSync(p+'/values.txt',wb(fs.readFileSync(I+'/'+d+'/workbook.txt','utf8')))}
