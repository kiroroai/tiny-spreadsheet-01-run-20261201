import{readdirSync as a,readFileSync as b,writeFileSync as c,mkdirSync as d}from'node:fs'
import{join as e}from'node:path'
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output',F=Math.floor,T=Math.trunc
const R=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y
const X=v=>v&&typeof v=='object'&&typeof v.e=='string'
function P(s){const t=[];R.lastIndex=0;let m;while(R.lastIndex<s.length&&(m=R.exec(s)))t.push(m);let i=0
const o=v=>{const q=t[i];return q!==undefined&&q[5]===v}
const B=(n,p)=>()=>{let a=n();for(;;){const q=t[i];if(q===undefined||!p.includes(q[5]))return a;const w=t[i++][5];a=['b',w,a,n()]}}
const G=()=>{const q=t[i++]
if(q[1]!==undefined)return['v',+q[1]]
if(q[2]!==undefined)return['v',q[2].slice(1,-1).replaceAll('""','"')]
if(q[3]!==undefined){const[p,r]=q[3].replaceAll('$','').split(':'),A=p.charCodeAt(0)-64,a=+p.slice(1);if(r===undefined)return['c',A,a];const y=r.charCodeAt(0)-64,v=+r.slice(1);return['r',Math.min(A,y),Math.min(a,v),Math.max(A,y),Math.max(a,v)]}
if(q[4]!==undefined){const w=q[4].toUpperCase();if(o('(')){i++;const a=[];if(!o(')')){a.push(C());while(o(',')){i++;a.push(C())}}i++;return['f',w,a]}
if(w==='TRUE')return['v',true];if(w==='FALSE')return['v',false];return['n',w]}
const e=C();i++;return e}
const U=()=>{if(o('-')||o('+')){const q=t[i++][5];return['u',q,U()]}return G()}
const Y=()=>{let a=U();while(o('%')){i++;a=['p',a]}return a}
const A=B(Y,['^']),S=B(A,['*','/']),D=B(S,['+','-']),E=B(D,['&']),C=B(E,['=','<>','<','>','<=','>='])
return C()}
const H=(y,m,d)=>{y-=m<=2?1:0;const e=F(y/400),q=y-e*400;return e*146097+q*365+F(q/4)-F(q/100)+F((153*(m+(m>2?-3:9))+2)/5)+d-1-719468}
const L=z=>{z+=719468;const e=F(z/146097),q=z-e*146097,w=F((q-F(q/1460)+F(q/36524)-F(q/146096))/365);const v=q-(365*w+F(w/4)-F(w/100)),p=F((5*v+2)/153),m=p+(p<10?3:-9);return[w+e*400+(m<=2?1:0),m,v-F((153*p+2)/5)+1]}
const N=H(1899,12,30)
function W(w){const A=new Map(),Z=[];for(const l of w.split('\n')){if(!l)continue;const q=l.indexOf('\t'),f=l.slice(0,q),s=l.slice(q+1),c=f.charCodeAt(0)-64,r=+f.slice(1),x={c,r};if(s[0]==='='){x.a=P(s.slice(1));Z.push(f)}else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;A.set(r*32+c,x)}
const Y=[...A.values()].filter(x=>x.a!==undefined),D=new Map()
for(const f of Y){const o=new Set(),k=n=>{if(n[0]==='c'){const g=A.get(n[2]*32+n[1]);if(g!==undefined&&g.a!==undefined)o.add(g)}else if(n[0]==='r'){for(const g of Y)if(g.c>=n[1]&&g.c<=n[3]&&g.r>=n[2]&&g.r<=n[4])o.add(g)}else if(n[0]==='b'){k(n[2]);k(n[3])}else if(n[0]==='u')k(n[2]);else if(n[0]==='p')k(n[1]);else if(n[0]==='f')for(const a of n[2])k(a)};k(f.a);D.set(f,o)}
const G=new Set();{let n=0;const a=new Map(),b=new Map(),s=[],p=new Set();const v=q=>{a.set(q,n);b.set(q,n);n++;s.push(q);p.add(q);for(const w of D.get(q)){if(!a.has(w)){v(w);b.set(q,Math.min(b.get(q),b.get(w)))}else if(p.has(w))b.set(q,Math.min(b.get(q),a.get(w)))}if(b.get(q)===a.get(q)){const c=[];let w;do{w=s.pop();p.delete(w);c.push(w)}while(w!==q);if(c.length>1||D.get(q).has(q))for(const x of c)G.add(x)}};for(const f of Y)if(!a.has(f))v(f)}
const j=c=>({e:c}),g=x=>Number.isFinite(x)?x:j('#NUM!'),h=v=>v===null?0:v===undefined?j('#VALUE!'):v
const z=(c,r)=>{const x=A.get(r*32+c);if(x===undefined)return null;if(x.a===undefined)return x.v;if(G.has(x))return j('#CIRC!');if(x.v===undefined)x.v=h(ev(x.a));return x.v}
const S=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/
const u=v=>{if(typeof v=='number')return v;if(v===null)return 0;if(X(v))return v;if(typeof v=='boolean')return v?1:0;const m=S.exec(v);if(m===null)return j('#VALUE!');return m[2]==='%'?+m[1]/100:+m[1]}
const t=v=>{if(typeof v=='string')return v;if(v===null)return'';if(X(v))return v;if(typeof v=='boolean')return v?'TRUE':'FALSE';return v===0?'0':String(Number(v.toPrecision(15)))}
const B=v=>{if(typeof v=='boolean')return v;if(X(v))return v;if(v===null)return false;if(typeof v=='number')return v!==0;const y=v.toUpperCase();if(y==='TRUE')return true;if(y==='FALSE')return false;return j('#VALUE!')}
const K=v=>typeof v=='number'?0:typeof v=='string'?1:2
const E=(a,b)=>{if(a===null||b===null){if(a===null&&b===null)return 0;if(a===null)a=typeof b=='number'?0:typeof b=='string'?'':false;else b=typeof a=='number'?0:typeof a=='string'?'':false}const r=K(a),q=K(b);if(r!==q)return r<q?-1:1;if(r===1){const x=a.toLowerCase(),y=b.toLowerCase();return x<y?-1:x>y?1:0}return a<b?-1:a>b?1:0}
const rc=n=>n[0]==='r'?n:n[0]==='c'?['r',n[1],n[2],n[1],n[2]]:null
const cl=q=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)o.push(z(c,r));return o}
const nm=as=>{const o=[];for(const a of as){const q=rc(a);if(q!==null){for(const v of cl(q)){if(X(v))return v;if(typeof v=='number')o.push(v)}}else{const v=u(ev(a));if(X(v))return v;o.push(v)}}return o}
const lk=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x===null||X(x)||K(x)!==K(v))continue;const o=E(x,v);if(t===0){if(o===0)return k}else if(t===1?o<=0:o>=0)f=k;else break}return f}
const wh=v=>X(v)?v:T(v),ct=(a,lo,hi)=>a.length>=lo&&a.length<=hi
const Fn={
SUM:a=>{const x=nm(a);if(X(x))return x;let s=0;for(const v of x)s+=v;return g(s)},
AVERAGE:a=>{const x=nm(a);if(X(x))return x;if(x.length===0)return j('#DIV/0!');let s=0;for(const v of x)s+=v;return g(s/x.length)},
MIN:a=>{const x=nm(a);if(X(x))return x;let m=x.length===0?0:x[0];for(const v of x)if(v<m)m=v;return m},
MAX:a=>{const x=nm(a);if(X(x))return x;let m=x.length===0?0:x[0];for(const v of x)if(v>m)m=v;return m},
COUNT:a=>{let n=0;for(const t of a){const q=rc(t);if(q!==null){for(const v of cl(q))if(typeof v=='number')n++;continue}const v=ev(t);if(typeof v=='number')n++;else if(typeof v=='boolean'||(typeof v=='string'&&!X(u(v))))n++}return n},
IF:a=>{if(!ct(a,2,3))return j('#VALUE!');const c=B(ev(a[0]));if(X(c))return c;if(c)return ev(a[1]);return a.length===3?ev(a[2]):false},
VLOOKUP:a=>{if(!ct(a,3,4))return j('#VALUE!');const v=ev(a[0]);if(X(v))return v;if(v===null)return j('#N/A');const q=rc(a[1]);if(q===null)return j('#VALUE!');const c=wh(u(ev(a[2])));if(X(c))return c;const p=a.length===4?B(ev(a[3])):true;if(X(p))return p;if(c<1)return j('#VALUE!');if(c>q[3]-q[1]+1)return j('#REF!');const k=lk(v,cl(['r',q[1],q[2],q[1],q[4]]),p?1:0);if(k<0)return j('#N/A');return z(q[1]+c-1,q[2]+k)},
INDEX:a=>{if(!ct(a,2,3))return j('#VALUE!');const q=rc(a[0]);if(q===null)return j('#VALUE!');let r=wh(u(ev(a[1])));if(X(r))return r;let c=1;if(a.length===3){c=wh(u(ev(a[2])));if(X(c))return c}else if(q[2]===q[4]&&q[3]>q[1]){c=r;r=1}if(r<1||c<1)return j('#VALUE!');if(r>q[4]-q[2]+1||c>q[3]-q[1]+1)return j('#REF!');return z(q[1]+c-1,q[2]+r-1)},
MATCH:a=>{if(!ct(a,2,3))return j('#VALUE!');const v=ev(a[0]);if(X(v))return v;if(v===null)return j('#N/A');const q=rc(a[1]);if(q===null)return j('#VALUE!');let t=1;if(a.length===3){t=wh(u(ev(a[2])));if(X(t))return t;t=Math.sign(t)}if(q[2]!==q[4]&&q[1]!==q[3])return j('#N/A');const k=lk(v,cl(q),t);return k<0?j('#N/A'):k+1},
CONCAT:a=>{let s='';for(const q of a){const r=rc(q);for(const v of r!==null?cl(r):[ev(q)]){const x=t(v);if(X(x))return x;s+=x}}return s},
LEFT:a=>sd(a,1),RIGHT:a=>sd(a,0),
LEN:a=>{if(!ct(a,1,1))return j('#VALUE!');const y=t(ev(a[0]));return X(y)?y:y.length},
DATE:a=>{if(!ct(a,3,3))return j('#VALUE!');const p=[];for(const t of a){const x=wh(u(ev(t)));if(X(x))return x;p.push(x)}const[y,m,d]=p;if(y<1900||y>9999)return j('#NUM!');const mo=y*12+(m-1),yy=F(mo/12),s=H(yy,mo-yy*12+1,1)+(d-1)-N;if(s<61||s>2958465)return j('#NUM!');return s},
YEAR:a=>pt(a,0),MONTH:a=>pt(a,1),DAY:a=>pt(a,2)}
function sd(a,left){if(!ct(a,1,2))return j('#VALUE!');const y=t(ev(a[0]));if(X(y))return y;const n=a.length===2?wh(u(ev(a[1]))):1;if(X(n))return n;if(n<0)return j('#VALUE!');return left?y.slice(0,n):n===0?'':y.slice(-n)}
function pt(a,k){if(!ct(a,1,1))return j('#VALUE!');let n=u(ev(a[0]));if(X(n))return n;n=F(n);if(n<61||n>2958465)return j('#NUM!');return L(n+N)[k]}
function bn(op,A,B){const a=ev(A);if(op==='&'){const s=t(a);if(X(s))return s;const y=t(ev(B));return X(y)?y:s+y}if(op==='='||op==='<>'||op==='<'||op==='>'||op==='<='||op==='>='){if(X(a))return a;const b=ev(B);if(X(b))return b;const o=E(a,b);return op==='='?o===0:op==='<>'?o!==0:op==='<'?o<0:op==='>'?o>0:op==='<='?o<=0:o>=0}const x=u(a);if(X(x))return x;const y=u(ev(B));if(X(y))return y;if(op==='+')return g(x+y);if(op==='-')return g(x-y);if(op==='*')return g(x*y);if(op==='/')return y===0?j('#DIV/0!'):g(x/y);if(x===0&&y===0)return j('#NUM!');if(x===0&&y<0)return j('#DIV/0!');const p=Math.pow(x,y);return Number.isNaN(p)?j('#NUM!'):g(p)}
function ev(n){switch(n[0]){case 'v':return n[1];case 'c':return z(n[1],n[2]);case 'r':return j('#VALUE!');case 'n':return j('#NAME?');case 'u':{if(n[1]==='+')return ev(n[2]);const x=u(ev(n[2]));return X(x)?x:x===0?0:-x}case 'p':{const x=u(ev(n[1]));return X(x)?x:x/100}case 'f':{const f=Fn[n[1]];return f===undefined?j('#NAME?'):f(n[2])}case 'b':return bn(n[1],n[2],n[3])}}
const fm=v=>X(v)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):v===null?'0':String(v===0?0:v)
return Z.map(f=>f+'\t'+fm(z(f.charCodeAt(0)-64,+f.slice(1)))+'\n').join('')}
for(const id of a(I).sort()){d(e(O,id),{recursive:true});c(e(O,id,'values.txt'),W(b(e(I,id,'workbook.txt'),'utf8')))}
