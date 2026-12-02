import{readdirSync as a,readFileSync as b,writeFileSync as c,mkdirSync as d}from'node:fs'
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env
const[D,V,F,M,N,U,C]=['#DIV/0!','#VALUE!','#REF!','#NAME?','#N/A','#NUM!','#CIRC!'].map(e=>({e}))
const R=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|(\w[\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/g
const X=v=>v&&v.e
function P(s){const t=[...s.matchAll(R)];let i=0
const o=v=>t[i]?.[5]===v
const G=()=>{const q=t[i++]
if(q[1])return['v',+q[1]]
if(q[2])return['v',q[2].slice(1,-1).replaceAll('""','"')]
if(q[3]){const[p,r]=q[3].replaceAll('$','').split(':'),A=p.charCodeAt(0)-64,a=+p.slice(1);if(r===undefined)return['r',A,a,A,a,1];const y=r.charCodeAt(0)-64,v=+r.slice(1);return['r',A<y?A:y,a<v?a:v,A>y?A:y,a>v?a:v]}
if(q[4]){const w=q[4].toUpperCase();if(o('(')){i++;const a=[];if(!o(')')){a.push(C());while(o(',')){i++;a.push(C())}}i++;return['f',w,a]}
return w==='TRUE'?['v',!0]:w==='FALSE'?['v',!1]:['n',w]}
const e=C();i++;return e}
const U=()=>{let a=o('-')||o('+')?['u',t[i++][5],U()]:G();while(o('%')){i++;a=['p',a]}return a}
const PR={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5}
const C=(l=1)=>{let a=U();for(;;){const q=t[i];if(q===undefined)return a;const p=PR[q[5]]||0;if(p<l)return a;i++;a=['b',q[5],a,C(p+1)]}}
return C()}
function W(w){const A={},Z=[],Y=[];for(const l of w.split('\n')){if(!l)continue;const[f,s]=l.split('\t'),c=f.charCodeAt(0)-64,r=+f.slice(1),x={c,r};if(s[0]==='='){x.a=P(s.slice(1));Z.push([c,r,f]);Y.push(x)}else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?!0:s==='FALSE'?!1:/^-?\d+(\.\d+)?$/.test(s)?+s:s;A[r*32+c]=x}
let o;const k=n=>{const t=n[0];if(t==='r'){for(const g of Y)if(g.c>=n[1]&&g.c<=n[3]&&g.r>=n[2]&&g.r<=n[4])o.add(g)}else for(const a of n)if(Array.isArray(a))typeof a[0]=='string'?k(a):a.forEach(k)}
const cyc=f=>{const v=new Set();let c=!1;const d=q=>{if(c)return;o=new Set();k(q.a);for(const w of o){if(w===f){c=!0;return}if(!v.has(w)){v.add(w);d(w)}}};d(f);return c}
for(const f of Y)if(cyc(f))f.y=!0
const g=x=>isFinite(x)?x:U;const z=(c,r)=>{const x=A[r*32+c];if(!x)return null;if(!x.a)return x.v;if(x.y)return C;if(x.v===undefined)x.v=ev(x.a)??0;return x.v}
const u=v=>X(v)?v:typeof v=='string'?(m=>m?m[2]?+m[1]/100:+m[1]:V)(/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/.exec(v)):+v
const t=v=>typeof v=='string'?v:v===null?'':X(v)?v:typeof v=='boolean'?v?'TRUE':'FALSE':v===0?'0':''+ +v.toPrecision(15)
const B=v=>typeof v=='boolean'?v:X(v)?v:v===null?!1:typeof v=='number'?v!==0:/^true$/i.test(v)?!0:/^false$/i.test(v)?!1:V
const K=v=>({n:0,s:1,b:2})[(typeof v)[0]]??2
const nz=(v,o)=>v===null?[0,'',!1][K(o)]:v
const E=(a,b)=>{a=nz(a,b);b=nz(b,a);const r=K(a)-K(b);if(r)return r;if(K(a)===1){a=a.toLowerCase();b=b.toLowerCase()}return a<b?-1:a>b?1:0}
const rc=n=>n&&n[0]==='r'?n:null
const cl=q=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)o.push(z(c,r));return o}
const nm=as=>{const o=[];for(const a of as){const q=rc(a);if(q!==null){for(const v of cl(q)){if(X(v))return v;if(typeof v=='number')o.push(v)}}else{const v=u(ev(a));if(X(v))return v;o.push(v)}}return o}
const lk=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x===null||X(x)||K(x)!==K(v))continue;const o=E(x,v);if(t===0){if(o===0)return k}else if(t===1?o<=0:o>=0)f=k;else break}return f}
const wh=v=>X(v)?v:Math.trunc(v)
const ag=(a,f)=>{const x=nm(a);return X(x)?x:f(x)}
const ex=(a,h)=>ag(a,x=>{let m=x.length?x[0]:0;for(const v of x)if(h?v>m:v<m)m=v;return m})
const vl=a=>{const v=ev(a[0]);if(X(v))return v;if(v===null)return N;const q=rc(a[1]);if(q===null)return V;return[v,q]}
const Fn={
SUM:a=>ag(a,x=>g(x.reduce((s,v)=>s+v,0))),
AVERAGE:a=>ag(a,x=>x.length?g(x.reduce((s,v)=>s+v,0)/x.length):D),
MIN:a=>ex(a,0),MAX:a=>ex(a,1),
COUNT:a=>{let n=0;for(const t of a){const q=rc(t);if(q!==null){for(const v of cl(q))if(typeof v=='number')n++;continue}const v=ev(t);if(typeof v=='number')n++;else if(typeof v=='boolean'||typeof v=='string'&&!X(u(v)))n++}return n},
IF:[23,a=>{const c=B(ev(a[0]));if(X(c))return c;return c?ev(a[1]):a[2]?ev(a[2]):!1}],
VLOOKUP:[34,a=>{const w=vl(a);if(X(w))return w;const[v,q]=w;const c=wh(u(ev(a[2])));if(X(c))return c;const p=a[3]?B(ev(a[3])):!0;if(X(p))return p;if(c<1)return V;if(c>q[3]-q[1]+1)return F;const k=lk(v,cl(['r',q[1],q[2],q[1],q[4]]),p?1:0);if(k<0)return N;return z(q[1]+c-1,q[2]+k)}],
INDEX:[23,a=>{const q=rc(a[0]);if(q===null)return V;let r=wh(u(ev(a[1])));if(X(r))return r;let c=1;if(a[2]){c=wh(u(ev(a[2])));if(X(c))return c}else if(q[2]===q[4]&&q[3]>q[1]){c=r;r=1}if(r<1||c<1)return V;if(r>q[4]-q[2]+1||c>q[3]-q[1]+1)return F;return z(q[1]+c-1,q[2]+r-1)}],
MATCH:[23,a=>{const w=vl(a);if(X(w))return w;const[v,q]=w;let t=1;if(a[2]){t=wh(u(ev(a[2])));if(X(t))return t;t=Math.sign(t)}if(q[2]!==q[4]&&q[1]!==q[3])return N;const k=lk(v,cl(q),t);return k<0?N:k+1}],
CONCAT:a=>{let s='';for(const q of a){const r=rc(q);for(const v of r!==null?cl(r):[ev(q)]){const x=t(v);if(X(x))return x;s+=x}}return s},
LEFT:[12,a=>sd(a,1)],RIGHT:[12,a=>sd(a,0)],
LEN:[11,a=>{const y=t(ev(a[0]));return X(y)?y:y.length}],
DATE:[33,a=>{const p=[];for(const t of a){const x=wh(u(ev(t)));if(X(x))return x;p.push(x)}const[y,m,d]=p;if(y<1900||y>9999)return U;const s=(Date.UTC(y,m-1,d)+22091616e5)/864e5;if(!(s>=61&&s<=2958465))return U;return s}],
YEAR:[11,a=>pt(a,0)],MONTH:[11,a=>pt(a,1)],DAY:[11,a=>pt(a,2)]}
function sd(a,l){const y=t(ev(a[0]));if(X(y))return y;const n=a.length===2?wh(u(ev(a[1]))):1;if(X(n))return n;if(n<0)return V;return l?y.slice(0,n):n===0?'':y.slice(-n)}
function pt(a,k){let n=u(ev(a[0]));if(X(n))return n;n=Math.floor(n);if(n<61||n>2958465)return U;const d=new Date((n-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]}
function bn(op,A,B){const a=ev(A);if(op==='&'){const s=t(a);if(X(s))return s;const y=t(ev(B));return X(y)?y:s+y}if('=<>'.includes(op[0])){if(X(a))return a;const b=ev(B);if(X(b))return b;const o=E(a,b);return op==='='?o===0:op==='<>'?o!==0:op==='<'?o<0:op==='>'?o>0:op==='<='?o<=0:o>=0}const x=u(a);if(X(x))return x;const y=u(ev(B));if(X(y))return y;if(op==='/')return y===0?D:g(x/y);if(op==='^'){if(x===0&&y===0)return U;if(x===0&&y<0)return D;const p=Math.pow(x,y);return Number.isNaN(p)?U:g(p)}return g(op==='+'?x+y:op==='-'?x-y:x*y)}
function ev(n){if(!n)return V;switch(n[0]){case 'v':return n[1];case 'r':return n[5]?z(n[1],n[2]):V;case 'n':return M;case 'u':{if(n[1]==='+')return ev(n[2]);const x=u(ev(n[2]));return X(x)?x:x===0?0:-x}case 'p':{const x=u(ev(n[1]));return X(x)?x:x/100}case 'f':{const f=Fn[n[1]];if(!f)return M;if(typeof f=='function')return f(n[2]);if(n[2].length<(f[0]/10|0)||n[2].length>f[0]%10)return V;return f[1](n[2])}case 'b':return bn(n[1],n[2],n[3])}}
const fm=v=>X(v)?v.e:v===!0?'TRUE':v===!1?'FALSE':typeof v=='string'?JSON.stringify(v):v===null?'0':''+(v||0)
return Z.map(([c,r,f])=>f+'\t'+fm(z(c,r))+'\n').join('')}
for(const id of a(I).sort()){d(O+'/'+id,{recursive:!0});c(O+'/'+id+'/values.txt',W(b(I+'/'+id+'/workbook.txt','utf8')))}
