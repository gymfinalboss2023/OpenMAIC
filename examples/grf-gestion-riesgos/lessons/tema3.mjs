import { shell } from './shared.mjs';

const varLab = shell({
  title: 'Laboratorio VaR: histórico vs paramétrico',
  accent: '#b45309',
  body: `
<p class="lead">L'esercizio che esce <b>sicuramente</b>. Inserisci i rendimenti (in %) e il valore del portafoglio. Valori iniziali = <b>Ejercicio 1</b> del riassunto (20 giorni, 100.000 €).</p>
<div class="grid2">
<div class="card">
 <label>Rendimenti diari in % (separati da spazio, virgola decimale ok)
 <textarea id="r" rows="4">0,8 -1,2 0,5 1,9 -0,4 -2,6 0,3 1,1 -0,7 0,2 -3,4 1,5 0,6 -0,9 0,4 2,2 -1,6 0,9 -0,3 1,7</textarea></label>
 <div class="row">
  <label style="flex:1">Valore portafoglio (€) <input id="P" type="number" value="100000"></label>
  <label style="flex:1">Orizzonte t (giorni) <input id="t" type="number" value="10"></label>
 </div>
 <div class="row">
  <label style="flex:1">Valori z <select id="zt"><option value="x">esatti (1,645 · 2,326)</option><option value="s">tabella slide (1,65 · 2,3)</option></select></label>
  <label style="flex:1">Percentile storico <select id="pm"><option value="inc">PERCENTIL.INC (Excel)</option><option value="k">k-esimo peggiore (n·(1−c))</option></select></label>
 </div>
 <button class="btn ghost" id="rnd">Genera 100 rendimenti con code grasse</button>
 <button class="btn ghost" id="ex">Ripristina esempio</button>
 <svg id="h" viewBox="0 0 460 210" width="100%" style="margin-top:10px"></svg>
</div>
<div class="card" id="o"></div>
</div>
<div class="card"><h2>Rendimenti ordinati dal peggiore</h2><div id="sorted" style="font-family:Menlo,monospace;font-size:12.5px;line-height:1.8"></div></div>
<script>
const $=id=>document.getElementById(id);
const f=(x,d=2)=>Number(x).toLocaleString('it-IT',{minimumFractionDigits:d,maximumFractionDigits:d});
const EX=$('r').value;
function parse(){return $('r').value.trim().split(/\\s+|;/).map(s=>parseFloat(s.replace(',','.'))).filter(x=>!isNaN(x)).map(x=>x/100);}
function pinc(sorted,p){const n=sorted.length,h=(n-1)*p,lo=Math.floor(h);return sorted[lo]+(h-lo)*((sorted[lo+1]??sorted[lo])-sorted[lo]);}
function run(){
 const R=parse(),n=R.length; if(n<5){$('o').innerHTML='<p class="bad">Inserisci almeno 5 rendimenti.</p>';return;}
 const P=+$('P').value||0,t=+$('t').value||1,exact=$('zt').value==='x';
 const z95=exact?1.645:1.65,z99=exact?2.326:2.3;
 const m=R.reduce((a,b)=>a+b,0)/n,s=Math.sqrt(R.reduce((a,r)=>a+(r-m)**2,0)/(n-1));
 const sk=n/((n-1)*(n-2))*R.reduce((a,r)=>a+((r-m)/s)**3,0), ku=R.reduce((a,r)=>a+((r-m)/s)**4,0)/n-3;
 const S=[...R].sort((a,b)=>a-b);
 const hist=c=>{if($('pm').value==='inc')return pinc(S,1-c);const k=Math.max(1,Math.round(n*(1-c)));return S[k-1];};
 const h95=hist(0.95),h99=hist(0.99), p95=m-z95*s,p99=m-z99*s, p99t=m*t-z99*s*Math.sqrt(t);
 const eur=x=>f(Math.abs(x*P),0)+' €';
 let o='<h2>1 · Media e desviación típica</h2>';
 o+='<div class="res">n = '+n+' · R̄ = Σ R / n = <b>'+f(m*100,3)+'%</b></div>';
 o+='<div class="res">σ = √[Σ(R−R̄)² / (n−1)] = <b>'+f(s*100,4)+'%</b></div>';
 o+='<div class="res">Asimetría = '+f(sk)+' · Curtosis (exceso) = '+f(ku)+'</div>';
 o+='<h2>2 · VaR paramétrico = (R̄ − z·σ) · P</h2>';
 o+='<div class="res">95%: ('+f(m*100,3)+'% − '+z95+' × '+f(s*100,3)+'%) × P = '+f(p95*100,3)+'% → <b>'+eur(p95)+'</b></div>';
 o+='<div class="res">99%: ('+f(m*100,3)+'% − '+z99+' × '+f(s*100,3)+'%) × P = '+f(p99*100,3)+'% → <b>'+eur(p99)+'</b></div>';
 o+='<h2>3 · VaR histórico (percentile)</h2>';
 o+='<div class="res">95%: '+f(h95*100,3)+'% → <b>'+eur(h95)+'</b> · 99%: '+f(h99*100,3)+'% → <b>'+eur(h99)+'</b></div>';
 o+='<div class="res" style="font-size:12.5px">'+($('pm').value==='inc'?'PERCENTIL.INC interpola tra le osservazioni ordinate.':'Regola semplice: con n = '+n+', al 95% prendo il '+Math.max(1,Math.round(n*0.05))+'° peggiore; al 99% il '+Math.max(1,Math.round(n*0.01))+'° peggiore (su 100 dati: 5° e 1°; su 200: 10° e 2°).')+'</div>';
 o+='<h2>4 · Orizzonte '+t+' giorni (99%)</h2>';
 o+='<div class="res">(t·R̄ − z·σ·√t) · P = ('+t+'×'+f(m*100,3)+'% − '+z99+'×'+f(s*100,3)+'%×√'+t+') → <b>'+eur(p99t)+'</b></div>';
 const histBigger=Math.abs(h99)>Math.abs(p99);
 o+='<h2>5 · Interpretazione (da scrivere!)</h2>';
 o+='<div class="res good">«Con un 95% de confianza, la cartera no perderá más de <b>'+eur(p95)+'</b> (paramétrico) / <b>'+eur(h95)+'</b> (histórico) en un día; solo 1 día de cada 20 la pérdida será mayor.»</div>';
 o+='<div class="tip"><b>Confronto</b>: al 99% lo storico è '+(histBigger?'<b>più alto</b> del parametrico → code più grasse/asimmetria negativa: la normale sottostima le perdite estreme, conviene fidarsi dello storico (+ stress test).':'<b>più basso</b> del parametrico → nel periodo osservato le perdite estreme sono state meno frequenti della normale (o ci sono pochi dati).')+(n<250?' Con soli '+n+' dati lo storico al 99% dipende da 1–2 osservazioni: poco affidabile (Basilea chiede ≥ 1 anno).':'')+'</div>';
 $('o').innerHTML=o;
 $('sorted').innerHTML=S.map((x,i)=>{const k95=Math.max(1,Math.round(n*0.05)),k99=Math.max(1,Math.round(n*0.01));const st=i<k99?'background:#fecaca':i<k95?'background:#fde68a':'';return '<span style="padding:2px 5px;border-radius:4px;'+st+'">'+(i+1)+') '+f(x*100,2)+'%</span>';}).join(' ');
 // histogram
 const bins=12,lo=S[0],hi=S[n-1],w=(hi-lo)/bins||1,c=Array(bins).fill(0);R.forEach(x=>c[Math.min(bins-1,Math.floor((x-lo)/w))]++);
 const mx=Math.max(...c),X=x=>20+420*(x-lo)/(hi-lo||1),H=170;
 let g='';c.forEach((k,i)=>{const x0=X(lo+i*w),x1=X(lo+(i+1)*w);g+='<rect x="'+x0+'" y="'+(H-150*k/mx)+'" width="'+Math.max(1,x1-x0-2)+'" height="'+(150*k/mx)+'" fill="#fcd34d"/>';});
 let pth='';for(let i=0;i<=80;i++){const x=lo+(hi-lo)*i/80,y=Math.exp(-((x-m)**2)/(2*s*s))/(s*Math.sqrt(2*Math.PI))*n*w;pth+=(i?'L':'M')+X(x)+' '+(H-150*y/mx);}
 g+='<path d="'+pth+'" fill="none" stroke="#1d4ed8" stroke-width="2"/>';
 [[p95,'#1d4ed8','P95'],[h95,'#b91c1c','H95']].forEach(([v,col,lab],j)=>{if(v>=lo&&v<=hi)g+='<line x1="'+X(v)+'" x2="'+X(v)+'" y1="10" y2="'+H+'" stroke="'+col+'" stroke-dasharray="4 3"/><text x="'+X(v)+'" y="'+(22+j*14)+'" font-size="11" fill="'+col+'" text-anchor="middle">'+lab+'</text>';});
 g+='<line x1="20" x2="440" y1="'+H+'" y2="'+H+'" stroke="#94a3b8"/><text x="20" y="'+(H+16)+'" font-size="11">'+f(lo*100,1)+'%</text><text x="440" y="'+(H+16)+'" font-size="11" text-anchor="end">'+f(hi*100,1)+'%</text><text x="230" y="'+(H+32)+'" font-size="11" text-anchor="middle" fill="#475569">istogramma (giallo) · normale con μ, σ (blu)</text>';
 $('h').innerHTML=g;
}
$('rnd').onclick=()=>{const a=[];for(let i=0;i<100;i++){let u=0;for(let j=0;j<6;j++)u+=Math.random();u=(u-3)*0.9;if(Math.random()<0.06)u*=3;a.push(f(0.05+u,2));}$('r').value=a.join(' ');run();};
$('ex').onclick=()=>{$('r').value=EX;run();};
document.querySelectorAll('input,select,textarea').forEach(x=>x.addEventListener('input',run));run();
</script>`,
});

const interpDrill = shell({
  title: 'Allenamento: interpretare il VaR',
  accent: '#b45309',
  body: `
<p class="lead">Il professore chiede quasi sempre di <b>interpretare</b>. Scegli la frase corretta.</p>
<div class="card" id="g"><div class="row between"><span class="pill" id="pr"></span><span class="pill ok" id="sc"></span></div><h2 id="q"></h2><div id="o"></div><div class="fb" id="fb"></div><button class="btn" id="nx" style="display:none">Prossima ➜</button></div>
<script>
const Q=[
['Un\\'impresa ha un VaR al 95% a 1 giorno di 1.900 €. Cosa significa?',['Non perderà mai più di 1.900 € in un giorno','Con il 95% di confidenza la perdita in un giorno non supererà 1.900 €; c\\'è un 5% di probabilità di perdere 1.900 € o più','La perdita media giornaliera è 1.900 €','Il 95% dei giorni perde 1.900 €'],1,'Il VaR NON è la perdita massima assoluta: è la soglia superata con probabilità 1 − confidenza.'],
['VaR al 99% a 1 giorno = 2 M€. In un anno di 250 giorni quante volte ti aspetti di perdere più di 2 M€?',['Mai','2–3 volte','12–13 volte','25 volte'],1,'1% × 250 = 2,5 superamenti attesi. Al 95% sarebbero 12–13. Se succede molto più spesso, il backtesting dice che il modello sottostima.'],
['Al 99% il VaR storico (3.730 €) supera il parametrico (2.471 €). Perché?',['Errore di calcolo','La distribuzione ha code più grasse/asimmetria negativa rispetto alla normale','Il parametrico usa più dati','Lo storico ipotizza la normalità'],1,'Il parametrico assume normalità e sottostima le perdite estreme quando curtosi > 0 o asimmetria < 0 (Redeia, Tarea 5).'],
['Per passare da VaR a 1 giorno a VaR a 10 giorni (senza media) si moltiplica per:',['10','√10 ≈ 3,16','1/10','100'],1,'σ_T = σ_1·√T (rendimenti indipendenti).'],
['Quale metodo NON entra negli esercizi ma va saputo in teoria?',['Storico','Parametrico','Monte Carlo','Nessuno'],2,'Monte Carlo: migliaia di scenari casuali; il più flessibile per strumenti non lineari (opzioni), ma costoso e dipendente dalle ipotesi.'],
['Basilea / Banco de España chiedono il VaR con:',['95% e 1 giorno','99%, 10 giorni di mantenimento, calcolo giornaliero, ≥ 1 anno di dati','90% e 1 mese','Solo Monte Carlo'],1,'Percentil 99, horizonte 10 días, cálculo diario, observación ≥ 1 año.'],
];
let i=0,ok=0,d=false;const $=x=>document.getElementById(x);
function r(){d=false;$('pr').textContent=(i+1)+' / '+Q.length;$('sc').textContent='Punti: '+ok;$('q').textContent=Q[i][0];$('fb').innerHTML='';$('nx').style.display='none';$('o').innerHTML='';Q[i][1].forEach((c,j)=>{const b=document.createElement('button');b.className='opt';b.style.cssText='display:block;width:100%;text-align:left;margin:6px 0';b.textContent=c;b.onclick=()=>{if(d)return;d=true;$('o').children[Q[i][2]].classList.add('right');if(j===Q[i][2]){ok++;$('fb').innerHTML='<div class="good">✅ '+Q[i][3]+'</div>'}else{b.classList.add('wrong');$('fb').innerHTML='<div class="bad">❌ '+Q[i][3]+'</div>'}$('sc').textContent='Punti: '+ok;$('nx').style.display='inline-block'};$('o').appendChild(b)})}
$('nx').onclick=()=>{i++;if(i<Q.length)r();else $('g').innerHTML='<h2>Risultato: '+ok+' / '+Q.length+'</h2><button class="btn" onclick="location.reload()">Ricomincia</button>'};r();
</script>`,
});

const cerLab = shell({
  title: 'Calcolatori: VaR di portafoglio, CeR e RORAC',
  accent: '#b45309',
  body: `
<div class="grid2">
<div class="card"><h2>VaR di un portafoglio di 2 titoli</h2>
 <label>VaR titolo A (€) <input id="va" type="number" value="1431"></label>
 <label>VaR titolo B (€) <input id="vb" type="number" value="1760"></label>
 <label>Correlazione ρ <input id="rho" type="number" value="0.5" step="0.1" min="-1" max="1"></label>
 <div id="o1"></div></div>
<div class="card"><h2>CeR e RORAC (caso UNIMAR)</h2>
 <label>VeR (M€) <input id="ver" type="number" value="0.16" step="0.01"></label>
 <label>Costes financieros (M€) <input id="cf" type="number" value="0.087" step="0.001"></label>
 <label>Tasa libre de riesgo i_LR (punti base) <input id="ilr" type="number" value="300"></label>
 <label>t (anni) <input id="tt" type="number" value="1"></label>
 <label>Resultados (M€) <input id="res" type="number" value="1.86" step="0.01"></label>
 <label>Tipo impositivo (%) <input id="tax" type="number" value="30"></label>
 <div id="o2"></div></div>
</div>
<script>
const $=id=>document.getElementById(id),v=id=>parseFloat($(id).value)||0;
const f=(x,d=2)=>Number(x).toLocaleString('it-IT',{minimumFractionDigits:d,maximumFractionDigits:d});
function go(){
 const a=v('va'),b=v('vb'),r=v('rho'),p=Math.sqrt(a*a+b*b+2*r*a*b);
 $('o1').innerHTML='<div class="res">VaR_p = √(VaR_A² + VaR_B² + 2ρ·VaR_A·VaR_B) = <b>'+f(p,0)+' €</b></div><div class="res">Somma dei VaR = '+f(a+b,0)+' €</div><div class="res good">Beneficio de la diversificación = <b>'+f(a+b-p,0)+' €</b></div><div class="tip">Con ρ = 1 non c\\'è beneficio; più ρ è bassa (o negativa), più la diversificazione riduce il rischio.</div>';
 const i=v('ilr')/10000,cer=(v('ver')+v('cf'))/(1+i*v('tt')),ror=(v('res')-v('cf'))*(1-v('tax')/100)/cer;
 $('o2').innerHTML='<div class="res">CeR = (VeR + costes) / (1 + i_LR·t) = <b>'+f(cer,4)+' M€</b></div><div class="res">RORAC = (Resultados − costes)·(1 − t) / CeR = <b>'+f(ror,2)+'</b> ('+f(ror*100,1)+'%)</div><div class="tip">⚠️ 300 pb = 3% = 0,03 (non 30%). Lettura: per ogni € di capitale a rischio genera '+f(ror,2)+' € di utile netto.</div>';
}
document.querySelectorAll('input').forEach(x=>x.oninput=go);go();
</script>`,
});

export default {
  file: 'GRF-Tema3-Riesgo-de-mercado',
  name: 'GRF · Tema 3 · Gestión del riesgo de mercado (VaR)',
  description:
    "Rischio sistematico e specifico, tipi di rischio di mercato, sensibilità, VaR (interpretazione, parametrico, storico, Monte Carlo), confronto tra metodi, VaR di portafoglio, CeR, RORAC, stress test e backtesting, coperture. Con il laboratorio VaR per l'esercizio d'esame.",
  kicker: 'TEMA 3 · RIESGO DE MERCADO',
  footer: 'Gestión de Riesgos Financieros · Tema 3 · Riesgo de mercado',
  accent: '#b45309',
  scenes: [
    {
      kind: 'slide',
      layout: 'cover',
      kicker: 'GESTIÓN DE RIESGOS FINANCIEROS · TEMA 3',
      title: 'Gestión del riesgo de mercado: el VaR',
      subtitle:
        "Quanto posso perdere per i movimenti dei prezzi? Il tema dell'esercizio che “ci sarà sicuramente”.",
      chips: [
        {
          head: 'Esercizio al 100%',
          body: 'VaR histórico + paramétrico sullo stesso caso, con orizzonte t',
        },
        { head: 'Domanda sicura', body: 'Confronto: quale metodo è migliore e perché?' },
        { head: 'Interpretazione', body: '«VaR al 95% di 1.900 €: cosa significa?»' },
        { head: 'Domanda aperta', body: 'Traccia 2: rischio di mercato · Traccia 3: metodi VaR' },
      ],
      narration: [
        'Questo è il tema più importante per gli esercizi. Il professore ha detto senza esitazione che il VaR ci sarà sicuramente.',
        {
          spot: 'chip0',
          say: 'Ti chiederà di calcolare sia il VaR storico, con una tabella di rendimenti già ordinati, sia il parametrico, con media e deviazione standard. Monte Carlo no: solo teoria.',
        },
        {
          spot: 'chip1',
          say: 'Subito dopo, quasi certamente, domande di confronto: perché i due risultati sono diversi, e quale metodo è migliore.',
        },
      ],
    },
    {
      kind: 'slide',
      layout: 'cards',
      title: 'Concetto e tipi di rischio di mercato',
      cols: 2,
      areaH: 190,
      cards: [
        {
          head: 'Sistemático (de mercado)',
          color: 'red',
          body: [
            'Dipende da fattori macro (crisi, tassi, inflazione, borsa, cambio).',
            '<b>NON</b> si elimina diversificando.',
          ],
        },
        {
          head: 'Específico (no sistemático)',
          color: 'green',
          body: [
            'Riguarda la singola impresa o settore (risultati di GM).',
            'Si <b>elimina con la diversificación</b>: resta solo il sistematico.',
          ],
        },
      ],
      bottom: {
        kind: 'remember',
        size: 14,
        html: [
          '<b>Definizione</b>: perdite su posizioni in e fuori bilancio per <b>variaciones adversas de los precios de mercado</b>. Tipi: <b>tipo de interés</b>, <b>tipo de cambio</b>, <b>acciones</b>, <b>mercancías</b> (commodities).',
          'Investitore spagnolo con azioni General Motors: Bolsa de NY = sistemático · cambio EUR/USD = sistemático · risultati di GM = específico.',
          'Sensibilità di un bond (10 anni, cedola 5%): tasso al 6% → 926,40 € (−7,4%); al 4% → 1.081,11 € (+8,1%). Relazione inversa + convexidad.',
        ],
      },
      narration: [
        {
          spot: 'card0',
          say: "Il rischio di mercato si divide in sistematico, che dipende dall'economia nel suo insieme e non si elimina diversificando, e specifico, che riguarda la singola impresa e si elimina con la diversificazione.",
        },
        {
          spot: 'bottom',
          say: 'Questa è anche la traccia due della domanda aperta: definizione, sistematico contro specifico, e i quattro tipi: tassi, cambio, azioni e materie prime.',
        },
      ],
    },
    {
      kind: 'slide',
      layout: 'bullets',
      title: 'Il VaR: definizione e interpretazione',
      bullets: [
        '<b>VaR (Valor en Riesgo)</b>: la <b>máxima pérdida estimada</b> su un <b>horizonte temporal</b> con un dato <b>nivel de confianza</b>, in condizioni normali di mercato.',
        '«VaR de 50 M€ a 1 día al 95%» = la probabilità di perdere <b>più</b> di 50 M€ nelle prossime 24 ore è del 5% (circa 1 giorno su 20).',
        'Parametri: orizzonte 1, 10, 22, 65 giorni · confidenza 95–99% · metodo histórico, analítico, Montecarlo.',
        'Basilea / BdE: VaR obbligatorio, <b>calcolo giornaliero, percentil 99, 10 giorni, ≥ 1 anno di dati</b>.',
        'Limiti: non dice quanto si perde oltre la soglia (→ <b>Expected Shortfall</b>), ipotesi di normalità, il passato può non ripetersi, ignora la liquidità.',
      ],
      side: [
        {
          kind: 'answer',
          html: '«VaR al 95% = 1.900 €» → con un 95% de confianza la pérdida no superará 1.900 € en el horizonte indicado; existe un 5% de probabilidad de perder 1.900 € o más.',
          height: 230,
        },
        {
          kind: 'trap',
          html: 'Il VaR <b>non</b> è la perdita massima assoluta! «Nunca se perderán más de…» → FALSO.',
          height: 156,
        },
      ],
      narration: [
        {
          spot: 'body',
          say: 'Il VaR è la perdita massima stimata, in un certo orizzonte e con un certo livello di confidenza.',
        },
        {
          spot: 'side0',
          say: "Ecco come rispondere alla domanda interpretativa del professore: con il novantacinque per cento di confidenza la perdita non supererà millenovecento euro; c'è un cinque per cento di probabilità di perdere quella cifra o di più.",
        },
        { spot: 'side1', say: 'E la trappola classica: il VaR non è la perdita massima assoluta.' },
      ],
    },
    {
      kind: 'slide',
      layout: 'formula',
      title: 'VaR paramétrico e histórico: come si calcolano',
      formulas: [
        { label: 'PARAMÉTRICO (ANALÍTICO)' },
        { f: 'VaR = (R̄ − z·σ) · P' },
        { f: 'z: 95% → 1,645 (1,65)  99% → 2,326 (2,33)', size: 14 },
        { label: 'ORIZZONTE t GIORNI' },
        { f: 'VaR_t = (t·R̄ − z·σ·√t) · P' },
        { label: 'HISTÓRICO' },
        { f: 'ordina dal peggiore → percentile', size: 16 },
        { f: '100 dati, 95% → 5° peggiore', size: 15 },
        { f: '200 dati, 95% → 10° peggiore', size: 15 },
      ],
      example: {
        size: 13.5,
        html: [
          '500 azioni XYZ a 40 $ = 20.000 $; R = 3,5%; σ = 8,23%; 95%:',
          'VaR = (0,035 − 1,65 × 0,0823) × 20.000 = −0,1008 × 20.000 = <b>−2.016 $</b>',
          'Repsol 100.000 € (μ 0,09%, σ 0,87%): <b>−1.345,50 €</b> · Telefónica (μ 0,08%, σ 1,07%): <b>−1.685,50 €</b> → più rischio con Telefónica.',
          'IBEX mensile μ = 1,02%, σ = 5,65%: VaR 95% = 1,02 − 1,65·5,65 = <b>−8,30%</b>; 99% = <b>−11,98%</b>.',
        ],
      },
      narration: [
        {
          spot: 'formulas',
          say: 'Il parametrico usa la normale: media meno z per sigma, moltiplicato per il valore del portafoglio. Per un orizzonte di t giorni, la media si moltiplica per t e la sigma per la radice di t.',
        },
        'Lo storico invece ordina i rendimenti dal peggiore al migliore e prende il percentile: con cento dati al novantacinque per cento, la soglia del peggior cinque per cento.',
        {
          spot: 'example',
          say: 'Guarda gli esempi delle attività del corso, poi li rifarai nel laboratorio.',
        },
      ],
    },
    {
      kind: 'interactive',
      title: 'Laboratorio VaR: histórico vs paramétrico',
      html: varLab,
      narration: [
        "Ecco il laboratorio. Parti dall'esercizio uno del riassunto, poi genera cento rendimenti con code grasse e osserva come lo storico al novantanove per cento supera il parametrico.",
      ],
    },
    {
      kind: 'slide',
      layout: 'table',
      title: 'Tre metodi a confronto',
      columns: ['', 'Histórico', 'Paramétrico (V-CV)', 'Montecarlo'],
      widths: [140, 260, 260, 260],
      rowHeight: 46,
      rows: [
        [
          'Idea',
          'Applica i rendimenti realmente osservati e prende il percentile',
          'Normalità: VaR da μ, σ e correlazioni',
          'Migliaia di scenari casuali',
        ],
        [
          'Ipotesi',
          'Nessuna distribuzione',
          'Normale e indipendente',
          'Flessibile (dipende dal modello)',
        ],
        [
          'Pro',
          'Realista, cattura asimmetria e code; ok per opzioni',
          'Rapidissimo, semplice, si aggrega facilmente',
          'Il più potente per strumenti non lineari',
        ],
        [
          'Contro',
          'Dipende dal passato; al 99% poche osservazioni',
          'Sottostima le code grasse; male con opzioni',
          'Costoso, complesso, dipende dalle ipotesi',
        ],
        ['Esame', 'Calcolo (tabella ordinata)', 'Calcolo (μ, σ, z)', 'Solo teoria'],
      ],
      bottom: {
        kind: 'answer',
        size: 13.5,
        html: 'Nessun metodo è migliore in assoluto. Se lo storico supera il parametrico in coda → distribuzione non normale (code grasse, asimmetria negativa): più prudente lo storico. Se la serie è corta o tranquilla, lo storico dipende da pochi giorni. Calcolare entrambi + <b>stress test</b> + <b>backtesting</b>.',
      },
      narration: [
        {
          spot: 'table',
          say: 'Questa tabella è la traccia tre della domanda aperta, e la base della domanda di confronto.',
        },
        {
          spot: 'bottom',
          say: 'La risposta da trenta: non esiste un metodo migliore in assoluto. Dipende dai dati: con code grasse lo storico è più realistico; con pochi dati il parametrico è più stabile; con opzioni serve lo storico o Monte Carlo. E si completa con stress test e backtesting.',
        },
      ],
    },
    {
      kind: 'interactive',
      title: 'Allenamento: interpretare il VaR',
      html: interpDrill,
      narration: ["Sei domande di interpretazione, come quelle che seguono il calcolo all'esame."],
    },
    {
      kind: 'slide',
      layout: 'cards',
      title: 'Portafoglio, CeR, RORAC, stress e back test',
      cols: 2,
      cards: [
        {
          head: 'VaR di portafoglio',
          color: 'amber',
          size: 14,
          body: [
            'VaR_p = √(VaR_A² + VaR_B² + 2ρ·VaR_A·VaR_B)',
            'Repsol 1.431 € + Telefónica 1.760 €, ρ = 0,5 → 2.769 €: <b>beneficio de la diversificación</b> 422 €.',
          ],
        },
        {
          head: 'CeR e RORAC',
          color: 'blue',
          size: 14,
          body: [
            'CeR = (VeR + costes fin.) / (1 + i_LR·t)',
            'RORAC = (Resultados − costes + comp.)·(1 − t) / CeR',
            'UNIMAR: CeR = 0,2398 M€; RORAC = 5,18',
          ],
        },
        {
          head: 'Stress test',
          color: 'red',
          size: 14,
          body: [
            'Risultato sotto movimenti <b>estremi</b> fissati a priori (crisi poco probabili ma possibili). Copre ciò che il VaR non vede.',
          ],
        },
        {
          head: 'Back test',
          color: 'green',
          size: 14,
          body: [
            "Confronta perdite reali e VaR previsto. VaR 95%: ~12–13 superamenti l'anno; 99%: 2–3. Molti di più → modello sospetto.",
          ],
        },
      ],
      narration: [
        {
          spot: 'card0',
          say: 'Per un portafoglio, i VaR non si sommano: si combinano con la correlazione. La differenza è il beneficio della diversificazione.',
        },
        {
          spot: 'card2',
          say: 'E ricorda i due complementi del VaR: lo stress test, che simula crisi estreme, e il backtesting, che verifica il modello confrontando perdite reali e previste.',
        },
      ],
    },
    {
      kind: 'interactive',
      title: 'Calcolatori: VaR di portafoglio, CeR e RORAC',
      html: cerLab,
      narration: [
        'Prova a portare la correlazione a uno: il beneficio della diversificazione sparisce.',
      ],
    },
    {
      kind: 'slide',
      layout: 'cards',
      title: 'Protección frente al riesgo de mercado',
      cols: 4,
      cards: [
        {
          head: '1 · Diversificación',
          color: 'green',
          body: ['Attivi con correlazione bassa o negativa compensano le perdite.'],
        },
        {
          head: '2 · Cobertura con derivados',
          color: 'blue',
          body: [
            'Temo che le azioni scendano → compro <b>put</b>.',
            'Temo che salgano (devo comprarle) → compro <b>call</b>.',
            'Futuros, swaps.',
          ],
        },
        {
          head: '3 · Límites',
          color: 'amber',
          body: ['VeR massimo per unità (es. mesa de renta variable ≤ 2 M€/giorno).'],
        },
        {
          head: '4 · Ajuste',
          color: 'violet',
          body: ['Ridurre le posizioni rischiose nei periodi di alta volatilità.'],
        },
      ],
      bottom: {
        kind: 'example',
        html: 'Codex Alimentarius compra cacao, zucchero e avena: teme il <b>rialzo</b> dei prezzi → comprar futuros, comprar call, contratti a prezzo fisso, diversificare fornitori.',
      },
      narration: [
        "Infine le quattro protezioni: diversificare, coprirsi con derivati, fissare limiti di VaR, e adattare l'esposizione alla volatilità. Chi teme un rialzo di prezzo compra call o futures; chi teme un ribasso compra put.",
      ],
    },
    {
      kind: 'quiz',
      title: 'Verifica Tema 3 · stile esame',
      narration: ['Verifica finale sul VaR. Ricorda: calcolo, interpretazione, confronto.'],
      questions: [
        {
          vf: false,
          text: 'Un VaR de 2 M€ a 1 día al 99% significa que nunca se perderán más de 2 M€ en un día.',
          why: "FALSO. Significa che la perdita supererà 2 M€ nell'1% dei giorni; il VaR non è la perdita massima assoluta.",
        },
        {
          vf: true,
          text: 'El riesgo específico puede eliminarse mediante la diversificación.',
          why: 'VERDADERO. Aumentando i titoli sparisce il rischio proprio di ogni impresa; resta solo il sistematico.',
        },
        {
          vf: false,
          text: 'El VaR paramétrico es siempre más fiable que el histórico.',
          why: 'FALSO. Assume normalità; con colas pesadas o asimetría negativa sottostima le perdite estreme, dove lo storico è più realistico.',
        },
        {
          q: 'Con R = 0,1%, σ = 2% y P = 100.000 €, el VaR paramétrico diario al 95% es aproximadamente:',
          options: ['2.000 €', '3.190 €', '4.650 €', '1.645 €'],
          correct: 1,
          why: '(0,001 − 1,645 × 0,02) × 100.000 = −3.190 €.',
        },
        {
          q: 'Para pasar el VaR de 1 a 10 días se multiplica (sin media) por:',
          options: ['10', '√10 ≈ 3,16', '1/10', '10²'],
          correct: 1,
          why: 'σ_T = σ_1·√T.',
        },
        {
          q: 'Basilea exige calcular el VaR con:',
          options: [
            'Percentil 95 y 1 día',
            'Percentil 99, 10 días, cálculo diario y al menos 1 año de datos',
            'Percentil 90 y 1 mes',
            'Solo Montecarlo',
          ],
          correct: 1,
          why: 'Requisiti regolamentari BdE/Basilea.',
        },
        {
          q: 'Un inversor español con acciones de General Motors: el tipo de cambio EUR/USD es un riesgo:',
          options: ['Específico', 'Sistemático (de mercado)', 'Operativo', 'De crédito'],
          correct: 1,
          why: 'Non dipende da GM: è sistematico.',
        },
        {
          q: 'Con 200 rendimientos ordenados de peor a mejor, el VaR histórico al 95% corresponde aproximadamente a:',
          options: [
            'El peor resultado',
            'El 10º peor resultado',
            'El 20º peor resultado',
            'La mediana',
          ],
          correct: 1,
          why: '5% di 200 = 10 osservazioni nella coda.',
        },
        {
          q: '¿Qué método es más adecuado para una cartera con muchas opciones (no lineal)?',
          options: ['Paramétrico', 'Montecarlo', 'Ninguno', 'Media de rendimientos'],
          correct: 1,
          why: 'Monte Carlo (o storico con full valuation) gestisce strumenti non lineari; il parametrico no.',
        },
        {
          short:
            'Un VaR histórico al 99% resulta mayor que el paramétrico al 99%. ¿Por qué y cuál usarías?',
          answer:
            'Porque la distribución real tiene colas más pesadas (curtosis > 0) o asimetría negativa: hay más pérdidas extremas de las que supone la normal, y el paramétrico las infravalora. Usaría el histórico, más prudente y realista en la cola, comprobando que haya suficientes datos (con pocos datos el percentil 1% depende de 1-2 observaciones) y lo completaría con stress testing y backtesting.',
        },
        {
          short: '¿Conoces otro método de cálculo del VaR además del histórico y el paramétrico?',
          answer:
            'Sí, la simulación de Montecarlo: genera miles de escenarios aleatorios de los factores de riesgo con modelos estocásticos (volatilidades y correlaciones), valora la cartera en cada uno y toma el percentil. Es el más flexible y adecuado para instrumentos no lineales (opciones), pero tiene alto coste computacional y depende de las hipótesis del modelo.',
        },
      ],
    },
  ],
};
