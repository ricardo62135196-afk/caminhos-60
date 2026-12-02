/* Serviço de autenticação SIMULADO (sem backend). Dados no localStorage.
   Para usar um backend real, troque send/check/register/login/reset por chamadas à sua API. */
const Auth=(()=>{
const LS={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}};
let on=()=>{};
async function hash(s){if(window.crypto&&crypto.subtle){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))|0;return'f'+h}
const phone=t=>{let d=String(t).replace(/\D/g,'');if(d.length>11&&d.startsWith('55'))d=d.slice(2);return d.length===10||d.length===11?'+55'+d:null};
const users=()=>LS.get('users',{});
const day=n=>{const d=new Date();d.setDate(d.getDate()+n);return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const A={LS,phone,users,onMessage:f=>{on=f},
current(){return users()[LS.get('sess','')]||null},
logout(){localStorage.removeItem('sess')},
touch(){const u=users(),x=u[LS.get('sess','')];if(!x)return null;const d=day(0),s=x.streak||{atual:0,melhor:0,ultimo:''};if(s.ultimo===d)return null;s.atual=s.ultimo===day(-1)?s.atual+1:1;s.melhor=Math.max(s.melhor,s.atual);s.ultimo=d;x.streak=s;LS.set('users',u);return s},
update(f){const u=users(),p=LS.get('sess','');if(!u[p])return false;Object.assign(u[p],f);return LS.set('users',u)},
wait(p){const c=LS.get('codes',{})[p];return c?Math.max(0,Math.ceil((c.sent+6e4-Date.now())/1000)):0},
async register({nome,tel,email,senha}){const p=phone(tel),u=users();if(u[p]&&u[p].ok)return{err:'Este telefone já está cadastrado.'};u[p]={nome,tel:p,email,h:await hash(senha+p),ok:false,prof:'',foto:''};LS.set('users',u);return{tel:p}},
async send(p,canal,purpose){const codes=LS.get('codes',{}),o=codes[p];if(o&&A.wait(p)>0)return{err:`Aguarde ${A.wait(p)}s para reenviar.`};if(o&&o.n>=5&&Date.now()-o.sent<36e5)return{err:'Muitos envios. Tente novamente mais tarde.'};const code=String(100000+Math.floor(Math.random()*900000));codes[p]={h:await hash(code+p),exp:Date.now()+3e5,tries:0,purpose,sent:Date.now(),n:(o?o.n:0)+1};LS.set('codes',codes);const u=users()[p];console.log('[SIMULAÇÃO]',canal,p,code);on(canal,`Olá${u?', '+u.nome.split(' ')[0]:''}! Seu código de verificação é ${code}. Ele vale por 5 minutos.`);return{}},
async check(p,code,purpose){const codes=LS.get('codes',{}),c=codes[p];if(!c||c.purpose!==purpose)return{err:'Nenhum código ativo. Solicite um novo.'};if(Date.now()>c.exp)return{err:'Código expirado. Solicite um novo.'};if(c.tries>=3)return{err:'Muitas tentativas. Solicite um novo código.'};if(await hash(code+p)!==c.h){c.tries++;LS.set('codes',codes);return{err:`Código incorreto. Tentativas restantes: ${3-c.tries}.`}}delete codes[p];LS.set('codes',codes);return{}},
async verify(p,code){const r=await A.check(p,code,'cadastro');if(r.err)return r;const u=users();u[p].ok=true;LS.set('users',u);LS.set('sess',p);return{}},
async login(tel,senha){const p=phone(tel),u=users()[p];if(!u||u.h!==await hash(senha+p))return{err:'Telefone ou senha incorretos.'};if(!u.ok)return{need:p};LS.set('sess',p);return{}},
async reset(tel,code,senha){const p=phone(tel),r=await A.check(p,code,'reset');if(r.err)return r;const u=users();u[p].h=await hash(senha+p);LS.set('users',u);return{}}};
return A})();
