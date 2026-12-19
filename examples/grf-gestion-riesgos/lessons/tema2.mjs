import { shell } from './shared.mjs';

const creditLab = shell({
  title: 'Laboratorio rischio di credito',
  accent: '#0f766e',
  body: `
<div class="tabs">
 <button class="tab on" data-t="z">Z-Score de Altman</button>
 <button class="tab" data-t="pe">Pérdida esperada</button>
 <button class="tab" data-t="ltv">LTV</button>
 <button class="tab" data-t="hhi">HHI (concentración)</button>
 <button class="tab" data-t="sc">Credit scoring</button>
</div>

<section id="z">
<p class="lead">Inserisci i dati di bilancio (stessa unità, es. migliaia di €). Valori iniziali = esercizio svolto del riassunto (Z = 2,421). All'esame i <b>coefficienti te li danno</b>: devi sapere cosa sono X1…X5 e <b>interpretare la zona</b>.</p>
<div class="grid2">
 <div class="card">
  <label>Modello <select id="zm"><option value="q">Imprese quotate (Altman 1968)</option><option value="nq">Grandi non quotate</option><option value="py">PYMES</option></select></label>
  <label>Activo total <input id="at" type="number" value="1000"></label>
  <label>Activo corriente <input id="ac" type="number" value="400"></label>
  <label>Pasivo corriente <input id="pc" type="number" value="250"></label>
  <label>Beneficios retenidos (reservas) <input id="rs" type="number" value="120"></label>
  <label>BAI / BAII (EBIT) <input id="bai" type="number" value="80"></label>
  <label id="l4">Capitalización bursátil (nº acciones × precio) <input id="cap" type="number" value="600"></label>
  <label>Deuda total (valor contable) <input id="dt" type="number" value="500"></label>
  <label>Ventas <input id="vt" type="number" value="1100"></label>
 </div>
 <div class="card"><div id="zres"></div><svg id="gauge" viewBox="0 0 420 90" width="100%"></svg></div>
</div>
</section>

<section id="pe" class="hide"><div class="grid2"><div class="card">
 <label>EAD – exposición al default (€) <input id="ead" type="number" value="1000000"></label>
 <label>PD – probabilidad de default (%) <input id="pd" type="number" value="1.06" step="0.01"></label>
 <label>Tasa de recuperación (%) <input id="rec" type="number" value="40"></label>
</div><div class="card" id="peres"></div></div></section>

<section id="ltv" class="hide"><div class="grid2"><div class="card">
 <label>Importe del préstamo <input id="lp" type="number" value="200000"></label>
 <label>Valor de tasación de la garantía <input id="lg" type="number" value="220000"></label>
</div><div class="card" id="ltvres"></div></div></section>

<section id="hhi" class="hide"><div class="grid2"><div class="card">
 <p>Quote o importi di ogni partita (uno per riga). Valori = Santander 2021 per zona geografica.</p>
 <textarea id="hv" rows="9">28
15
18
14
4
13
6
2</textarea>
</div><div class="card" id="hhires"></div></div></section>

<section id="sc" class="hide"><div class="grid2"><div class="card">
 <p>Esempio slide 80: valore × coefficiente per variabile.</p>
 <table id="sct"><tr><th class="l">Variabile</th><th>Valore</th><th>Coef.</th></tr></table>
</div><div class="card" id="scres"></div></div></section>

<script>
const $=id=>document.getElementById(id), v=id=>parseFloat($(id).value)||0;
const f=(x,d=3)=>Number(x).toLocaleString('it-IT',{minimumFractionDigits:d,maximumFractionDigits:d});
document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.remove('on'));t.classList.add('on');document.querySelectorAll('section').forEach(s=>s.classList.add('hide'));$(t.dataset.t).classList.remove('hide');});
const MODELS={
 q:{c:[1.2,1.4,3.3,0.6,0.99],lo:1.81,hi:2.99,x4:'Capitalización bursátil (nº acciones × precio)',x4d:'valor de mercado / deuda total'},
 nq:{c:[0.717,0.847,3.107,0.42,0.998],lo:1.23,hi:2.9,x4:'Fondos propios (valor contable)',x4d:'fondos propios / deuda total'},
 py:{c:[6.56,3.26,6.72,1.05],lo:1.1,hi:2.6,x4:'Fondos propios (valor contable)',x4d:'fondos propios / activo total'}};
function z(){
 const m=MODELS[$('zm').value]; $('l4').firstChild.textContent=m.x4+' ';
 const at=v('at'); const X=[(v('ac')-v('pc'))/at, v('rs')/at, v('bai')/at, $('zm').value==='py'? v('cap')/at : v('cap')/v('dt'), v('vt')/at];
 const names=['X1 = fondo de maniobra / AT','X2 = beneficios retenidos / AT','X3 = BAI (EBIT) / AT','X4 = '+m.x4d,'X5 = ventas / AT'];
 let Z=0,h='<h2>Calcolo</h2>';
 m.c.forEach((c,i)=>{Z+=c*X[i];h+='<div class="res">'+names[i]+' = <b>'+f(X[i])+'</b> → '+c+' × '+f(X[i])+' = '+f(c*X[i])+'</div>';});
 if(m.c.length===4)h+='<div class="res" style="opacity:.6">X5 non usato nel modello PYMES</div>';
 const zone=Z<m.lo?['bad','Zona de quiebra / distress: alta probabilità di insolvenza']:Z>m.hi?['good','Zona sana / segura: bassa probabilità di insolvenza']:['','Zona gris: non si può classificare con certezza, serve analisi più approfondita'];
 h+='<div class="res '+zone[0]+'"><span class="big">Z = '+f(Z)+'</span><br>'+zone[1]+' (soglie '+f(m.lo,2)+' – '+f(m.hi,2)+')</div>';
 h+='<div class="tip">✍️ «Según el modelo Z de Altman, la empresa se sitúa en <b>'+(Z<m.lo?'zona de quiebra':Z>m.hi?'zona segura':'zona gris')+'</b>…» + indica la variabile più debole e cosa la migliorerebbe.</div>';
 $('zres').innerHTML=h;
 const max=Math.max(5,Z+0.5), sx=x=>10+400*Math.min(x,max)/max;
 $('gauge').innerHTML='<rect x="10" y="30" width="'+(sx(m.lo)-10)+'" height="22" fill="#fecaca"/><rect x="'+sx(m.lo)+'" y="30" width="'+(sx(m.hi)-sx(m.lo))+'" height="22" fill="#fde68a"/><rect x="'+sx(m.hi)+'" y="30" width="'+(410-sx(m.hi))+'" height="22" fill="#bbf7d0"/>'+
  '<text x="'+sx(m.lo)+'" y="68" font-size="11" text-anchor="middle">'+m.lo+'</text><text x="'+sx(m.hi)+'" y="68" font-size="11" text-anchor="middle">'+m.hi+'</text>'+
  '<polygon points="'+(sx(Z)-7)+',10 '+(sx(Z)+7)+',10 '+sx(Z)+',28" fill="#0f172a"/><text x="'+sx(Z)+'" y="86" font-size="12" font-weight="700" text-anchor="middle">Z</text>';
}
function pe(){
 const lgd=1-v('rec')/100, P=v('ead')*v('pd')/100*lgd;
 $('peres').innerHTML='<div class="res">LGD = 1 − tasa de recuperación = <b>'+f(lgd*100,1)+'%</b></div><div class="res">PE = EAD × PD × LGD = '+f(v('ead'),0)+' × '+f(v('pd')/100,4)+' × '+f(lgd,2)+'</div><div class="res good"><span class="big">PE = '+f(P,2)+' €</span></div><div class="tip">La <b>pérdida esperada</b> si copre con <b>provisiones</b>; la <b>inesperada</b> (PI = EAD × σ<sub>PD</sub> × LGD × k) con <b>capital</b>. Trappola V/F: è al contrario se dicono il contrario!</div>';
}
function ltv(){
 const r=v('lp')/v('lg');
 $('ltvres').innerHTML='<div class="res">LTV = préstamo / tasación = <b>'+f(r*100,1)+'%</b></div><div class="res '+(r>0.8?'bad':'good')+'">'+(r>0.8?'> 80%: garanzia con poco margine, rischio alto. Se l\\'immobile perde più del '+f((1-r)*100,1)+'% la banca non recupera tutto.':'≤ 80%: la garanzia copre il prestito con margine.')+'</div><div class="tip">Confronta: 200.000 su 220.000 → 90,9% · 30.000 su 43.000 → 69,8% (migliore per la banca, ma un terreno è meno liquido).</div>';
}
function hhi(){
 const x=$('hv').value.split(/[\\n;]+/).map(s=>parseFloat(s.replace(',','.'))).filter(a=>!isNaN(a)&&a>0);
 const n=x.length,t=x.reduce((a,b)=>a+b,0),s=x.map(a=>a/t),SS=s.reduce((a,b)=>a+b*b,0),H=(SS-1/n)/(1-1/n);
 $('hhires').innerHTML='<div class="res">n = '+n+' · SS = Σ s² = <b>'+f(SS,4)+'</b></div><div class="res">HHI = (SS − 1/n) / (1 − 1/n) = ('+f(SS,4)+' − '+f(1/n,4)+') / '+f(1-1/n,4)+'</div><div class="res '+(H<0.2?'good':H>0.4?'bad':'')+'"><span class="big">HHI = '+f(H,3)+'</span><br>'+(H<0.1?'Concentrazione molto bassa (diversificato)':H<0.2?'Concentrazione bassa':H<0.4?'Concentrazione media':'Concentrazione alta')+'</div><div class="tip">⚠️ Non sommare le righe “del cual”: sono già incluse. Vicino a 0 = diversificato, vicino a 1 = concentrato.</div>';
}
const SC=[['Edad',42,0.5],['Estado civil (casado=10)',10,1],['Profesión',10,3],['Antigüedad laboral',16,0.5],['Ingresos (miles)',60,0.15],['Vivienda propia (=20)',20,3],['Zona (A=3)',3,10]];
SC.forEach((r,i)=>{$('sct').insertAdjacentHTML('beforeend','<tr><td class="l">'+r[0]+'</td><td><input id="sv'+i+'" type="number" value="'+r[1]+'" style="width:80px;display:inline"></td><td>'+r[2]+'</td></tr>');});
function sc(){let T=0;SC.forEach((r,i)=>T+=v('sv'+i)*r[2]);
 $('scres').innerHTML='<div class="res"><span class="big">Punteggio = '+f(T,1)+'</span></div><div class="res '+(T>100?'good':T>70?'':'bad')+'">'+(T>100?'> 100: solvente → otorgar crédito':T>70?'71–100: dudosa → pedir más datos (circuito tradicional / comité)':'0–70: insolvente → denegar')+'</div>';}
document.querySelectorAll('input,select,textarea').forEach(x=>x.addEventListener('input',()=>{z();pe();ltv();hhi();sc();}));
z();pe();ltv();hhi();sc();
</script>`,
});

const typesGame = shell({
  title: 'Gioco: che tipo di rischio di credito?',
  accent: '#0f766e',
  body: `
<p class="lead">Soluzione dell'<b>actividad 3</b> e dintorni. Scegli il sottotipo corretto.</p>
<div class="card" id="g"><div class="row between"><span class="pill" id="pr"></span><span class="pill ok" id="sc"></span></div><h2 id="q"></h2><div class="grid3" id="o"></div><div class="fb" id="fb"></div><button class="btn" id="nx" style="display:none">Prossima ➜</button></div>
<script>
const C=['Contraparte','Liquidación','Sustitución de activos','País – transferencia','País – soberano','País – macroeconómico'];
const Q=[['Bolivia ha scarsità di moneta estera: il debitore non riesce a pagare in dollari.','País – transferencia'],['ANSUR sostituisce il macchinario dato in garanzia con uno di valore inferiore.','Sustitución de activos'],['El Corte Inglés non riceve la conferma di esecuzione di un pagamento per un guasto del sistema.','Liquidación'],['L\\'India alza molto i tassi dopo una forte correzione monetaria e i residenti faticano a pagare all\\'estero.','País – macroeconómico'],['La ricevuta della carta torna indietro per mancanza di fondi del cliente.','Contraparte'],['Il Venezuela non paga i debiti con le grandi imprese.','País – soberano'],['In uno swap di valute l\\'altra parte fallisce e non consegna.','Contraparte']];
let i=0,ok=0,d=false;const $=x=>document.getElementById(x);
function r(){d=false;$('pr').textContent=(i+1)+' / '+Q.length;$('sc').textContent='Punti: '+ok;$('q').textContent=Q[i][0];$('fb').innerHTML='';$('nx').style.display='none';$('o').innerHTML='';C.forEach(c=>{const b=document.createElement('button');b.className='opt';b.textContent=c;b.onclick=()=>{if(d)return;d=true;[...$('o').children].forEach(x=>{if(x.textContent===Q[i][1])x.classList.add('right')});if(c===Q[i][1]){ok++;$('fb').innerHTML='<div class="good">✅ Giusto!</div>'}else{b.classList.add('wrong');$('fb').innerHTML='<div class="bad">❌ Era <b>'+Q[i][1]+'</b></div>'}$('sc').textContent='Punti: '+ok;$('nx').style.display='inline-block'};$('o').appendChild(b)})}
$('nx').onclick=()=>{i++;if(i<Q.length)r();else $('g').innerHTML='<h2>Risultato: '+ok+' / '+Q.length+'</h2><button class="btn" onclick="location.reload()">Ricomincia</button>'};r();
</script>`,
});

export default {
  file: 'GRF-Tema2-Riesgo-de-credito',
  name: 'GRF · Tema 2 · Gestión del riesgo de crédito',
  description:
    'Definizione e tipi di rischio di credito, fattori, rating e prima de riesgo, modelli (scoring, rating), Z-Score di Altman, pérdida esperada (EAD·PD·LGD), LTV, HHI e matrice di transizione. Con calcolatori e domande tipo esame.',
  kicker: 'TEMA 2 · RIESGO DE CRÉDITO',
  footer: 'Gestión de Riesgos Financieros · Tema 2 · Riesgo de crédito',
  accent: '#0f766e',
  scenes: [
    {
      kind: 'slide',
      layout: 'cover',
      kicker: 'GESTIÓN DE RIESGOS FINANCIEROS · TEMA 2',
      title: 'Gestión del riesgo de crédito',
      subtitle:
        'Il debitore pagherà? Come lo misuriamo (Z-Score, PD, LGD, rating) e come ci proteggiamo.',
      chips: [
        {
          head: 'Esercizio quasi certo',
          body: 'Z-Score de Altman: calcolo di X1…X5 e interpretazione della zona',
        },
        { head: 'Formula chiave', body: 'Pérdida esperada = EAD × PD × LGD' },
        { head: 'Test / V/F', body: 'Garantías (relazione inversa) · morosidad · PE vs PI' },
        { head: 'Domanda aperta', body: 'Traccia 4: il modello Z-Score di Altman' },
      ],
      narration: [
        'Benvenuto al Tema 2, il rischio di credito: il rischio più importante per le banche.',
        {
          spot: 'chip0',
          say: 'Il professore ha detto che lo Z-Score di Altman è quasi certo: ti darà i dati di bilancio e i coefficienti, tu devi sapere cosa sono X1, X2, X3, X4 e X5 e, soprattutto, interpretare il risultato.',
        },
        {
          spot: 'chip1',
          say: 'La formula più importante del tema è la perdita attesa: EAD per PD per LGD.',
        },
      ],
    },
    {
      kind: 'slide',
      layout: 'cards',
      title: "Cos'è il riesgo de crédito",
      cols: 3,
      areaH: 230,
      cards: [
        {
          head: '1 · Composición y evolución',
          color: 'teal',
          body: [
            'Concentración del crédito (ICI, HHI)',
            'Crecimiento de la cartera (crédito privado / PIB)',
          ],
        },
        {
          head: '2 · Calidad del crédito',
          color: 'blue',
          body: [
            'Morosidad (riflette il rischio concesso <b>nel passato</b>)',
            'Características: LTV > 80%, credito in valuta = negativo',
          ],
        },
        {
          head: '3 · Absorción de pérdidas',
          color: 'green',
          body: [
            'Provisiones y cobertura',
            'Margen de las operaciones; capitale (APR = attivo × ponderazione)',
          ],
        },
      ],
      bottom: {
        kind: 'remember',
        size: 15,
        html: [
          "Banco de España: possibilità di subire perdite per l'<b>incumplimiento</b> del debitore dei suoi obblighi contrattuali. Perdita possibile = <b>principal + intereses</b>; inadempimento <b>temporal</b> (mora) o <b>definitivo</b>.",
          'Un <b>declassamento</b> del rating → prima de riesgo più alta → il nuovo debito costa di più (gli investitori chiedono compenso per una PD maggiore).',
        ],
      },
      narration: [
        {
          spot: 'bottom',
          say: 'Il rischio di credito è la possibilità di perdere perché il debitore non paga: capitale più interessi, in modo temporaneo o definitivo.',
        },
        {
          spot: 'card0',
          say: 'Per analizzarlo si guardano tre aspetti: composizione ed evoluzione del portafoglio, cioè concentrazione e crescita; qualità del credito, cioè morosità e caratteristiche; e capacità di assorbire perdite con accantonamenti, margini e capitale.',
        },
        {
          spot: 'card1',
          say: 'Attenzione a una frase da vero o falso: una morosità bassa non garantisce che il rischio attuale sia basso, perché riflette crediti concessi in passato.',
        },
      ],
    },
    {
      kind: 'slide',
      layout: 'table',
      title: 'Tipos de riesgo de crédito',
      columns: ['Tipo', 'Definizione', 'Esempio'],
      widths: [190, 430, 300],
      rowHeight: 44,
      rows: [
        [
          'Contraparte',
          'Una parte non adempie i suoi obblighi (insolvenza, fallimento)',
          "swap in cui l'altra parte non consegna; carta rifiutata per fondi",
        ],
        [
          'Liquidación',
          'Nella fase finale lo scambio non si completa per problemi tecnici o dei sistemi di pagamento',
          'ordine eseguito ma non regolato',
        ],
        [
          'Sustitución de activos',
          'Il bene in garanzia viene sostituito con uno di valore inferiore',
          'macchinario sostituito con uno peggiore',
        ],
        [
          'País – transferencia',
          'Il debitore non può pagare <b>nella divisa del contratto</b>',
          'scarsità di dollari (Bolivia)',
        ],
        [
          'País – soberano',
          'Inadempimento dei debiti di uno <b>Stato</b>',
          'default del Venezuela',
        ],
        [
          'País – macroeconómico',
          "Difficoltà dei residenti a pagare all'estero dopo una forte correzione monetaria",
          'svalutazione, rialzo dei tassi (India)',
        ],
      ],
      bottom: {
        kind: 'exam',
        html: 'Test tipico: «el país del deudor no tiene divisas» → riesgo país <b>de transferencia</b>, non soberano (il debitore è privato, manca la valuta).',
      },
      narration: [
        {
          spot: 'table',
          say: 'Ecco i sottotipi del rischio di credito. Sono perfetti per il blocco relacionar e per il test.',
        },
        {
          spot: 'bottom',
          say: 'Occhio a non confondere: se il debitore privato vuole pagare ma il suo paese non ha valuta estera, è rischio paese di trasferimento. Se è lo Stato a non pagare, è sovrano.',
        },
      ],
    },
    {
      kind: 'interactive',
      title: 'Gioco: che tipo di rischio di credito?',
      html: typesGame,
      narration: ["Mettiti alla prova con i casi dell'attività 3."],
    },
    {
      kind: 'slide',
      layout: 'cards',
      title: 'Factores, garantías, rating y prima de riesgo',
      cols: 3,
      cards: [
        {
          head: '📏 Factores',
          color: 'teal',
          body: [
            '<b>Plazo</b> → relazione <b>directa</b> con il rischio',
            '<b>Importe</b> → <b>directa</b>',
            '<b>Garantías</b> → <b>inversa</b> (più garanzie, meno perdita)',
            'Modalidad: coerente con i flussi',
          ],
        },
        {
          head: '🏠 LTV',
          color: 'amber',
          body: [
            'LTV = préstamo / valor de tasación',
            '> 80% → garanzia con poco margine, rischio alto',
            '200.000 su 220.000 = 90,9% · 30.000 su 43.000 = 69,8%',
          ],
        },
        {
          head: '⭐ Rating y prima',
          color: 'blue',
          body: [
            "Moody's, S&P, Fitch: AAA … D",
            'Sopra BBB− = <b>grado de inversión</b>, sotto = especulativo (bono basura)',
            'Prima de riesgo = bono 10 anni − <b>Bund tedesco</b> (in pb): 3,20% − 2,60% = 60 pb',
          ],
        },
      ],
      narration: [
        {
          spot: 'card0',
          say: 'Le domande sul rischio per il prestatore ruotano attorno a tre fattori. Scadenza e importo hanno relazione diretta con il rischio. Le garanzie, invece, inversa: è una trappola classica nel vero o falso.',
        },
        {
          spot: 'card1',
          say: "Il loan to value misura quanto la garanzia copre il prestito. Oltre l'ottanta per cento il margine è poco.",
        },
        {
          spot: 'card2',
          say: 'Ricorda anche la scala di rating e la prima di rischio: differenza con il bund tedesco a dieci anni, in punti base.',
        },
      ],
    },
    {
      kind: 'slide',
      layout: 'cards',
      title: 'Modelos del riesgo de crédito',
      cols: 3,
      cards: [
        {
          head: 'Económico-financiero',
          color: 'blue',
          body: [
            'Ratios di bilancio confrontati con il settore: cuenta de resultados, coste de financiación, flujos de tesorería.',
            '<i>Importi elevati, imprese.</i>',
          ],
        },
        {
          head: 'Tradicional-relacional',
          color: 'violet',
          body: [
            'Storia delle relazioni con il cliente: analisi relacional, de finalidad, de capacidad de devolución, de garantías.',
            '<i>Solo clienti già noti.</i>',
          ],
        },
        {
          head: 'Valoración automática',
          color: 'teal',
          body: [
            '<b>Credit scoring</b> e rating interno: punteggio ponderato vs soglia.',
            'Scoring: 0–70 denegar · 71–100 dudosa · > 100 otorgar.',
            '<i>Grandi volumi, privati.</i>',
          ],
        },
      ],
      bottom: {
        kind: 'remember',
        html: 'Le <b>5 C</b>: carácter, capacidad, capital, colateral, condiciones. Logit/Probit stimano la PD (variabile dicotomica: al corriente / moroso). Modelli di portafoglio: CreditRisk+, KMV (Merton), Credit Portfolio View (ciclo).',
      },
      narration: [
        {
          spot: 'card0',
          say: 'Tre famiglie di modelli. Quello economico finanziario usa i ratio di bilancio; quello relazionale la storia del cliente; la valutazione automatica usa scoring e rating per grandi volumi.',
        },
        {
          spot: 'bottom',
          say: 'Logit e Probit stimano direttamente la probabilità di default, e tra i modelli di portafoglio ricorda CreditRisk più, KMV basato su Merton, e Credit Portfolio View legato al ciclo economico.',
        },
      ],
    },
    {
      kind: 'slide',
      layout: 'formula',
      title: 'Z-Score de Altman',
      formulas: [
        { label: 'QUOTATE (1968)' },
        { f: 'Z = 1,2·X1 + 1,4·X2 + 3,3·X3 + 0,6·X4 + 0,99·X5', size: 15 },
        { label: 'LE VARIABILI (DA SAPERE!)' },
        { f: 'X1 = (AC − PC) / AT   liquidez', size: 15 },
        { f: 'X2 = Reservas / AT    autofinanciación', size: 15 },
        { f: 'X3 = BAI / AT         rentabilidad', size: 15 },
        { f: 'X4 = Capitalización / Deuda total', size: 15 },
        { f: 'X5 = Ventas / AT      rotación', size: 15 },
        { label: 'ZONE' },
        { f: '< 1,81 quiebra · 1,81–2,99 gris · > 2,99 sana', size: 15 },
      ],
      example: {
        size: 13.5,
        html: [
          'AT 1.000 · AC 400 · PC 250 · Reservas 120 · BAI 80 · Capitalización 600 · Deuda 500 · Ventas 1.100',
          'X1 = 0,15 · X2 = 0,12 · X3 = 0,08 · X4 = 1,2 · X5 = 1,1',
          'Z = 0,180 + 0,168 + 0,264 + 0,720 + 1,089 = <b>2,421</b>',
          '→ <b>zona gris</b>: non in pericolo immediato ma non sicura; analizzare prima di concedere credito. Punto debole: X3 (redditività).',
          '«Un Z de 3,27» → zona segura: bassa probabilità di insolvenza.',
        ],
      },
      narration: [
        {
          spot: 'formulas',
          say: "Lo Z-Score di Altman è un indice multivariato, nato dall'analisi discriminante, che combina cinque ratio per prevedere l'insolvenza. All'esame i coefficienti te li danno, ma devi sapere a cosa corrispondono X1, X2, X3, X4 e X5.",
        },
        {
          spot: 'example',
          say: "Nel caso svolto lo Z vale due virgola quattro due uno: zona grigia. E ricorda: anche se il calcolo è giusto, senza l'interpretazione della zona perdi metà dei punti.",
        },
      ],
    },
    {
      kind: 'slide',
      layout: 'formula',
      title: 'Pérdida esperada e inesperada',
      formulas: [
        { label: 'PÉRDIDA ESPERADA → PROVISIONES' },
        { f: 'PE = EAD × PD × LGD' },
        { f: 'LGD = 1 − tasa de recuperación' },
        { label: 'PÉRDIDA INESPERADA → CAPITAL' },
        { f: 'PI = EAD × σ_PD × LGD × k' },
        { label: 'MATRIZ DE TRANSICIÓN' },
        { f: 'riga = rating iniziale', size: 16 },
        { f: 'colonna = rating a fine anno', size: 16 },
      ],
      example: {
        html: [
          'Prestito 1 M€, rating BB, PD 1,06%, recupero 40% → PE = 1.000.000 × 0,0106 × 0,60 = <b>6.360 €</b>.',
          'Prestito 500.000 €, PD 2%, recupero 60% → PE = 500.000 × 0,02 × 0,40 = <b>4.000 €</b> di provisiones.',
          'Matrice (actividad 7): BB → default = colonna DF = <b>1,06%</b> · B che resta B = diagonale <b>83,46%</b> · AA → CCC = <b>0,02%</b>.',
          '⚠️ V/F: «la esperada se cubre con capital» → FALSO (è al contrario).',
        ],
      },
      narration: [
        {
          spot: 'formulas',
          say: 'Perdita attesa uguale esposizione per probabilità di default per perdita in caso di default. La LGD è uno meno il tasso di recupero.',
        },
        {
          spot: 'example',
          say: 'La perdita attesa si copre con accantonamenti, quella inattesa con il capitale. Nella matrice di transizione leggi sempre la riga come rating di partenza e la colonna come rating di arrivo.',
        },
      ],
    },
    {
      kind: 'interactive',
      title: 'Laboratorio rischio di credito',
      html: creditLab,
      narration: [
        "Usa il laboratorio: prova a cambiare il BAI nello Z-Score e osserva quando l'impresa esce dalla zona grigia.",
      ],
    },
    {
      kind: 'quiz',
      title: 'Verifica Tema 2 · stile esame',
      narration: ['Verifica finale sul rischio di credito.'],
      questions: [
        {
          vf: false,
          text: 'La pérdida esperada se cubre con capital y la inesperada con provisiones.',
          why: 'FALSO. È al contrario: la esperada (EAD·PD·LGD) con provisiones, la inesperada con capital.',
        },
        {
          vf: true,
          text: 'Un Z-Score de Altman de 1,5 indica alta probabilidad de quiebra.',
          why: 'VERDADERO. È sotto 1,81: zona de quiebra / alto rischio (modello per quotate).',
        },
        {
          vf: false,
          text: 'Las garantías tienen una relación directa con el riesgo de crédito.',
          why: 'FALSO. Relazione inversa: più garanzie, meno perdita in caso di impago. Plazo e importe sì, diretta.',
        },
        {
          vf: false,
          text: 'Una morosidad baja garantiza que el riesgo de crédito actual es bajo.',
          why: 'FALSO. La morosidad riflette il rischio concesso nel passato; quello attuale può crescere.',
        },
        {
          q: 'La pérdida esperada se calcula como:',
          options: ['EAD + PD + LGD', 'EAD · PD · LGD', 'PD / LGD', 'EAD · (1 − PD)'],
          correct: 1,
          why: 'PE = EAD × PD × LGD.',
        },
        {
          q: 'En el Z-Score de Altman, X1 es:',
          options: [
            'Ventas / activo total',
            'Fondo de maniobra / activo total',
            'BAI / activo total',
            'Reservas / activo total',
          ],
          correct: 1,
          why: 'X1 = (activo corriente − pasivo corriente) / activo total: liquidez a corto.',
        },
        {
          q: 'Que un banco no pueda cobrar porque el país del deudor no tiene divisas es riesgo:',
          options: ['De liquidación', 'De contraparte', 'País de transferencia', 'Soberano'],
          correct: 2,
          why: 'Il debitore non può pagare nella divisa del contratto: país – transferencia.',
        },
        {
          q: 'Un LTV del 95% en una hipoteca indica:',
          options: [
            'Poco riesgo',
            'Garantía con poco margen, riesgo alto (> 80%)',
            'Que no hay garantía',
            'Un rating AAA',
          ],
          correct: 1,
          why: "Oltre l'80% la garanzia ha poco margine.",
        },
        {
          q: 'Un Z-Score de 2,40 (modelo de cotizadas) sitúa a la empresa en:',
          options: ['Zona de quiebra', 'Zona gris', 'Zona segura', 'No se puede saber sin X5'],
          correct: 1,
          why: 'Tra 1,81 e 2,99 → zona gris.',
        },
        {
          q: 'Según la matriz de transición, la probabilidad de que un BB caiga en default en un año (columna DF = 1,06%) se lee:',
          options: [
            'Columna BB, fila DF',
            'Fila BB, columna DF',
            'En la diagonal',
            'Sumando la fila',
          ],
          correct: 1,
          why: 'Riga = rating iniziale, colonna = rating finale.',
        },
        {
          short: 'Un empresa tiene un Z-Score de Altman de 3,27. ¿Qué significa?',
          answer:
            'Está por encima de 2,99: zona segura/sana. Baja probabilidad de insolvencia y buena solidez financiera según el modelo de Altman (combinación ponderada de liquidez, autofinanciación, rentabilidad, valor de mercado/deuda y rotación de activos).',
        },
        {
          short: 'Explica qué mide cada variable X1…X5 del Z-Score.',
          answer:
            'X1 = fondo de maniobra/AT (liquidez a corto); X2 = beneficios retenidos/AT (autofinanciación y edad de la empresa); X3 = BAI o EBIT/AT (rentabilidad económica); X4 = valor de mercado del patrimonio/deuda total (solvencia: cuánto puede caer el valor antes de que las deudas superen al activo); X5 = ventas/AT (rotación de activos, eficiencia).',
        },
      ],
    },
  ],
};
