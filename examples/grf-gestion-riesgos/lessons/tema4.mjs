import { shell } from './shared.mjs';

const fxLab = shell({
  title: 'Laboratorio divise',
  accent: '#6d28d9',
  body: `
<div class="tabs">
 <button class="tab on" data-t="ap">Apprezzamento e fattura</button>
 <button class="tab" data-t="fw">Tipo forward</button>
 <button class="tab" data-t="inf">Inflazione (PPA) e tipo reale</button>
 <button class="tab" data-t="hd">Copertura: forward vs opzione</button>
</div>

<section id="ap"><p class="lead">Esercizio base del professore: fattura in USD, cambio quotato <b>USD per 1 €</b> (indiretto per la Spagna).</p>
<div class="grid2"><div class="card">
 <label>Importo fattura (USD) <input id="fa" type="number" value="250000"></label>
 <label>Cambio iniziale (USD/€) <input id="c0" type="number" value="1.08" step="0.01"></label>
 <label>Cambio finale (USD/€) <input id="c1" type="number" value="1.15" step="0.01"></label>
</div><div class="card" id="apo"></div></div></section>

<section id="fw" class="hide"><p class="lead">TF = T<sub>A/B</sub> × (1 + i<sub>A</sub>·n/360) / (1 + i<sub>B</sub>·n/360), dove T<sub>A/B</sub> = unità di A per 1 unità di B e <b>i<sub>A</sub> va al numeratore</b>.</p>
<div class="grid2"><div class="card">
 <label>Valuta A (numeratore della quotazione) <input id="na" value="USD"></label>
 <label>Valuta B (1 unità di…) <input id="nb" value="EUR"></label>
 <label>Spot T (A per 1 B) <input id="sp" type="number" value="1.10" step="0.0001"></label>
 <label>Tasso i_A (%) <input id="ia" type="number" value="5.40" step="0.01"></label>
 <label>Tasso i_B (%) <input id="ib" type="number" value="3.00" step="0.01"></label>
 <label>Giorni n <input id="nd" type="number" value="90"></label>
</div><div class="card" id="fwo"></div></div></section>

<section id="inf" class="hide"><div class="grid2"><div class="card">
 <h2>PPA relativa</h2>
 <label>Spot S₀ (unità nazionali per 1 estera) <input id="s0" type="number" value="35" step="0.01"></label>
 <label>Inflazione paese nazionale (%) <input id="pn" type="number" value="30" step="0.1"></label>
 <label>Inflazione paese estero (%) <input id="pe" type="number" value="2" step="0.1"></label>
 <label>Anni (o frazione: 0,5 = 6 mesi) <input id="yr" type="number" value="1" step="0.5"></label>
 <div id="info"></div>
</div><div class="card">
 <h2>Tipo de cambio real</h2>
 <label>Tn nominale <input id="tn" type="number" value="1.10" step="0.0001"></label>
 <label>D* deflattore paese estero <input id="ds" type="number" value="104.0" step="0.1"></label>
 <label>D deflattore paese nazionale <input id="dn" type="number" value="108.2" step="0.1"></label>
 <div id="treo"></div>
</div></div></section>

<section id="hd" class="hide"><p class="lead">Esportatore che <b>incassa</b> o importatore che <b>paga</b> in USD tra qualche mese. Cambio in <b>€ per 1 USD</b> (diretto). Valori = caso Atlántica, domanda 7.</p>
<div class="grid2"><div class="card">
 <label>Ruolo <select id="role"><option value="exp">Esportatore (incassa USD) → teme deprezzamento USD → put</option><option value="imp">Importatore (paga USD) → teme apprezzamento USD → call</option></select></label>
 <label>Importo (USD) <input id="amt" type="number" value="1500000"></label>
 <label>Cambio forward (€/USD) <input id="fwd" type="number" value="0.920" step="0.001"></label>
 <label>Strike opzione (€/USD) <input id="k" type="number" value="0.940" step="0.001"></label>
 <label>Prima dell'opzione (€) <input id="pr" type="number" value="25000"></label>
 <label>Strategia <select id="st"><option value="combo">Forward + opzione per partecipare (esportatore: call, caso Atlántica · importatore: put)</option><option value="fw">Solo forward</option><option value="opt">Solo opzione protettiva</option><option value="none">Nessuna copertura</option></select></label>
 <label>Spot alla scadenza (€/USD) <input id="sT" type="range" min="0.80" max="1.05" step="0.005" value="0.98"><span id="sTv"></span></label>
</div><div class="card"><div id="hdo"></div><svg id="hg" viewBox="0 0 420 220" width="100%"></svg></div></div></section>

<script>
const $=id=>document.getElementById(id),v=id=>parseFloat($(id).value)||0;
const f=(x,d=2)=>Number(x).toLocaleString('it-IT',{minimumFractionDigits:d,maximumFractionDigits:d});
document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.remove('on'));t.classList.add('on');document.querySelectorAll('section').forEach(s=>s.classList.add('hide'));$(t.dataset.t).classList.remove('hide');});
function ap(){
 const F=v('fa'),a=v('c0'),b=v('c1'),e0=F/a,e1=F/b,ch=(b-a)/a,inv0=1/a,inv1=1/b,chu=(inv1-inv0)/inv0;
 const eurUp=b>a;
 $('apo').innerHTML='<div class="res">1) Valore iniziale = '+f(F,0)+' / '+a+' = <b>'+f(e0)+' €</b></div>'+
 '<div class="res">2) Servono '+(eurUp?'più':'meno')+' dollari per 1 € → l\\'euro si <b>'+(eurUp?'apprezza':'deprezza')+'</b> del ('+b+' − '+a+') / '+a+' = <b>'+f(ch*100)+'%</b></div>'+
 '<div class="res">Cambio inverso: 1/'+a+' = '+f(inv0,4)+' €/$ → 1/'+b+' = '+f(inv1,4)+' €/$ · il dollaro varia del <b>'+f(chu*100)+'%</b> (si '+(chu<0?'deprezza':'apprezza')+')</div>'+
 '<div class="res">3) Nuovo valore = '+f(F,0)+' / '+b+' = <b>'+f(e1)+' €</b> (differenza '+f(e1-e0)+' €)</div>'+
 '<div class="res '+(eurUp?'bad':'good')+'">4) <b>Esportatore</b> spagnolo (incassa $): '+(eurUp?'svantaggiato, riceve meno euro':'favorito, riceve più euro')+'</div>'+
 '<div class="res '+(eurUp?'good':'bad')+'"><b>Importatore</b> spagnolo (paga $): '+(eurUp?'favorito, paga meno euro':'svantaggiato, paga più euro')+'</div>'+
 '<div class="tip">⚠️ Chiediti sempre «quante unità di COSA per 1 unità di COSA?». Con USD/€ un numero più alto = euro più forte.</div>';
}
function fw(){
 const S=v('sp'),ia=v('ia')/100,ib=v('ib')/100,n=v('nd'),A=$('na').value,B=$('nb').value;
 const TF=S*(1+ia*n/360)/(1+ib*n/360);
 const prem=TF>S;
 $('fwo').innerHTML='<div class="res">TF = '+S+' × (1 + '+f(ia,4)+'·'+n+'/360) / (1 + '+f(ib,4)+'·'+n+'/360)</div>'+
 '<div class="res good"><span class="big">TF = '+f(TF,4)+' '+A+'/'+B+'</span></div>'+
 '<div class="res">Servono '+(prem?'più':'meno')+' '+A+' per 1 '+B+' a termine → '+B+' a <b>'+(prem?'premio':'sconto')+'</b> (si apprezza), '+A+' a <b>'+(prem?'sconto':'premio')+'</b>.</div>'+
 '<div class="tip">Regola: la valuta con il <b>tasso più alto</b> quota a <b>sconto</b> a termine (si deprezza), per rendere indifferente l\\'investimento (parità dei tassi). Atlántica: 3 mesi 1,1066; 6 mesi 1,1130 USD/€.</div>';
}
function inf(){
 const S=v('s0'),pn=v('pn')/100,pe=v('pe')/100,y=v('yr');
 const S1=S*(1+pn*y)/(1+pe*y), dep=(S1-S)/S;
 $('info').innerHTML='<div class="res">S₁ = S₀ × (1 + π_naz·t) / (1 + π_est·t) = '+S+' × '+f(1+pn*y,4)+' / '+f(1+pe*y,4)+' = <b>'+f(S1,4)+'</b></div>'+
 '<div class="res '+(S1>S?'bad':'good')+'">Servono '+(S1>S?'più':'meno')+' unità nazionali per 1 estera: la moneta nazionale si <b>'+(S1>S?'deprezza':'apprezza')+'</b> ('+f(dep*100,1)+'% di unità in più; approssimazione: π_naz − π_est = '+f((pn-pe)*y*100,1)+' punti)</div>'+
 '<div class="tip">Domanda sicura: «¿qué supone que un país tenga más inflación?» → per la PPA la sua moneta <b>se deprecia</b> (perde potere d\\'acquisto).</div>';
 const tr=v('tn')*v('ds')/v('dn');
 $('treo').innerHTML='<div class="res">Tr = Tn × D* / D = '+v('tn')+' × '+v('ds')+' / '+v('dn')+' = <b>'+f(tr,4)+'</b></div><div class="res">'+(tr<v('tn')?'Tr < Tn: in termini reali la valuta estera vale meno del nominale → i beni del paese estero sono più competitivi (caso Atlántica: euro più competitivo).':'Tr > Tn: in termini reali la valuta estera vale più del nominale.')+'</div>';
}
function hd(){
 const imp=$('role').value==='imp',Q=v('amt'),F=v('fwd'),K=v('k'),P=v('pr'),st=$('st').value;
 const val=s=>{ // euro result: exporter receives (+), importer pays (cost, shown positive)
  if(st==='none')return Q*s;
  if(st==='fw')return Q*F;
  if(st==='combo'){return imp? Q*F - Math.max(0,K-s)*Q + P : Q*F + Math.max(0,s-K)*Q - P;}
  // protective option: exporter put, importer call
  if(imp)return Q*Math.min(s,K)+P;return Q*Math.max(s,K)-P;};
 const s=v('sT');$('sTv').textContent=' '+f(s,3)+' €/USD';
 const r=val(s);
 $('hdo').innerHTML='<div class="res good"><span class="big">'+(imp?'Costo':'Incasso')+' netto: '+f(r,0)+' €</span></div>'+
  '<div class="res">Senza copertura: '+f(Q*s,0)+' € · con forward: '+f(Q*F,0)+' €</div>'+
  (st==='combo'?'<div class="res">'+(imp?'Put':'Call')+' (strike '+K+'): '+((imp?s<K:s>K)?'si esercita, guadagno '+f(Math.abs(s-K)*Q,0)+' €':'non si esercita, si perde la prima')+' · prima '+f(P,0)+' €</div>':'')+
  '<div class="tip">'+(imp?'Importatore: teme l\\'apprezzamento del USD → compra USD a termine o una <b>call</b>.':'Esportatore: teme il deprezzamento del USD → vende USD a termine o compra una <b>put</b>.')+' Il forward elimina il rischio ma anche il guadagno; l\\'opzione protegge e lascia il guadagno, al costo della prima.</div>';
 const xs=[],lo=0.80,hi=1.05;for(let i=0;i<=50;i++)xs.push(lo+(hi-lo)*i/50);
 const lines=[['none','#94a3b8'],['fw','#6d28d9'],[st,'#b91c1c']];
 const all=[];lines.forEach(([k])=>{const save=$('st').value;$('st').value=k;xs.forEach(x=>all.push(val(x)));$('st').value=save;});
 const mn=Math.min(...all),mx=Math.max(...all),X=x=>30+380*(x-lo)/(hi-lo),Y=y=>190-170*(y-mn)/((mx-mn)||1);
 let g='<line x1="30" x2="410" y1="190" y2="190" stroke="#cbd5e1"/>';
 lines.forEach(([k,col],j)=>{const save=$('st').value;$('st').value=k;let d='';xs.forEach((x,i)=>d+=(i?'L':'M')+X(x)+' '+Y(val(x)));$('st').value=save;g+='<path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="'+(j==2?3:2)+'"'+(j==2?'':' stroke-dasharray="5 4"')+'/>';});
 g+='<line x1="'+X(s)+'" x2="'+X(s)+'" y1="10" y2="190" stroke="#0f172a" stroke-dasharray="2 3"/><text x="30" y="210" font-size="11">'+lo+'</text><text x="410" y="210" font-size="11" text-anchor="end">'+hi+' €/USD</text><text x="220" y="210" font-size="11" text-anchor="middle" fill="#475569">grigio: senza · viola: forward · rosso: strategia scelta</text>';
 $('hg').innerHTML=g;
}
document.querySelectorAll('input,select').forEach(x=>x.addEventListener('input',()=>{ap();fw();inf();hd();}));ap();fw();inf();hd();
</script>`,
});

const posGame = shell({
  title: 'Gioco: esposizione, posizione e copertura',
  accent: '#6d28d9',
  body: `
<p class="lead">Per ogni situazione: <b>che tipo di rischio di cambio</b>? (lo schema vincente: quotazione → esposizione → posizione → strumento).</p>
<div class="card" id="g"><div class="row between"><span class="pill" id="pr"></span><span class="pill ok" id="sc"></span></div><h2 id="q"></h2><div class="grid3" id="o"></div><div class="fb" id="fb"></div><button class="btn" id="nx" style="display:none">Prossima ➜</button></div>
<script>
const Q=[
['Atlántica vende a Chicago, incasso in USD tra 6 mesi.',['Transaccional','Contable','Económico'],0,'Operazione firmata e non ancora eseguita. Posizione larga in USD → teme il deprezzamento del dollaro → vendere USD a termine o comprare put.'],
['Atlántica deve consolidare in euro il bilancio della filiale USA.',['Transaccional','Contable','Económico'],1,'Contable o de traslación: consolidamento dei bilanci di filiali in altre valute.'],
['Attivi in USD 4 M, passivi in USD 6,5 M.',['Transaccional','Contable','Económico'],2,'Económico (posición abierta). −2,5 M USD = posición CORTA → la danneggia l\\'apprezzamento del dollaro. ⚠️ La soluzione consegnata diceva “contable”: scrivi económico e motiva.'],
['Un\\'impresa ha più attivi che passivi in dollari. Che posizione ha?',['Larga: teme il deprezzamento del USD','Corta: teme l\\'apprezzamento del USD','Neutra'],0,'Attivi > passivi = larga → la danneggia la depreciación della valuta.'],
['Attivi 5 M USD a 9 mesi, passivi 5 M USD a 3 mesi. Tra il mese 3 e il 9?',['Neutra','Larga di 5 M USD','Corta di 5 M USD'],1,'Desfase de vencimientos: dopo aver pagato i passivi restano gli attivi → posizione larga, teme il deprezzamento del USD.'],
['Un importatore spagnolo pagherà 2 M USD tra 6 mesi. Come si copre?',['Vende USD a termine / compra put','Compra USD a termine / compra call','Non serve copertura'],1,'Posizione corta in USD: teme l\\'apprezzamento → comprar USD a plazo o call.'],
['Temo che il cambio salga: futures?',['Compro futures','Vendo futures','Non si usano i futures'],0,'Regola: se temo che salga compro futures; se temo che scenda vendo futures.'],
['Un\\'azione Apple quotata in dollari, posseduta da un residente in Spagna, è una divisa?',['Sì','No'],1,'No: azioni, obbligazioni, pagarés e letras NON sono divise. Divisa = depositi bancari in valuta e mezzi di pagamento che li muovono.'],
];
let i=0,ok=0,d=false;const $=x=>document.getElementById(x);
function r(){d=false;$('pr').textContent=(i+1)+' / '+Q.length;$('sc').textContent='Punti: '+ok;$('q').textContent=Q[i][0];$('fb').innerHTML='';$('nx').style.display='none';$('o').innerHTML='';Q[i][1].forEach((c,j)=>{const b=document.createElement('button');b.className='opt';b.textContent=c;b.onclick=()=>{if(d)return;d=true;$('o').children[Q[i][2]].classList.add('right');if(j===Q[i][2]){ok++;$('fb').innerHTML='<div class="good">✅ '+Q[i][3]+'</div>'}else{b.classList.add('wrong');$('fb').innerHTML='<div class="bad">❌ '+Q[i][3]+'</div>'}$('sc').textContent='Punti: '+ok;$('nx').style.display='inline-block'};$('o').appendChild(b)})}
$('nx').onclick=()=>{i++;if(i<Q.length)r();else $('g').innerHTML='<h2>Risultato: '+ok+' / '+Q.length+'</h2><button class="btn" onclick="location.reload()">Ricomincia</button>'};r();
</script>`,
});

export default {
  file: 'GRF-Tema4-Riesgo-de-cambio',
  name: 'GRF · Tema 4 · Gestión del riesgo de cambio',
  description:
    'Divise e mercato Forex, quotazione diretta/indiretta, apprezzamento e deprezzamento, tipo reale, PPA, parità dei tassi e Fisher, tipi di esposizione (transaccional, contable, económico), posizioni, forward, FXA, futures, opzioni e swap. Con laboratorio e casi Atlántica/Órbigo.',
  kicker: 'TEMA 4 · RIESGO DE CAMBIO',
  footer: 'Gestión de Riesgos Financieros · Tema 4 · Riesgo de cambio',
  accent: '#6d28d9',
  scenes: [
    {
      kind: 'slide',
      layout: 'cover',
      kicker: 'GESTIÓN DE RIESGOS FINANCIEROS · TEMA 4',
      title: 'Gestión del riesgo de cambio',
      subtitle:
        'Quanto mi costa il movimento di una valuta, e come mi copro? Il tema con più casi pratici.',
      chips: [
        {
          head: 'Esercizio probabile',
          body: 'Fattura in USD: apprezzamento %, nuovo valore, chi ci perde',
        },
        { head: 'Calcolo', body: "Tipo forward · effetto dell'inflazione (PPA)" },
        { head: 'Copertura', body: 'Forward vs opzioni (call/put) · swap · futures' },
        { head: 'Trappola', body: "«Un'azione è una divisa?» → NO" },
      ],
      narration: [
        'Tema 4, il rischio di cambio. È il tema con più casi pratici: il professore ha insistito su apprezzamento e deprezzamento, forward, inflazione e coperture.',
        {
          spot: 'chip3',
          say: "E c'è una domanda trappola annunciata: non tutto ciò che è in valuta estera è una divisa. Un'azione non lo è.",
        },
      ],
    },
    {
      kind: 'slide',
      layout: 'cards',
      title: 'Divisa, mercato e quotazione',
      cols: 3,
      cards: [
        {
          head: "💶 Cos'è una divisa",
          color: 'violet',
          size: 14,
          body: [
            'Attivo in moneta diversa da quella del paese di <b>residenza</b>: <b>depósitos bancarios</b> in valuta e mezzi di pagamento (assegni, bonifici).',
            '<b>NO</b>: acciones, obligaciones, pagarés, letras, conti dei non residenti.',
          ],
        },
        {
          head: '🌍 Forex',
          color: 'blue',
          size: 14,
          body: [
            'Decentralizzato, mondiale, 24 ore, ~5 trilioni $ al giorno. USD 60%, EUR 24%.',
            'Spot: entro 2 giorni lavorativi · Forward: oltre 2 giorni, data fissata.',
          ],
        },
        {
          head: '🔁 Quotazione',
          color: 'amber',
          size: 14,
          body: [
            '<b>Directa</b>: moneta nazionale per 1 estera (0,9091 €/USD).',
            '<b>Indirecta</b>: estera per 1 nazionale (1,10 USD/€, quella del BCE).',
            'Inverso: 1/1,10 = 0,9091.',
          ],
        },
      ],
      bottom: {
        kind: 'trap',
        html: "Apreciación/depreciación = decisa dal <b>mercato</b> (cambio flessibile); revaluación/devaluación = decisa dall'<b>autorità</b> (cambio fisso). Prima di dire chi si apprezza chiediti: «quante unità di COSA per 1 unità di COSA?»",
      },
      narration: [
        {
          spot: 'card0',
          say: 'Una divisa è un deposito bancario in valuta estera, o un mezzo di pagamento che lo muove, posseduto da un residente. Azioni, obbligazioni e cambiali non sono divise.',
        },
        {
          spot: 'card2',
          say: "La quotazione diretta esprime quante unità nazionali servono per una estera; l'indiretta il contrario. Per l'euro il BCE usa l'indiretta: dollari per un euro.",
        },
        {
          spot: 'bottom',
          say: 'È qui che si sbaglia di più: prima di dire chi si apprezza, chiediti sempre quante unità di cosa per una unità di cosa.',
        },
      ],
    },
    {
      kind: 'slide',
      layout: 'formula',
      title: 'Esercizio base: fattura da 250.000 USD',
      formulas: [
        { label: 'DATI' },
        { f: '1,08 USD/€ → 1,15 USD/€', size: 17 },
        { label: '1 · VALORE INIZIALE' },
        { f: '250.000 / 1,08 = 231.481,48 €', size: 16 },
        { label: '2 · APPREZZAMENTO EURO' },
        { f: '(1,15 − 1,08) / 1,08 = +6,48%', size: 16 },
        { f: 'dollaro: 0,9259 → 0,8696 €/$ = −6,09%', size: 15 },
        { label: '3 · NUOVO VALORE' },
        { f: '250.000 / 1,15 = 217.391,30 €', size: 16 },
      ],
      example: {
        kind: 'answer',
        html: [
          "Servono <b>più dollari</b> per 1 €: l'<b>euro si apprezza</b>, il dollaro si deprezza.",
          'La fattura vale <b>14.090,18 € in meno</b>.',
          '<b>Esportatore spagnolo</b> (incassa 250.000 $): <b>svantaggiato</b>, riceve meno euro.',
          '<b>Importatore spagnolo</b> (paga 250.000 $): <b>favorito</b>, spende meno euro.',
          'Effetto <b>inflazione</b>: il paese con più inflazione vede la sua moneta <b>deprezzarsi</b> (PPA).',
        ],
      },
      narration: [
        {
          spot: 'formulas',
          say: "Questo è esattamente l'esempio del professore. Il cambio passa da uno virgola zero otto a uno virgola quindici dollari per euro. Il valore iniziale è duecentotrentunomila euro; l'euro si apprezza del sei virgola quarantotto per cento; e la fattura passa a duecentodiciassettemila euro.",
        },
        {
          spot: 'example',
          say: "L'interpretazione è fondamentale: l'esportatore che incassa dollari ci perde, l'importatore che paga in dollari ci guadagna.",
        },
      ],
    },
    {
      kind: 'slide',
      layout: 'table',
      title: 'Cosa muove il cambio: teorie',
      columns: ['Teoria / fattore', 'Idea', 'Formula'],
      widths: [210, 430, 280],
      rowHeight: 50,
      rows: [
        [
          'PPA (paridad poder adquisitivo)',
          'Ley del precio único: più inflazione → la moneta si <b>deprezza</b>',
          'S₁ = S₀ × (1+π_naz) / (1+π_est)',
        ],
        [
          'Paridad de tipos de interés',
          'Differenza forward − spot = differenziale dei tassi',
          'TF = S × (1+i_A·n/360) / (1+i_B·n/360)',
        ],
        [
          'Fisher',
          'Cerrada: rendimenti reali uguali. Abierta: la moneta col tasso alto a lungo si indebolisce',
          'i ≈ i_real + π',
        ],
        ['Tipo real', 'Prezzo relativo dei beni: competitività', 'Tr = Tn × D* / D'],
        [
          'Fattori',
          'Inflazione ↑ → si deprezza · tassi ↑ → si apprezza (a breve) · reddito ↑ → più import → si deprezza',
          '—',
        ],
      ],
      bottom: {
        kind: 'example',
        html: "1 € = 35 TRY, inflazione Turchia 30%, Eurozona 2% → S₁ = 35 × 1,30 / 1,02 = <b>44,61 TRY/€</b>: la lira si deprezza; male per l'esportatore spagnolo che incassa in lire.",
      },
      narration: [
        {
          spot: 'table',
          say: "Le teorie che spiegano il cambio. Domanda sicura: cosa succede al cambio se un paese ha più inflazione? Per la parità del potere d'acquisto, la sua moneta si deprezza.",
        },
        {
          spot: 'bottom',
          say: 'Esempio con la lira turca: con il trenta per cento di inflazione contro il due, servono quarantaquattro lire per un euro invece di trentacinque.',
        },
      ],
    },
    {
      kind: 'slide',
      layout: 'cards',
      title: 'Tipi di esposizione e posizioni',
      cols: 3,
      areaH: 230,
      cards: [
        {
          head: 'Transaccional',
          color: 'violet',
          body: [
            'Operazioni in valuta <b>firmate ma non eseguite</b> (incassi o pagamenti futuri).',
            '<i>Vendita firmata ieri, incasso tra 6 mesi.</i>',
          ],
        },
        {
          head: 'Contable (traslación)',
          color: 'blue',
          body: [
            '<b>Consolidamento</b> dei bilanci di filiali in altre valute.',
            '<i>Filiale USA nel consolidato in euro.</i>',
          ],
        },
        {
          head: 'Económico',
          color: 'amber',
          body: [
            'Diverse posizioni di <b>attivi e passivi</b> in valuta; competitività.',
            '<i>4 M USD attivi, 6,5 M USD passivi.</i>',
          ],
        },
      ],
      bottom: {
        kind: 'remember',
        size: 14,
        html: [
          "<b>Larga</b>: attivi > passivi in valuta → la danneggia il <b>deprezzamento</b> della valuta. <b>Corta</b>: attivi < passivi → la danneggia l'<b>apprezzamento</b>. <b>Neutra</b>: uguali.",
          "<b>Desfase de vencimientos</b>: se gli attivi scadono dopo i passivi, nel periodo intermedio c'è una posizione larga (e viceversa).",
          '⚠️ A07 situazione C: scrivi <b>económico</b> (non contable) e motiva con la definizione.',
        ],
      },
      narration: [
        {
          spot: 'card0',
          say: 'Tre tipi di esposizione: transazionale, per operazioni già firmate; contabile, per il consolidamento delle filiali; economica, per la differenza tra attivi e passivi in valuta.',
        },
        {
          spot: 'bottom',
          say: 'Poi la posizione: larga se ho più attivi che passivi in valuta, e allora temo che la valuta si deprezzi; corta nel caso opposto, e temo che si apprezzi.',
        },
      ],
    },
    {
      kind: 'interactive',
      title: 'Gioco: esposizione, posizione e copertura',
      html: posGame,
      narration: ['Allenati con le situazioni dei casi Atlántica e Órbigo.'],
    },
    {
      kind: 'slide',
      layout: 'table',
      title: 'Instrumentos de cobertura',
      columns: ['Strumento', 'Come funziona', 'Regola / nota'],
      widths: [170, 470, 280],
      rowHeight: 56,
      size: 12.5,
      rows: [
        [
          'Forward',
          "Accordo OTC che fissa <b>oggi</b> il cambio di un'operazione futura",
          'Elimina il rischio e anche il guadagno',
        ],
        [
          'Futuros',
          'Mercato organizzato, ajuste diario, cámara de compensación',
          'Temo che salga → compro; che scenda → vendo',
        ],
        [
          'Opciones',
          'Diritto, non obbligo, di comprare (call) o vendere (put) a uno strike pagando una <b>prima</b>',
          'Importatore → call · Esportatore → put',
        ],
        [
          'Swap de divisas',
          "Scambio dei principali, ognuno paga gli interessi dell'altro, a scadenza si riscambiano allo stesso cambio iniziale",
          'Copertura di lungo periodo; rischio di controparte',
        ],
        [
          'FXA',
          'Forward-forward: si liquida solo la <b>differenza</b>, senza scambiare divise',
          'Positivo: paga la banca',
        ],
        [
          'Break / range / participating fwd',
          'Forward cancellabile · banda di cambi a costo zero · copre il 100% e condivide il guadagno',
          'Derivati a plazo (A07, d. 8)',
        ],
      ],
      narration: [
        {
          spot: 'table',
          say: "Gli strumenti di copertura. Il forward fissa oggi un cambio certo: elimina il rischio ma anche il possibile guadagno. Le opzioni proteggono e lasciano il guadagno, pagando una prima: l'importatore compra call, l'esportatore compra put.",
        },
        'Lo swap di divise è la traccia cinque della domanda aperta: scambio dei capitali, degli interessi, e riscambio finale allo stesso cambio iniziale. Il rischio principale è quello di controparte.',
      ],
    },
    {
      kind: 'interactive',
      title: 'Laboratorio divise',
      html: fxLab,
      narration: [
        'Usa il laboratorio: calcola il forward del caso Atlántica e muovi il cursore del cambio per vedere quando conviene la call.',
      ],
    },
    {
      kind: 'quiz',
      title: 'Verifica Tema 4 · stile esame',
      narration: ['Verifica finale sul rischio di cambio.'],
      questions: [
        {
          vf: false,
          text: 'Si un país tiene más inflación que otro, su moneda tiende a apreciarse.',
          why: "FALSO. Per la PPA tende a deprezzarsi, perché perde potere d'acquisto.",
        },
        {
          vf: false,
          text: 'Una empresa con más activos que pasivos en dólares tiene una posición corta.',
          why: 'FALSO. È una posizione larga; la danneggia il deprezzamento del dollaro.',
        },
        {
          vf: true,
          text: 'La divisa con mayor tipo de interés cotiza con descuento en el mercado a plazo.',
          why: 'VERDADERO. Per la parità dei tassi il suo forward compensa il differenziale di interessi.',
        },
        {
          vf: false,
          text: 'Las acciones de Apple que posee un residente en España son divisas.',
          why: 'FALSO. Azioni e obbligazioni non sono divise: lo sono i depositi bancari in valuta e i mezzi di pagamento.',
        },
        {
          q: 'Un importador español que pagará en dólares dentro de 6 meses debe:',
          options: [
            'Vender dólares a plazo',
            'Comprar dólares a plazo o una call sobre el dólar',
            'Comprar una put',
            'No hacer nada',
          ],
          correct: 1,
          why: "Posizione corta in USD, teme l'apprezzamento del dollaro.",
        },
        {
          q: 'Consolidar las cuentas de una filial en México genera riesgo de cambio:',
          options: ['Transaccional', 'Contable (de traslación)', 'Económico', 'De liquidación'],
          correct: 1,
          why: 'Consolidamento = contable.',
        },
        {
          q: 'Si el USD/EUR pasa de 1,25 a 1,10:',
          options: [
            'El euro se aprecia',
            'El euro se deprecia y los exportadores europeos ganan competitividad',
            'El dólar se deprecia',
            'No cambia nada',
          ],
          correct: 1,
          why: "Per 1 € ottengo meno dollari: l'euro si deprezza.",
        },
        {
          q: 'La diferencia entre forward y futuro es que el futuro:',
          options: [
            'Es OTC',
            'Cotiza en mercado organizado con ajuste diario y cámara de compensación',
            'No tiene riesgo de mercado',
            'Siempre acaba con entrega física',
          ],
          correct: 1,
          why: 'Il futuro è standardizzato e negoziato in mercato organizzato.',
        },
        {
          q: '1,10 USD/€, i_USD = 5,40%, i_EUR = 3,00%. El forward a 3 meses es:',
          options: ['1,0934 USD/€', '1,1000 USD/€', '1,1066 USD/€', '1,1264 USD/€'],
          correct: 2,
          why: '1,10 × (1 + 0,054·90/360) / (1 + 0,03·90/360) = 1,1066: euro a premio.',
        },
        {
          short:
            '1 € = 1,08 USD y pasa a 1,15 USD. Una empresa tiene una factura de 250.000 USD. ¿Qué moneda se aprecia, en qué porcentaje, y quién sale perjudicado?',
          answer:
            'Valor inicial 250.000/1,08 = 231.481,48 €; final 250.000/1,15 = 217.391,30 €. El euro se aprecia un (1,15−1,08)/1,08 = 6,48% y el dólar se deprecia un 6,09% (0,9259 → 0,8696 €/$). Sale perjudicado el exportador español que cobra en dólares (recibe 14.090 € menos) y favorecido el importador que paga en dólares.',
        },
        {
          short: 'Explica el funcionamiento, ventajas y riesgos de un swap de divisas.',
          answer:
            'Contrato OTC en el que dos partes intercambian el principal inicial en dos monedas al tipo de contado, se pagan los intereses (fijos o variables) en la moneda recibida y al vencimiento se devuelven los principales al mismo tipo de cambio inicial. Ventajas: cobertura del riesgo de cambio a medio-largo plazo y acceso a financiación en divisa más barata aprovechando la ventaja de cada parte en su mercado. Riesgos: de contraparte (impago, típico OTC), de mercado (tipos de interés y de cambio) y menor liquidez si se quiere salir antes.',
        },
      ],
    },
  ],
};
