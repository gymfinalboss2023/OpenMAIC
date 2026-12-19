import { shell } from './shared.mjs';

const classifyGame = shell({
  title: 'Gioco: che rischio è?',
  accent: '#1d4ed8',
  body: `
<p class="lead">Leggi la situazione e scegli la <b>categoria di rischio según su naturaleza</b>. È esattamente il blocco <b>“Unir conceptos”</b> e l'esercizio “origen y categoría” delle slide.</p>
<div class="card" id="game">
  <div class="row between"><span class="pill" id="prog"></span><span class="pill ok" id="score"></span></div>
  <h2 id="q"></h2>
  <div class="grid3" id="opts"></div>
  <div id="fb" class="fb"></div>
  <button class="btn" id="next" style="display:none">Prossima ➜</button>
</div>
<div class="card" id="end" style="display:none"></div>
<script>
const CATS = ['Crédito','Mercado','Liquidez','Operativo','Legal','Estratégico','De negocio','Reputacional','Ambiental'];
const Q = [
 ['Un fondo deve vendere d\\'urgenza bond di una piccola impresa e trova a malapena compratori (forte sconto sul prezzo).','Liquidez','Liquidez de mercado: non si riesce a vendere un attivo rapidamente senza perdere sul prezzo (horquilla bid-ask ampia). Esempio del professore.'],
 ['Un\\'impresa con 10 M€ di immobili e 50.000 € in cassa non riesce a pagare domani una fattura da 300.000 €.','Liquidez','Liquidez de financiación: desfase temporal de flujos de caja. Solvente ≠ liquida!'],
 ['Un cliente della banca smette di pagare le rate del mutuo.','Crédito','Incumplimiento del prestatario: rischio di credito (contraparte).'],
 ['Il prezzo delle azioni in portafoglio scende del 12% in una settimana.','Mercado','Variaciones adversas en los precios (cotizaciones): rischio di mercato.'],
 ['La piattaforma di pagamento cade per un attacco informatico durante il Black Friday.','Operativo','Fallo de sistemas / evento externo: rischio operativo (caso Redsys). Conseguenze: legale e reputazionale.'],
 ['Un contratto risulta nullo perché la controparte non aveva capacità legale di firmarlo.','Legal','Riesgo legal: documentación, legislación, capacidad de las contrapartes.'],
 ['Nuovi dazi USA–UE rendono inutile il piano di espansione dell\\'impresa negli Stati Uniti.','Estratégico','Cambios inesperados en el contexto económico o político che colpiscono le decisioni di lungo periodo.'],
 ['Un concorrente lancia un prodotto migliore e le vendite calano del 20%.','De negocio','Relazione producto–mercado: cala il volumen de negocio / márgenes.'],
 ['Una notizia falsa sui social sulla banca fa scappare clienti e depositi.','Reputacional','Danno al prestigio / imagen corporativa, anche causato da terzi.'],
 ['Si scopre cadmio nei fanghi scaricati dallo stabilimento: multe e bonifica.','Ambiental','Danno finanziario derivante da un daño al medioambiente.'],
 ['Il Paese del debitore non ha più dollari e il debitore non può pagare nella valuta del contratto.','Crédito','È rischio di credito, sottotipo riesgo país – de transferencia (Tema 2).'],
 ['Un dipendente nasconde per mesi le perdite delle sue operazioni di trading.','Operativo','Fraude interno: rischio operativo (persone). Categoria 1 di Basilea.'],
];
let i=0, ok=0, done=false;
const $=id=>document.getElementById(id);
function render(){
  done=false; const [txt]=Q[i];
  $('prog').textContent='Situazione '+(i+1)+' di '+Q.length; $('score').textContent='Punti: '+ok;
  $('q').textContent=txt; $('fb').innerHTML=''; $('next').style.display='none';
  $('opts').innerHTML=''; CATS.forEach(c=>{const b=document.createElement('button');b.className='opt';b.textContent=c;b.onclick=()=>pick(b,c);$('opts').appendChild(b);});
}
function pick(btn,c){
  if(done)return; done=true; const [,ans,why]=Q[i];
  [...$('opts').children].forEach(b=>{if(b.textContent===ans)b.classList.add('right');});
  if(c===ans){ok++;$('fb').innerHTML='<div class="good">✅ Giusto! '+why+'</div>';}
  else{btn.classList.add('wrong');$('fb').innerHTML='<div class="bad">❌ Era <b>'+ans+'</b>. '+why+'</div>';}
  $('score').textContent='Punti: '+ok; $('next').style.display='inline-block';
}
$('next').onclick=()=>{i++; if(i<Q.length)render(); else {$('game').style.display='none';$('end').style.display='block';$('end').innerHTML='<h2>Risultato: '+ok+' / '+Q.length+'</h2><p>'+(ok>=10?'Ottimo: il blocco “Relacionar” è punti sicuri.':'Ripassa la tabella “según su naturaleza” e riprova.')+'</p><button class="btn" onclick="location.reload()">Ricomincia</button>';}};
render();
</script>`,
});

const baselCalc = shell({
  title: 'Laboratorio Basilea III',
  accent: '#1d4ed8',
  body: `
<p class="lead">Inserisci i dati della banca (in M€) e verifica se <b>cumple</b> i requisiti. I valori iniziali sono il caso svolto della slide 66.</p>
<div class="grid2">
 <div class="card">
  <label>CET1 <input id="cet1" type="number" value="6000"></label>
  <label>Tier 1 <input id="t1" type="number" value="6800"></label>
  <label>Capital total <input id="tot" type="number" value="8200"></label>
  <label>APR / RWA (activos ponderados por riesgo) <input id="rwa" type="number" value="80000"></label>
  <label>Exposición total (per il ratio de apalancamiento) <input id="exp" type="number" value="190000"></label>
  <label>Activos líquidos de alta calidad (HQLA) <input id="hqla" type="number" value="15000"></label>
  <label>Salidas a 30 días <input id="out" type="number" value="20000"></label>
  <label>Entradas a 30 días <input id="in" type="number" value="5000"></label>
  <label>Financiación estable disponible <input id="fsd" type="number" value="100000"></label>
  <label>Financiación estable requerida <input id="fsr" type="number" value="90000"></label>
 </div>
 <div class="card" id="res"></div>
</div>
<script>
const v=id=>parseFloat(document.getElementById(id).value)||0;
const f=(x,d=2)=>x.toLocaleString('it-IT',{minimumFractionDigits:d,maximumFractionDigits:d});
function row(name,formula,val,min,isPct){
  const okk=val>=min; const shown=isPct?f(val*100)+'%':f(val);
  return '<div class="res '+(okk?'good':'bad')+'"><b>'+name+'</b> = '+formula+' = <b>'+shown+'</b> '+(okk?'✅ cumple':'❌ no cumple')+' (mín. '+(isPct?f(min*100,1)+'%':f(min,0))+')</div>';
}
function calc(){
  const rwa=v('rwa'); const net=v('out')-v('in');
  let h='<h2>Risultati</h2>';
  h+=row('Ratio CET1','CET1 / APR',v('cet1')/rwa,0.045,true);
  h+=row('CET1 + colchón de conservación','CET1 / APR ≥ 4,5% + 2,5%',v('cet1')/rwa,0.07,true);
  h+=row('Ratio Tier 1','Tier 1 / APR',v('t1')/rwa,0.06,true);
  h+=row('Ratio capital total','Capital total / APR',v('tot')/rwa,0.08,true);
  h+=row('Apalancamiento','Tier 1 / Exposición total',v('t1')/v('exp'),0.03,true);
  h+=row('LCR','HQLA / (Salidas − Entradas)',v('hqla')/net,1,false);
  h+=row('NSFR','FE disponible / FE requerida',v('fsd')/v('fsr'),1,false);
  h+='<div class="tip">⚠️ <b>Trappola LCR</b>: al denominatore vanno le <b>salidas netas</b> (uscite − entrate). Con le uscite lorde verrebbe '+f(v('hqla')/v('out'))+' e la conclusione sarebbe sbagliata.</div>';
  h+='<div class="tip">✍️ <b>Conclusione da scrivere</b>: «La entidad cumple / no cumple con el requisito mínimo…» + indica il punto debole e cosa faresti (aumentare HQLA, capitale, ridurre RWA).</div>';
  document.getElementById('res').innerHTML=h;
}
document.querySelectorAll('input').forEach(x=>x.oninput=calc); calc();
</script>`,
});

const utilityLab = shell({
  title: 'Laboratorio: volatilità e avversione al rischio',
  accent: '#1d4ed8',
  body: `
<div class="grid2">
<div class="card">
 <h2>1 · Rendimento e volatilità</h2>
 <p>Incolla i prezzi (uno per riga o separati da spazio). Calcolo i rendimenti semplici, la media, la <b>desviación típica</b> (= volatilidad), asimmetria e curtosi.</p>
 <textarea id="px" rows="5">97.5 98.3 97.9 99.1 98.4 96.2 97.0 98.8 99.5 97.7 98.9</textarea>
 <div id="out1"></div>
</div>
<div class="card">
 <h2>2 · Utilità attesa (ln)</h2>
 <label>Esito favorevole <input id="g" type="number" value="150"></label>
 <label>Esito sfavorevole <input id="b" type="number" value="50"></label>
 <label>Probabilità esito favorevole p <input id="p" type="number" value="0.5" step="0.05"></label>
 <div id="out2"></div>
</div>
</div>
<script>
const f=(x,d=4)=>Number(x).toLocaleString('it-IT',{minimumFractionDigits:d,maximumFractionDigits:d});
function stats(){
  const P=document.getElementById('px').value.trim().split(/[\\s;]+/).map(s=>parseFloat(s.replace(',','.'))).filter(x=>!isNaN(x));
  if(P.length<4){document.getElementById('out1').innerHTML='<p class="bad">Servono almeno 4 prezzi.</p>';return;}
  const R=[];for(let i=1;i<P.length;i++)R.push((P[i]-P[i-1])/P[i-1]);
  const n=R.length,m=R.reduce((a,b)=>a+b,0)/n;
  const s=Math.sqrt(R.reduce((a,r)=>a+(r-m)**2,0)/(n-1));
  const sk=n/((n-1)*(n-2))*R.reduce((a,r)=>a+((r-m)/s)**3,0);
  const ku=R.reduce((a,r)=>a+((r-m)/s)**4,0)/n-3;
  document.getElementById('out1').innerHTML=
   '<div class="res">n rendimenti = '+n+'</div>'+
   '<div class="res">Media diaria R̄ = <b>'+f(m*100,3)+'%</b></div>'+
   '<div class="res">σ diaria = <b>'+f(s*100,3)+'%</b> → σ anual = σ·√252 = <b>'+f(s*Math.sqrt(252)*100,2)+'%</b></div>'+
   '<div class="res">Rendimiento anual = (1+R̄)^252 − 1 = <b>'+f((Math.pow(1+m,252)-1)*100,2)+'%</b></div>'+
   '<div class="res">Asimetría = <b>'+f(sk,2)+'</b> '+(sk<0?'(cola izquierda: più rischio di forti perdite)':'(cola derecha)')+'</div>'+
   '<div class="res">Curtosis (exceso) = <b>'+f(ku,2)+'</b> '+(ku>0?'(leptocúrtica: colas gruesas → il VaR paramétrico sottostima)':'(platicúrtica / ~normale)')+'</div>';
}
function util(){
  const g=+document.getElementById('g').value,b=+document.getElementById('b').value,p=+document.getElementById('p').value;
  const ev=p*g+(1-p)*b, eu=p*Math.log(g)+(1-p)*Math.log(b), ce=Math.exp(eu);
  document.getElementById('out2').innerHTML=
   '<div class="res">Valor esperado = '+f(ev,2)+'</div>'+
   '<div class="res">E[U] = p·ln('+g+') + (1−p)·ln('+b+') = <b>'+f(eu,3)+'</b></div>'+
   '<div class="res">U(valor esperado) = ln('+f(ev,2)+') = <b>'+f(Math.log(ev),3)+'</b></div>'+
   '<div class="res '+(Math.log(ev)>eu?'good':'')+'">'+(Math.log(ev)>eu?'U(E) > E[U] → <b>averso al riesgo</b> (utilità cóncava)':'neutral')+'</div>'+
   '<div class="res">Equivalente cierto = e^E[U] = <b>'+f(ce,2)+'</b></div>'+
   '<div class="res">Prima de riesgo = '+f(ev,2)+' − '+f(ce,2)+' = <b>'+f(ev-ce,2)+'</b></div>'+
   '<div class="tip">Cóncava = averso · Convexa = propenso · Lineal = neutral.</div>';
}
document.querySelectorAll('input,textarea').forEach(x=>x.oninput=()=>{stats();util();}); stats(); util();
</script>`,
});

export default {
  file: 'GRF-Tema1-Fundamentos',
  name: 'GRF · Tema 1 · Fundamentos para la gestión del riesgo financiero',
  description:
    'Rischio vs incertezza, classificazioni dei rischi, cigni neri/grigi/verdi, processo di gestione, Basilea I-II-III, avversione al rischio e misure di rendimento e rischio. Con giochi, calcolatori e domande tipo esame.',
  kicker: 'TEMA 1 · FUNDAMENTOS',
  footer: 'Gestión de Riesgos Financieros · Tema 1 · Fundamentos',
  accent: '#1d4ed8',
  scenes: [
    {
      kind: 'slide',
      layout: 'cover',
      kicker: 'GESTIÓN DE RIESGOS FINANCIEROS · TEMA 1',
      title: 'Fundamentos para la gestión del riesgo financiero',
      subtitle:
        'Il tema che collega tutti gli altri: cosa è un rischio, come si classifica, come si gestisce e come lo regola Basilea.',
      chips: [
        { head: 'V/F quasi certo', body: 'Riesgo vs incertidumbre · Solvencia vs liquidez' },
        {
          head: 'Domande brevi',
          body: 'Estratégico vs negocio vs reputacional · Cisne verde · Basilea I/II/III',
        },
        {
          head: 'Test / Relacionar',
          body: 'Volatilidad = desviación típica · categorie di rischio',
        },
        {
          head: 'Domanda aperta',
          body: 'Traccia 1: classificazione dei rischi · Traccia 6: Basilea',
        },
      ],
      narration: [
        'Benvenuto alla lezione sul Tema 1, i fondamenti della gestione del rischio finanziario.',
        {
          spot: 'chip0',
          say: 'Da questo tema arriva quasi sicuramente una domanda vero o falso: rischio contro incertezza, oppure solvibilità contro liquidità.',
        },
        {
          spot: 'chip1',
          say: "Il professore ama anche le domande brevi: la differenza tra rischio strategico, di business e reputazionale, cos'è un cigno verde, e cosa cambia tra Basilea uno, due e tre.",
        },
        {
          spot: 'chip3',
          say: 'Due delle sei tracce possibili per la domanda aperta vengono da qui. Iniziamo.',
        },
      ],
    },
    {
      kind: 'slide',
      layout: 'bullets',
      title: 'Riesgo vs incertidumbre',
      bullets: [
        '<b>Incertidumbre</b>: non sapere cosa succederà.',
        '<b>Riesgo</b>: incertezza che ha <b>consecuencias</b> per qualcuno (possibile perdita economica) e che di solito si può <b>medir</b> con probabilità (Knight).',
        "Il rischio è “l'incertezza che conta” (Bodie, 1998). Lo stesso evento (la pioggia) è rischio per un agricoltore o un venditore all'aperto, non per una banca.",
        '<b>Riesgo financiero</b>: possibilità di perdere denaro o non raggiungere i risultati attesi. Il <b>no financiero</b> può non avere conseguenze monetarie.',
      ],
      side: [
        {
          kind: 'exam',
          html: [
            '«Todas las situaciones de riesgo implican incertidumbre, pero no todas las situaciones de incertidumbre implican riesgo» → <b>VERDADERO</b>.',
            "Giustifica sempre: se il risultato è certo non c'è rischio; ma un'incertezza che non tocca i miei interessi (pioverà?) non è rischio.",
          ],
          height: 250,
        },
        {
          kind: 'trap',
          html: 'Se leggi «certidumbre» al posto di «incertidumbre» la frase è FALSA. Leggi parola per parola!',
          height: 136,
        },
      ],
      narration: [
        {
          spot: 'body',
          say: "Partiamo dalla distinzione più famosa del corso. L'incertezza è semplicemente non sapere cosa succederà. Il rischio è un'incertezza che ha conseguenze economiche per qualcuno e che, di solito, possiamo misurare con delle probabilità.",
        },
        {
          spot: 'side0',
          say: "Ecco la frase che il professore ha detto in aula: ogni situazione di rischio implica incertezza, ma non ogni incertezza implica rischio. È vera. E ricorda: senza giustificazione vale zero. Usa l'esempio della pioggia: è incerto se pioverà, ma se non ho un'attività esposta, non ho rischio.",
        },
        {
          spot: 'side1',
          say: "Attenzione alla trappola: se nel testo c'è scritto certidumbre invece di incertidumbre, la frase diventa falsa.",
        },
      ],
    },
    {
      kind: 'slide',
      layout: 'cards',
      title: 'Classificazione 1 · Según la influencia de la empresa',
      cols: 2,
      cards: [
        {
          head: '🚫 Estructurales (non influenzabili)',
          color: 'red',
          body: [
            'Inflación, política gubernamental, evolución de la tecnología (IA), coyuntura económica (crisi, COVID), estrategia de la competencia, transición ecológica.',
          ],
        },
        {
          head: '🚫 De mercado (non influenzabili)',
          color: 'red',
          body: [
            '<b>Tipo de interés</b> (costo di finanziarsi nei paesi dove opera) e <b>tipo de cambio</b> (evoluzione e volatilità delle valute).',
          ],
        },
        {
          head: '✅ Económicos – lato ACTIVO',
          color: 'green',
          body: [
            'Inversiones (luogo, periodo, rendimento atteso, finalità) e acciones – valor bursátil (volatilità del titolo).',
          ],
        },
        {
          head: '✅ Financieros – lato PASIVO',
          color: 'green',
          body: [
            'Tipo de financiación (emissione di debito o banca) e <b>coste de deuda = gastos financieros / deuda total</b>.',
          ],
        },
      ],
      bottom: {
        kind: 'trap',
        html: 'Questi fattori vanno analizzati <b>en todos los países donde opere la empresa</b>: scrivilo nella domanda aperta.',
      },
      narration: [
        "La prima classificazione da sapere a memoria divide i rischi secondo la capacità dell'impresa di influire su di essi.",
        {
          spot: 'card0',
          say: "Su quelli strutturali, come inflazione, politica, tecnologia o la congiuntura, l'impresa non può fare nulla. Lo stesso vale per i rischi di mercato: tassi di interesse e tipo di cambio.",
        },
        {
          spot: 'card2',
          say: "Invece può influire sui rischi economici, legati all'attivo, cioè investimenti e valore in borsa, e su quelli finanziari, legati al passivo: come si finanzia e quanto le costa il debito.",
        },
        {
          spot: 'bottom',
          say: "E un dettaglio che fa guadagnare punti: vanno analizzati in tutti i paesi dove opera l'impresa.",
        },
      ],
    },
    {
      kind: 'slide',
      layout: 'table',
      title: 'Classificazione 2 · Según su naturaleza',
      columns: ['Rischio', 'Definizione (da slide)', 'Esempio / sottotipi'],
      widths: [150, 470, 300],
      rowHeight: 41,
      size: 12,
      rows: [
        [
          'Crédito',
          'Il prestatario incumple totalmente o parzialmente i pagamenti',
          'contraparte, sustitución, país, liquidación',
        ],
        [
          'Mercado',
          'Perdite per variaciones adversas en los precios',
          'interés, cambio, cotizaciones, materias primas',
        ],
        [
          'Liquidez',
          'De mercado: difficile vendere un attivo · De financiación: desfase de flujos de caja',
          'horquilla bid-ask ampia · cassa insufficiente',
        ],
        [
          'Operativo',
          'Personas, procesos, tecnología (interni) o eventi esterni',
          'frode, guasti, catastrofi, terceros (Tema 5)',
        ],
        [
          'Legal',
          'Documentación, legislación de cada país, capacidad de las contrapartes',
          'contratto nullo, cambio normativo',
        ],
        [
          'Estratégico',
          'Cambios inesperados en el contexto económico o político',
          'dazi, cambio di governo',
        ],
        [
          'De negocio',
          'Calo del volumen de negocio o dei márgenes (producto-mercado)',
          'concorrente con prodotto migliore',
        ],
        ['Reputacional', 'Danno al prestigio / imagen corporativa', 'fake news sui social'],
        [
          'Ambiental',
          'Danno finanziario da daño al medioambiente · Cisne verde',
          'cadmio nei fanghi, emissioni CO₂',
        ],
      ],
      narration: [
        {
          spot: 'table',
          say: 'La seconda classificazione è per natura: nove rischi. È la base del blocco relacionar, dove colleghi rischi e definizioni: sono punti facili e sicuri.',
        },
        'Credito, mercato e liquidità sono i rischi finanziari. Operativo, legale, strategico, di business, reputazionale e ambientale sono i non finanziari. Ripeti questa tabella finché la sai scrivere da solo.',
      ],
    },
    {
      kind: 'slide',
      layout: 'cards',
      title: 'Le differenze che il professore chiede',
      cols: 3,
      cards: [
        {
          head: 'Estratégico',
          color: 'violet',
          body: [
            "<b>Origine</b>: cambi inattesi nel contesto economico/politico (fuori dall'impresa).",
            '<b>Colpisce</b>: decisioni di lungo periodo, dove e come competere.',
            '<i>Es.: nuovi dazi USA-UE.</i>',
          ],
        },
        {
          head: 'De negocio',
          color: 'blue',
          body: [
            '<b>Origine</b>: relazione producto–mercado.',
            '<b>Colpisce</b>: volumen de negocio e márgenes, il giorno per giorno.',
            '<i>Es.: un concorrente lancia un prodotto migliore.</i>',
          ],
        },
        {
          head: 'Reputacional',
          color: 'amber',
          body: [
            '<b>Origine</b>: percezione di clienti, investitori, società.',
            '<b>Colpisce</b>: prestigio e imagen corporativa; spesso è <b>conseguenza</b> di un altro rischio.',
            '<i>Es.: fake news sui social.</i>',
          ],
        },
      ],
      bottom: {
        kind: 'exam',
        html: '<b>Solvencia vs liquidez</b>: «Una empresa con patrimonio neto muy positivo no puede sufrir problemas de liquidez» → <b>FALSO</b>. Patrimonio positivo = solvibilità di lungo periodo; ma se gli attivi sono immobilizzati può mancare la cassa per pagare a tempo.',
      },
      narration: [
        {
          spot: 'card0',
          say: 'Domanda breve classica: differenza tra rischio strategico e di business. Lo strategico riguarda le decisioni di lungo periodo davanti a cambi del contesto economico o politico. Quello di business riguarda il funzionamento commerciale quotidiano: vendite e margini.',
        },
        {
          spot: 'card2',
          say: "Il reputazionale colpisce l'immagine, e spesso è la conseguenza di un altro rischio: operativo, legale o ambientale. Ricorda che Basilea esclude strategico e reputazionale dal rischio operativo.",
        },
        {
          spot: 'bottom',
          say: "E il secondo vero o falso del professore: un'impresa con patrimonio netto molto positivo può avere problemi di liquidità? Sì. Quindi la frase è falsa: può avere immobili per dieci milioni e non avere la cassa per pagare una fattura domani.",
        },
      ],
    },
    {
      kind: 'slide',
      layout: 'cards',
      title: 'Cisne negro, gris y verde',
      cols: 3,
      cards: [
        {
          head: '🦢 Cisne negro (Taleb, 2007)',
          color: 'gray',
          body: [
            'Evento <b>improbabile e imprevedibile</b> con i dati del passato, impatto <b>estremo</b>, spiegato a posteriori come se fosse prevedibile.',
            '<i>Crisi 2008, Lehman, 11 settembre.</i>',
          ],
        },
        {
          head: '🩶 Cisne gris',
          color: 'blue',
          body: [
            'Evento <b>poco probabile ma conosciuto e previsibile</b>: si sa che può succedere.',
            '<i>Una pandemia (prima del COVID-19).</i>',
          ],
        },
        {
          head: '🌿 Cisne verde (BIS, 2020)',
          color: 'green',
          body: [
            'Il cigno nero del <b>clima</b>: crisi finanziaria originata dalla crisi climatica; quasi certa nel lungo periodo, impatti difficilissimi da stimare.',
            '<i>Perdita di valore degli attivi fossili.</i>',
          ],
        },
      ],
      bottom: {
        kind: 'remember',
        html: 'I cigni neri vivono nelle <b>colas</b> della distribuzione: il VaR paramétrico (normalità) li sottostima → servono stress test e planes de contingencia. Il cigno verde è la “domanda difficile” citata dal professore.',
      },
      narration: [
        {
          spot: 'card0',
          say: "Il cigno nero di Taleb: un evento raro, imprevedibile, dall'impatto enorme, che dopo cerchiamo di spiegare come se fosse stato ovvio.",
        },
        {
          spot: 'card2',
          say: "Il professore ha detto che il cigno verde è un ottimo esempio di domanda difficile: è l'equivalente del cigno nero, ma legato al rischio climatico e ambientale.",
        },
        {
          spot: 'bottom',
          say: 'Collega sempre: questi eventi vivono nelle code della distribuzione, quindi il VaR parametrico li sottostima. Questo collegamento tra temi è proprio quello che il professore premia.',
        },
      ],
    },
    {
      kind: 'slide',
      layout: 'cards',
      title: 'Processo di gestione: eliminar, ceder, asignar',
      cols: 4,
      cards: [
        {
          head: '1 · Identificación',
          color: 'blue',
          body: [
            'Fattori di rischio: crédito (ipotecario, imprese), mercado (interés, acciones), legal (cambio normativo).',
          ],
        },
        {
          head: '2 · Toma de decisiones',
          color: 'violet',
          body: ['<b>Eliminar/evitar</b>, <b>ceder</b> o <b>asignar</b> (absorber/gestionar).'],
        },
        {
          head: '3 · Instrumentos',
          color: 'teal',
          body: [
            'Eliminar → vender, diversificar.',
            'Ceder → asegurar.',
            'Asignar → políticas de bajo riesgo, reserva de capital.',
          ],
        },
        {
          head: '4 · Ejecución',
          color: 'amber',
          body: [
            'Criterios de aceptación → análisis → planes de actuación → implantación → evaluación → comunicación.',
          ],
        },
      ],
      bottom: {
        kind: 'example',
        size: 13,
        html: 'CaixaBank presta solo con garanzie al 300% → <b>asignar</b> (política de bajo riesgo) · Unicaja assicura 5 M€ di bond → <b>ceder</b> · Sabadell vende cartolarizzazioni → <b>eliminar</b> (vender) · BBVA usa 359 M€ di capitale → <b>asignar</b> (reserva) · Santander: nessun collettivo oltre il 5% → <b>eliminar</b> parte (diversificar).',
      },
      narration: [
        'Il processo di gestione del rischio ha quattro fasi: identificare, decidere, scegliere lo strumento, eseguire.',
        {
          spot: 'card1',
          say: 'Le decisioni possibili sono tre: eliminare o evitare, cedere, oppure assegnare, cioè assorbire il rischio e gestirlo.',
        },
        {
          spot: 'bottom',
          say: 'Ecco gli esempi della slide 45. Se la banca vende i crediti elimina il rischio; se lo assicura lo cede; se accantona capitale o adotta una politica prudente lo assegna. In un caso pratico, indica sempre decisione e strumento.',
        },
      ],
    },
    {
      kind: 'slide',
      layout: 'table',
      title: 'Basilea I → II → III',
      columns: ['Accordo', 'Cosa introduce', "Da scrivere all'esame"],
      widths: [150, 470, 300],
      rowHeight: 74,
      size: 13,
      rows: [
        [
          'Basilea I (1988)',
          'Primo requisito di capitale: <b>8% degli activos de riesgo</b>; centrato sul <b>credito</b> (ponderazioni 0-10-20-50-100%), poi integrato col mercato.',
          'Capital regulatorio in due tiers',
        ],
        [
          'Basilea II (2004)',
          '<b>Tre pilastri</b>: I requisiti minimi (8% di credito + mercato + <b>operacional</b>, la novità; PD, EAD, LGD, modelli interni) · II supervisione · III disciplina de mercado.',
          'Novità chiave: rischio operativo nel Pilar I',
        ],
        [
          'Basilea III (post 2008)',
          'Più qualità e quantità del capitale: CET1 ≥ 4,5%, Tier 1 ≥ 6%, total ≥ 8%; <b>colchón de conservación 2,5%</b> e <b>contracíclico 0-2,5%</b>; <b>apalancamiento ≥ 3%</b>; liquidità: <b>LCR ≥ 1, NSFR ≥ 1</b>.',
          'Prima volta requisiti di liquidità e leva',
        ],
      ],
      bottom: {
        kind: 'remember',
        html: 'CET1 4,5% + colchón de conservación 2,5% = <b>7%</b> di CET1 “effettivo”. LCR = HQLA / (salidas − entradas a 30 giorni).',
      },
      narration: [
        {
          spot: 'table',
          say: "Basilea è una domanda breve molto probabile, e la traccia sei della domanda aperta. Basilea uno, nel 1988, introduce il requisito dell'otto per cento sugli attivi ponderati, quasi solo per il rischio di credito.",
        },
        'Basilea due introduce i tre pilastri, e la grande novità è il requisito di capitale per il rischio operativo. Basilea tre, dopo la crisi del 2008, alza qualità e quantità del capitale, aggiunge i cuscinetti, il limite di leva e, per la prima volta, i requisiti di liquidità LCR e NSFR.',
        { spot: 'bottom', say: 'Nel prossimo laboratorio calcolerai tu i ratio di una banca.' },
      ],
    },
    {
      kind: 'interactive',
      title: 'Laboratorio Basilea III',
      html: baselCalc,
      narration: [
        "Modifica i numeri e osserva quando la banca smette di rispettare i requisiti. Fai attenzione al denominatore dell'LCR.",
      ],
    },
    {
      kind: 'slide',
      layout: 'formula',
      title: 'Avversione al rischio e misure di rischio',
      formulas: [
        { label: 'RENDIMENTO' },
        { f: 'R = (V_fin − V_ini) / V_ini' },
        { f: 'R_anual = (1 + R_d)^252 − 1' },
        { label: 'VOLATILIDAD = DESVIACIÓN TÍPICA' },
        { f: 'σ = √[ Σ(R_t − R̄)² / (n−1) ]' },
        { f: 'σ_anual = σ_d · √252' },
        { label: 'UTILIDAD ESPERADA' },
        { f: 'E[U] = p·ln(x₁) + (1−p)·ln(x₂)' },
      ],
      example: {
        html: [
          '<b>Averso</b> = utilità <b>cóncava</b> · <b>Propenso</b> = convexa · <b>Neutral</b> = lineal.',
          'Ricchezza 150 o 50, p = 0,5: E = 100. E[U] = 0,5·ln150 + 0,5·ln50 = <b>4,461</b> < ln100 = 4,605 → averso.',
          'Equivalente cierto = e^4,461 = 86,6 · <b>Prima de riesgo</b> = 100 − 86,6 = 13,4.',
          '<b>Asimetría</b> &lt; 0: cola izquierda, più forti perdite. <b>Curtosis</b> &gt; 0: leptocúrtica, <b>colas gruesas</b> → investimento più rischioso di uno normale.',
        ],
      },
      narration: [
        {
          spot: 'formulas',
          say: 'Domanda di test regalata: la volatilità si misura con la deviazione standard dei rendimenti, non con la media.',
        },
        {
          spot: 'example',
          say: "Per l'avversione al rischio: l'avverso ha una funzione di utilità concava e preferisce il valore atteso certo alla lotteria. E ricorda asimmetria e curtosi: code spesse significano più eventi estremi, quindi più rischio. È una domanda breve citata dal professore.",
        },
      ],
    },
    {
      kind: 'interactive',
      title: 'Laboratorio: volatilità e utilità',
      html: utilityLab,
      narration: [
        'Prova a cambiare i prezzi: inserisci un crollo improvviso e guarda come cambiano asimmetria e curtosi.',
      ],
    },
    {
      kind: 'interactive',
      title: 'Gioco: che rischio è?',
      html: classifyGame,
      narration: [
        'Ora tocca a te: dodici situazioni, nove categorie. Punta ad almeno dieci risposte giuste.',
      ],
    },
    {
      kind: 'quiz',
      title: 'Verifica Tema 1 · stile esame',
      narration: [
        'Ultima prova: vero o falso con giustificazione, test e domande brevi. Nel test vero, ricorda che le risposte sbagliate tolgono punti.',
      ],
      questions: [
        {
          vf: true,
          text: 'Todas las situaciones de riesgo implican incertidumbre, pero no todas las situaciones de incertidumbre implican riesgo.',
          why: "VERDADERO. Il rischio richiede incertezza (se il risultato è certo non c'è rischio), ma un'incertezza che non tocca i nostri interessi economici non è rischio (es. pioggia senza attività esposta).",
        },
        {
          vf: false,
          text: 'Una empresa con un patrimonio neto muy positivo no puede sufrir un problema de liquidez.',
          why: 'FALSO. Solvencia ≠ liquidez: può avere molti attivi immobilizzati e non avere tesorería per pagare a tempo (desfase de flujos de caja).',
        },
        {
          vf: false,
          text: 'La volatilidad de un activo se mide mediante su rentabilidad media.',
          why: 'FALSO. Si misura con la desviación típica dei rendimenti; la media misura il rendimento, non la dispersione.',
        },
        {
          vf: true,
          text: 'Basilea II introduce por primera vez requerimientos de capital por riesgo operacional.',
          why: "VERDADERO. Basilea I copriva solo credito (poi mercato); Basilea II aggiunge l'operacional nel Pilar I.",
        },
        {
          vf: false,
          text: 'Un inversor averso al riesgo tiene una función de utilidad convexa.',
          why: 'FALSO. È cóncava: preferisce il valore atteso certo alla lotteria con lo stesso valore atteso. La convessa è del propenso.',
        },
        {
          q: 'La volatilidad de un activo se mide mediante:',
          options: [
            'La media de los rendimientos',
            'La desviación típica de los rendimientos',
            'El coeficiente de asimetría',
            'El rendimiento máximo observado',
          ],
          correct: 1,
          why: 'Volatilidad = desviación típica (σ) dei rendimenti. Esempio dato dal professore.',
        },
        {
          q: 'Un fondo necesita vender con urgencia obligaciones de una pequeña empresa y apenas encuentra compradores. ¿Qué riesgo es?',
          options: ['Liquidez de mercado', 'Liquidez de financiación', 'Crédito', 'Operacional'],
          correct: 0,
          why: 'Liquidez de mercado: impossibilità di vendere rapidamente un attivo senza un forte sconto.',
        },
        {
          q: 'Según Basilea III, el ratio CET1 mínimo (sin colchones) es:',
          options: ['8%', '6%', '4,5%', '3%'],
          correct: 2,
          why: 'CET1 ≥ 4,5%; Tier 1 ≥ 6%; capital total ≥ 8%; apalancamiento ≥ 3%.',
        },
        {
          q: 'Una distribución con curtosis positiva (en exceso) es:',
          options: [
            'Platicúrtica',
            'Mesocúrtica',
            'Leptocúrtica, con colas pesadas',
            'Simétrica por definición',
          ],
          correct: 2,
          why: 'Curtosi > 0 → leptocúrtica: più eventi estremi della normale.',
        },
        {
          q: 'CaixaBank solo presta si el préstamo se devuelve en 3 años y con garantías del 300%. ¿Qué decisión toma?',
          options: [
            'Eliminar (vender)',
            'Ceder (asegurar)',
            'Asignar (política de bajo riesgo)',
            'Diversificar',
          ],
          correct: 2,
          why: 'Accetta il rischio ma lo limita con una política de bajo riesgo → asignar.',
        },
        {
          short: '¿Qué es un cisne verde?',
          answer:
            'Es el equivalente del cisne negro (evento raro, inesperado y de impacto enorme) pero asociado al riesgo climático/ambiental: una crisis financiera originada por la crisis climática (BIS, 2020), casi segura a largo plazo y con impactos muy difíciles de estimar.',
        },
        {
          short: 'Diferencia entre riesgo estratégico y riesgo de negocio.',
          answer:
            'El estratégico nace de cambios inesperados en el contexto económico o político y afecta a las decisiones de largo plazo (dónde y cómo competir; ej. aranceles). El de negocio es la caída del volumen o de los márgenes por la relación producto-mercado (competencia, demanda) en el día a día. Basilea excluye el estratégico del riesgo operacional.',
        },
        {
          short: '¿Qué añadió Basilea II respecto a Basilea I? ¿Y Basilea III?',
          answer:
            'Basilea II: tres pilares (I requisitos mínimos de capital más sensibles al riesgo e inclusión del riesgo operacional y modelos internos PD/EAD/LGD; II supervisión; III disciplina de mercado). Basilea III (tras 2008): más calidad y cantidad de capital (CET1 4,5%), colchones de conservación (2,5%) y contracíclico, ratio de apalancamiento (3%) y por primera vez requisitos de liquidez (LCR y NSFR).',
        },
      ],
    },
  ],
};
