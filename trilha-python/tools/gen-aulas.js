// Gera aulas.html (Aulas transcritas) a partir dos dados de index.html.
// Uso: node tools/gen-aulas.js
const fs=require('fs'),path=require('path');
const dir=path.join(__dirname,'..'),src=fs.readFileSync(path.join(dir,'index.html'),'utf8');
const a=src.indexOf('const WEIRD'),b=src.indexOf('/* ---------- Estado');
const {W,AULAS,esc,md,hl,VID}=new Function(src.slice(a,b)+';return {W,AULAS,esc,md,hl,VID}')();
const yt=n=>VID[n.aula]?'https://www.youtube.com/watch?v='+VID[n.aula]:'https://www.youtube.com/results?search_query='+encodeURIComponent('Curso em Vídeo Python Aula '+n.aula+' '+n.t);
function doc(n){
  if(AULAS[n.id])return{full:1,s:AULAS[n.id]};
  const s=n.teo.map(t=>({h:t.t,p:t.p,c:t.c}));
  const pts=[...new Set(n.ex.map(e=>e.e).filter(Boolean))];
  if(pts.length)s.push({h:'Pontos para lembrar',p:pts.map(x=>'- '+x).join('\n')});
  if(n.proj)s.push({h:'Para praticar',p:n.proj});
  return{full:0,s};
}
function text(p){
  return p.split(/\n\n+/).map(bl=>{
    let h='',ul=[],pp=[];
    const flush=()=>{if(pp.length){h+='<p>'+md(pp.join(' '))+'</p>';pp=[]}if(ul.length){h+='<ul>'+ul.map(x=>'<li>'+md(x)+'</li>').join('')+'</ul>';ul=[]}};
    bl.split('\n').forEach(l=>{if(/^- /.test(l)){if(pp.length)flush();ul.push(l.slice(2))}else{if(ul.length)flush();pp.push(l)}});
    flush();return h;
  }).join('');
}
const all=[];W.forEach(m=>m.L.filter(l=>!l.rev&&l.teo).forEach(l=>all.push({l,m})));
let toc='',arts='';
W.forEach(m=>{
  const ls=all.filter(x=>x.m===m);if(!ls.length)return;
  toc+='<h3 style="--u:'+m.c+'">'+esc(m.n)+' · '+esc(m.t)+'</h3><ul>';
  ls.forEach(({l})=>{toc+='<li><a href="#'+l.id+'" data-k="'+esc((l.t+' '+(l.aula||'')+' '+(l.tag||'')).toLowerCase())+'"><span>'+(l.aula?'Aula '+l.aula:esc(l.tag||'Lição'))+'</span>'+esc(l.t)+'</a></li>'});
  toc+='</ul>';
});
all.forEach(({l,m},k)=>{
  const d=doc(l),prev=all[k-1],next=all[k+1];
  let h='<article data-id="'+l.id+'" style="--u:'+m.c+'" hidden><a class="back" href="#">← Todas as aulas</a>';
  h+='<p class="meta">'+esc(m.n)+(l.aula?' · Aula '+l.aula:l.tag?' · '+esc(l.tag):'')+' · '+(d.full?'aula escrita a partir da transcrição':'resumo da lição')+'</p>';
  h+='<h1>'+esc(l.t)+'</h1><p class="lead">'+esc(l.why)+'</p>';
  if(l.aula)h+='<p><a class="btn" href="'+yt(l)+'" target="_blank" rel="noopener">Assistir a aula '+l.aula+' no YouTube</a></p>';
  d.s.forEach(s=>{h+='<h2>'+esc(s.h)+'</h2>'+text(s.p)+(s.c?'<pre class="code">'+hl(s.c)+'</pre>':'')});
  h+='<nav class="pn">'+(prev?'<a href="#'+prev.l.id+'"><small>Anterior</small>'+esc(prev.l.t)+'</a>':'<span></span>')+(next?'<a class="nx" href="#'+next.l.id+'"><small>Próxima</small>'+esc(next.l.t)+'</a>':'')+'</nav></article>';
  arts+=h;
});
const nFull=all.filter(x=>AULAS[x.l.id]).length;
const html=`<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Aulas transcritas</title>
<meta name="claude:search" content="Aulas transcritas de Python: as ${nFull} aulas do Curso em Vídeo (Mundos 1 a 3) documentadas em texto a partir das transcrições, com os exemplos de código do vídeo, erros comuns e desafios, mais resumos de leitura da entrevista técnica, testes, segurança, AWS e integrações, IA e arquitetura. Índice por mundo com busca.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@500;700;800;900&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light dark;--bg:light-dark(#ffffff,#0e1822);--ink:light-dark(#15222f,#e9eef3);--mut:light-dark(#5a6a7a,#9fb0c0);--line:light-dark(#e2e8ee,#243240);--card:light-dark(#f3f6f9,#152230);--blue:#3776ab;--yel:#ffd43b}
*{box-sizing:border-box;min-width:0}
html,body{margin:0}
body{background:var(--bg);color:var(--ink);font:17px/1.65 Nunito,system-ui,sans-serif}
a{color:inherit}
a:focus-visible,input:focus-visible{outline:3px solid var(--yel);outline-offset:2px}
code,pre{font-family:"JetBrains Mono",ui-monospace,Menlo,Consolas,monospace;font-variant-ligatures:none}
code{overflow-wrap:anywhere;background:var(--card);border:1px solid var(--line);border-radius:6px;padding:0 5px;font-size:.9em}
.top{background:var(--blue);color:#fff;padding:18px max(4vw,16px)}
.top h1{margin:0;font-size:clamp(24px,3.6vw,32px);font-weight:900;line-height:1.1}
.top p{margin:4px 0 0;opacity:.88;font-size:15px}
.wrap{display:grid;grid-template-columns:300px minmax(0,1fr);gap:40px;max-width:1180px;margin:0 auto;padding:24px max(4vw,16px) 60px}
.toc{position:sticky;top:16px;align-self:start;max-height:calc(100vh - 32px);overflow:auto;padding-right:6px}
.toc input{width:100%;font:inherit;font-size:15px;padding:10px 12px;border:2px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink);margin-bottom:6px}
.toc h3{font-size:14px;font-weight:900;margin:18px 0 6px;padding-left:10px;border-left:4px solid var(--u);line-height:1.3}
.toc ul{list-style:none;margin:0;padding:0}
.toc a{display:block;text-decoration:none;padding:7px 10px;border-radius:10px;font-weight:700;font-size:15px;line-height:1.3}
.toc a span{display:block;font-size:12px;color:var(--mut);font-weight:800}
.toc a:hover{background:var(--card)}
.toc a[aria-current]{background:var(--card);box-shadow:inset 3px 0 0 var(--blue)}
.toc li[hidden],.toc h3[hidden]{display:none}
main{max-width:720px}
article h1,.intro h1{font-size:clamp(28px,4vw,38px);font-weight:900;line-height:1.15;margin:6px 0 10px}
article h2{font-size:22px;font-weight:900;line-height:1.2;margin:32px 0 10px;padding-left:12px;border-left:5px solid var(--u)}
article p,article li,.intro p{font-size:18px}
article p{margin:0 0 14px}
article ul{padding-left:22px;margin:0 0 16px}article li{margin-bottom:6px}
.lead{color:var(--mut);font-size:19px!important}
.meta{color:var(--mut);font-weight:700;font-size:14px!important;margin:8px 0 0!important}
.back{display:none;font-size:15px;color:var(--mut);font-weight:700}
.btn{display:inline-flex;align-items:center;min-height:44px;padding:8px 18px;border:2px solid var(--line);border-radius:12px;font-weight:900;font-size:15px;text-decoration:none;box-shadow:0 3px 0 var(--line)}
pre.code{background:#18242f;color:#e6edf3;border-radius:14px;padding:16px 18px;font-size:14.5px;line-height:1.6;margin:0 0 18px;white-space:pre;overflow-x:auto}
.code .k{color:#ffd43b;font-weight:600}.code .s{color:#a5e3a6}.code .n{color:#ffab85}.code .f{color:#8cc8ff}.code .c{color:#7f8d9b;font-style:italic}
.pn{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:40px}
.pn a{display:block;text-decoration:none;border:2px solid var(--line);border-radius:14px;padding:12px 14px;font-weight:800;line-height:1.3}
.pn a small{display:block;color:var(--mut);font-size:12px;font-weight:800}
.pn .nx{text-align:right;grid-column:2}
[hidden]{display:none!important}
@media(max-width:820px){
  .wrap{grid-template-columns:1fr;gap:0}
  .toc{position:static;max-height:none}
  body.reading .toc{display:none}
  body:not(.reading) main{display:none}
  .back{display:inline-block}
}
@media print{.top,.toc,.pn,.back,.btn{display:none!important}.wrap{display:block}article{display:block!important;break-after:page}.intro{display:none}}
</style>
</head>
<body>
<header class="top"><h1>Aulas transcritas</h1><p>As aulas de Python do Curso em Vídeo em texto, com os exemplos do vídeo, e resumos de leitura dos outros temas.</p></header>
<div class="wrap">
<nav class="toc" aria-label="Índice das aulas"><input type="search" id="q" placeholder="Buscar aula ou assunto" aria-label="Buscar aula">${toc}</nav>
<main>
<section class="intro" id="intro"><h1>Leia, depois pratique</h1><p>Cada aula do Curso em Vídeo (Mundos 1 a 3) foi escrita a partir da transcrição do vídeo: o que a aula ensina, os exemplos de código que o Guanabara usa, os erros comuns e os desafios propostos. As lições dos Mundos 4 a 8 aparecem como resumo: a teoria, os pontos para lembrar e um projeto para praticar.</p><p>Escolha uma aula no índice. Para treinar, use a aba Trilha Python.</p></section>
${arts}
</main>
</div>
<script>
{
const $=s=>document.querySelector(s);
function show(){
  const id=decodeURIComponent(location.hash.slice(1)),art=id&&document.querySelector('article[data-id="'+CSS.escape(id)+'"]');
  document.querySelectorAll('article').forEach(a=>a.hidden=a!==art);
  $('#intro').hidden=!!art;document.body.classList.toggle('reading',!!art);
  document.querySelectorAll('.toc a').forEach(a=>a.toggleAttribute('aria-current',a.getAttribute('href')==='#'+id));
  window.scrollTo(0,0);
}
addEventListener('hashchange',show);show();
$('#q').addEventListener('input',e=>{
  const q=e.target.value.trim().toLowerCase();
  document.querySelectorAll('.toc ul').forEach(ul=>{
    let any=false;ul.querySelectorAll('li').forEach(li=>{const ok=!q||li.firstChild.dataset.k.includes(q)||li.firstChild.textContent.toLowerCase().includes(q);li.hidden=!ok;any=any||ok});
    ul.hidden=!any;ul.previousElementSibling.hidden=!any;
  });
});
}
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(dir,'aulas.html'),html);
console.log('aulas.html',all.length,'aulas,',nFull,'transcritas,',html.length,'bytes');
