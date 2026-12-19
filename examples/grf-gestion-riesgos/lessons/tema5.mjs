import { shell } from './shared.mjs';

const baselGame = shell({
  title: 'Gioco: le 7 categorie di Basilea',
  accent: '#b91c1c',
  body: `
<p class="lead">Classifica ogni evento nella <b>categoría de Basilea</b> giusta. Il feedback ti dice anche l'origine e una misura di mitigazione.</p>
<div class="card" id="g"><div class="row between"><span class="pill" id="pr"></span><span class="pill ok" id="sc"></span></div><h2 id="q"></h2><div class="grid3" id="o"></div><div class="fb" id="fb"></div><button class="btn" id="nx" style="display:none">Prossima ➜</button></div>
<script>
const C=['1 Fraude interno','2 Fraude externo','3 Relaciones laborales y seguridad','4 Clientes, productos y prácticas','5 Daños a activos materiales','6 Incidencias y fallos en sistemas','7 Ejecución, entrega y gestión de procesos'];
const Q=[
['Un dipendente nasconde per mesi le perdite delle sue operazioni di trading.',0,'Interno · segregazione delle funzioni, controlli.'],
['Campagna di phishing: truffatori chiamano i clienti fingendosi la banca.',1,'Esterno · ciberseguridad, formazione clienti.'],
['Il fornitore cloud ha un blackout globale e l\\'app della banca resta ferma per ore.',5,'Esterno (terceros) · piano di continuità, fornitori alternativi.'],
['Un\\'alluvione distrugge la sede di una filiale.',4,'Esterno · assicurazione, piano di contingenza.'],
['Un errore di caricamento massivo di dati duplica migliaia di bonifici.',6,'Interno · doppio controllo, test.'],
['Si vendono prodotti complessi a clienti non idonei: multe e risarcimenti.',3,'Interno · test di idoneità (MiFID), compliance. Pochi eventi ma la maggior parte delle perdite!'],
['Causa per discriminazione e licenziamento ingiusto.',2,'Interno · politiche HR, formazione.'],
['Attacco hacker che ruba dati di mezzo milione di carte (caso Redsys).',1,'Esterno · fraude externo / robo de información; poi legale e reputazionale.'],
['Blanqueo de capitales attraverso conti della banca.',3,'Clientes, productos y prácticas empresariales.'],
['Documentazione di un prestito mancante: la garanzia non è escutibile.',6,'Ejecución, entrega y gestión de procesos.'],
];
let i=0,ok=0,d=false;const $=x=>document.getElementById(x);
function r(){d=false;$('pr').textContent=(i+1)+' / '+Q.length;$('sc').textContent='Punti: '+ok;$('q').textContent=Q[i][0];$('fb').innerHTML='';$('nx').style.display='none';$('o').innerHTML='';C.forEach((c,j)=>{const b=document.createElement('button');b.className='opt';b.textContent=c;b.onclick=()=>{if(d)return;d=true;$('o').children[Q[i][1]].classList.add('right');if(j===Q[i][1]){ok++;$('fb').innerHTML='<div class="good">✅ '+Q[i][2]+'</div>'}else{b.classList.add('wrong');$('fb').innerHTML='<div class="bad">❌ Era <b>'+C[Q[i][1]]+'</b>. '+Q[i][2]+'</div>'}$('sc').textContent='Punti: '+ok;$('nx').style.display='inline-block'};$('o').appendChild(b)})}
$('nx').onclick=()=>{i++;if(i<Q.length)r();else $('g').innerHTML='<h2>Risultato: '+ok+' / '+Q.length+'</h2><button class="btn" onclick="location.reload()">Ricomincia</button>'};r();
</script>`,
});

const capitalLab = shell({
  title: 'Calcolatore: capitale per rischio operativo',
  accent: '#b91c1c',
  body: `
<div class="grid2">
<div class="card"><h2>Método del indicador básico (BIA)</h2>
 <p>Ingresos brutos (IB) degli ultimi 3 anni (M€). Esempio: 120, 150, −20.</p>
 <div class="row"><label style="flex:1">Anno 1 <input id="b1" type="number" value="120"></label><label style="flex:1">Anno 2 <input id="b2" type="number" value="150"></label><label style="flex:1">Anno 3 <input id="b3" type="number" value="-20"></label></div>
 <div id="o1"></div></div>
<div class="card"><h2>Método estándar (SA)</h2>
 <p>IB per linea di business (M€) per ognuno dei 3 anni.</p>
 <table id="t"><tr><th class="l">Línea</th><th>β</th><th>Anno 1</th><th>Anno 2</th><th>Anno 3</th></tr></table>
 <div id="o2"></div></div>
</div>
<script>
const $=id=>document.getElementById(id),v=id=>parseFloat($(id).value)||0;
const f=(x,d=2)=>Number(x).toLocaleString('it-IT',{minimumFractionDigits:d,maximumFractionDigits:d});
const L=[['Finanzas corporativas',18],['Negociación y ventas',18,[50,40,-80]],['Liquidación y pagos',18],['Banca comercial',15,[100,90,60]],['Servicios de agencia',15],['Banca minorista',12,[200,210,10]],['Administración de activos',12],['Intermediación minorista',12]];
L.forEach((l,i)=>{const d=l[2]||[0,0,0];$('t').insertAdjacentHTML('beforeend','<tr><td class="l">'+l[0]+'</td><td>'+l[1]+'%</td>'+[0,1,2].map(y=>'<td><input id="s'+i+'_'+y+'" type="number" value="'+d[y]+'" style="width:70px;display:inline"></td>').join('')+'</tr>');});
function go(){
 const ib=[v('b1'),v('b2'),v('b3')],pos=ib.filter(x=>x>0),n=pos.length,rc=n?pos.reduce((a,b)=>a+b,0)*0.15/n:0;
 $('o1').innerHTML='<div class="res">Anni con IB positivo: n = <b>'+n+'</b> ('+pos.join(' + ')+')</div><div class="res good">RC = Σ(IB⁺ × 15%) / n = <span class="big">'+f(rc)+' M€</span></div><div class="tip">⚠️ Si escludono gli anni negativi e si divide per <b>n anni positivi</b>, non per 3.</div>';
 let tot=0,rows='';
 for(let y=0;y<3;y++){let s=0;L.forEach((l,i)=>s+=v('s'+i+'_'+y)*l[1]/100);const used=Math.max(s,0);tot+=used;rows+='<div class="res">Anno '+(y+1)+': Σ IB×β = '+f(s)+(s<0?' → vale 0':'')+'</div>';}
 $('o2').innerHTML=rows+'<div class="res good">RC = Σ max(…, 0) / 3 = <span class="big">'+f(tot/3)+' M€</span></div><div class="tip">Nello SA un anno con somma negativa vale 0 ma si divide <b>sempre per 3</b> (differenza chiave con il BIA).</div>';
}
document.querySelectorAll('input').forEach(x=>x.oninput=go);go();
</script>`,
});

export default {
  file: 'GRF-Tema5-Riesgo-operacional',
  name: 'GRF · Tema 5 · Gestión del riesgo operacional',
  description:
    'Definizione di Basilea, in cosa si differenzia dagli altri rischi, quattro fonti, sette categorie di Basilea, perdite attese/inattese/stress, metodi BIA, Standard e AMA, e il caso integrato Redsys. Con gioco di classificazione e calcolatore del capitale.',
  kicker: 'TEMA 5 · RIESGO OPERACIONAL',
  footer: 'Gestión de Riesgos Financieros · Tema 5 · Riesgo operacional',
  accent: '#b91c1c',
  scenes: [
    {
      kind: 'slide',
      layout: 'cover',
      kicker: 'GESTIÓN DE RIESGOS FINANCIEROS · TEMA 5',
      title: 'Gestión del riesgo operacional',
      subtitle:
        "Cosa può andare storto dentro (e fuori) l'azienda: persone, processi, sistemi ed eventi esterni.",
      chips: [
        {
          head: 'Domanda breve sicura',
          body: 'In cosa si differenzia dagli altri rischi? (ripetuto 4 volte in aula)',
        },
        { head: 'Definizione', body: 'Basilea II, da scrivere parola per parola' },
        { head: 'Classificazione', body: '4 fonti · 7 categorie di Basilea' },
        { head: 'Caso pratico', body: 'Cyberattacco a Redsys: operativo → legale → reputazionale' },
      ],
      narration: [
        'Ultimo tema: il rischio operativo.',
        {
          spot: 'chip0',
          say: 'Il professore ha ripetuto quattro volte in aula la sua caratteristica unica: lo assumi, ma non ti dà aspettative di guadagno, e le assicurazioni non lo coprono. Sarà quasi certamente una domanda breve.',
        },
        {
          spot: 'chip3',
          say: 'E il caso Redsys è il modello di caso pratico integrato che collega più rischi.',
        },
      ],
    },
    {
      kind: 'slide',
      layout: 'bullets',
      title: 'Definizione e cosa include',
      bullets: [
        '<b>Basilea II</b>: «Riesgo de pérdida debido a la inadecuación o a fallos de los <b>procesos</b>, el <b>personal</b> y los <b>sistemas internos</b> o bien a causa de <b>acontecimientos externos</b>».',
        '<b>Incluye</b> el riesgo <b>legal</b>; <b>excluye</b> el <b>estratégico</b> y el <b>reputacional</b> (non per motivi concettuali: sono difficili da misurare e modellare).',
        "Un evento deve generare una pérdida con <b>reflejo contable</b>; se non c'è perdita (rapina fallita) è una <b>cuasi-pérdida</b> (near miss).",
        'Due dimensioni: <b>severidad</b> (impatto) e <b>frecuencia</b>. Factor de riesgo = punto debole che può favorire un evento.',
        'Inerente a <b>tutti</b> i prodotti, attività, processi e sistemi: ogni dipendente ne è responsabile. Oggi cresce il <b>ciberriesgo</b>.',
      ],
      side: [
        {
          kind: 'exam',
          html: 'La grande novità di <b>Basilea II</b> rispetto al 1988 è proprio il <b>requisito di capitale per il rischio operativo</b> (Pilar I).',
          height: 170,
        },
        {
          kind: 'trap',
          html: '«El riesgo operacional incluye el reputacional» → <b>FALSO</b>. Include il legale, esclude strategico e reputazionale.',
          height: 216,
        },
      ],
      narration: [
        {
          spot: 'body',
          say: 'La definizione di Basilea due va scritta parola per parola: perdite dovute a processi, personale e sistemi interni inadeguati o falliti, oppure a eventi esterni.',
        },
        {
          spot: 'side1',
          say: 'Include il rischio legale, ma esclude strategico e reputazionale, perché sono difficili da misurare. È un vero o falso molto probabile.',
        },
      ],
    },
    {
      kind: 'slide',
      layout: 'cards',
      title: 'In cosa si differenzia dagli altri rischi',
      cols: 3,
      areaH: 250,
      cards: [
        {
          head: '💰 Nessun rendimento atteso',
          color: 'red',
          body: [
            'Credito e mercato si assumono <b>volontariamente</b> in cambio di un rendimento (riesgos remunerados).',
            "L'operativo è <b>inerente</b> all'attività: porta solo perdite possibili.",
          ],
        },
        {
          head: '🛡️ Poco assicurabile',
          color: 'amber',
          body: [
            'Nel 2015 solo ~<b>1%</b> delle perdite operative era coperto da polizze.',
            'Assicurarlo disincentiverebbe i controlli interni.',
          ],
        },
        {
          head: '📊 Difficile da misurare',
          color: 'blue',
          body: [
            'Molti eventi piccoli e frequenti + pochi eventi rari e gravissimi; poche serie di dati.',
          ],
        },
      ],
      bottom: {
        kind: 'answer',
        size: 14,
        html: '«A diferencia de los riesgos de crédito y de mercado, el riesgo operacional <b>no se asume a cambio de una rentabilidad esperada</b>: es inherente a la actividad, solo genera pérdidas potenciales y <b>las aseguradoras apenas lo cubren</b>.» Si può solo ridurre (controlli) o trasferire in parte.',
      },
      narration: [
        {
          spot: 'card0',
          say: 'Ecco la risposta che vuole il professore. Gli altri rischi li assumi aspettandoti un guadagno: presti per incassare interessi, compri azioni per guadagnare. Il rischio operativo no: lo hai per il solo fatto di operare.',
        },
        {
          spot: 'card1',
          say: "E normalmente non viene coperto dalle assicurazioni, perché toglierebbe alla banca l'incentivo a fare buoni controlli interni.",
        },
        { spot: 'bottom', say: "Impara questa frase in spagnolo: è pronta da scrivere all'esame." },
      ],
    },
    {
      kind: 'slide',
      layout: 'table',
      title: 'Quattro fonti e sette categorie di Basilea',
      columns: ['#', 'Categoría', 'Esempi'],
      widths: [50, 360, 510],
      rowHeight: 36,
      size: 12.5,
      rows: [
        [
          '1',
          'Fraude interno',
          'operazioni non autorizzate, malversazione, furto, sobornos (almeno una parte interna)',
        ],
        ['2', 'Fraude externo', 'furto, falsificazione, ataques informáticos, robo de información'],
        [
          '3',
          'Relaciones laborales y seguridad',
          'retribuzioni, licenziamenti, incidenti, discriminazione',
        ],
        [
          '4',
          'Clientes, productos y prácticas',
          'dati confidenziali, manipolazione del mercato, blanqueo, vendita inadeguata',
        ],
        ['5', 'Daños a activos materiales', 'disastri naturali, terrorismo, vandalismo'],
        [
          '6',
          'Incidencias y fallos en sistemas',
          'hardware, software, telecomunicazioni, interruzione forniture',
        ],
        [
          '7',
          'Ejecución, entrega y gestión de procesos',
          'errori di inserimento dati, report inesatti, documentazione mancante',
        ],
      ],
      bottom: {
        kind: 'remember',
        size: 14,
        html: "<b>4 fonti</b>: personas (frode, incompetenza) · procesos (modelli, esecuzione, controlli) · sistemas (guasti IT) · externos. Santander: i <b>processi</b> (cat. 7) sono il 52% degli eventi ma il 17% delle perdite; le <b>prácticas con clientes</b> (cat. 4) l'11% degli eventi ma il <b>59% delle perdite</b>.",
      },
      narration: [
        {
          spot: 'table',
          say: 'Le sette categorie di Basilea si chiedono quasi sempre. Impara a riconoscerle da un esempio.',
        },
        {
          spot: 'bottom',
          say: 'E ricorda i dati del Santander: gli errori di processo sono frequentissimi ma costano poco; le pratiche scorrette con i clienti sono rare ma causano la maggior parte delle perdite. È la differenza tra frequenza e severità.',
        },
      ],
    },
    {
      kind: 'interactive',
      title: 'Gioco: le 7 categorie di Basilea',
      html: baselGame,
      narration: ['Classifica dieci eventi reali nelle categorie di Basilea.'],
    },
    {
      kind: 'slide',
      layout: 'cards',
      title: 'Perdite attese, inattese e di stress',
      cols: 3,
      cards: [
        {
          head: 'Pérdida esperada',
          color: 'green',
          body: [
            '<b>Alta frecuencia, baja severidad</b>.',
            'Si copre come costo corrente, con <b>controles internos</b>.',
          ],
        },
        {
          head: 'Pérdida inesperada',
          color: 'amber',
          body: [
            '<b>Baja frecuencia, alta severidad</b> (scarto tra attesa e quantile).',
            'Si copre con <b>reservas de capital</b> o <b>seguros</b>.',
          ],
        },
        {
          head: 'Stress loss',
          color: 'red',
          body: [
            "Rarissime, estremamente dannose (oltre l'inattesa).",
            '<b>Planes de contingencia</b>; non si coprono del tutto.',
          ],
        },
      ],
      bottom: {
        kind: 'remember',
        html: "Matrice probabilità × impatto (Tema 1): alta frequenza e bassa severità → ridurre con controlli; bassa frequenza e alta severità → trasferire (assicurazione) + capitale; alta e alta → evitare l'attività.",
      },
      narration: [
        'Come per il credito, distinguiamo perdite attese, coperte con i controlli; inattese, coperte con capitale o assicurazione; e di stress, per cui servono piani di contingenza. Collega questa tabella con la matrice probabilità per impatto del Tema 1.',
      ],
    },
    {
      kind: 'slide',
      layout: 'formula',
      title: 'Tre metodi di Basilea II per il capitale',
      formulas: [
        { label: '1 · INDICADOR BÁSICO (BIA)' },
        { f: 'RC = Σ(IB⁺ × 15%) / n', size: 17 },
        { f: 'n = anni con IB positivo', size: 14 },
        { label: '2 · ESTÁNDAR (SA)' },
        { f: 'RC = Σ_3años max[Σ IB_i·β_i, 0] / 3', size: 15 },
        { f: 'β = 18% / 15% / 12% (8 líneas)', size: 14 },
        { label: '3 · AVANZADOS (AMA)' },
        { f: 'modello interno approvato', size: 15 },
      ],
      example: {
        size: 13.5,
        html: [
          "<b>BIA</b>: IB = 120, 150, −20 M€ → escludo l'anno negativo, n = 2 → RC = (120 + 150) × 0,15 / 2 = <b>20,25 M€</b>. ⚠️ Non dividere per 3!",
          '<b>SA</b> (un anno): minorista 200 × 12% = 24; comercial 100 × 15% = 15; negociación 50 × 18% = 9 → 48 M€. Si divide <b>sempre per 3</b>.',
          '<b>AMA</b>: 4 elementi obbligatori: <b>datos internos</b> (pietra angolare), <b>datos externos</b>, <b>análisis de escenarios</b>, <b>factores de entorno y control interno</b>.',
          'Più sofisticato il metodo → in genere meno capitale richiesto.',
        ],
      },
      narration: [
        {
          spot: 'formulas',
          say: "Tre metodi per calcolare il capitale. Il metodo dell'indicatore base applica il quindici per cento alla media dei ricavi lordi positivi.",
        },
        {
          spot: 'example',
          say: 'La trappola: con un anno negativo, lo escludi e dividi per due, non per tre. Nel metodo standard invece un anno negativo vale zero ma dividi sempre per tre. E per gli AMA ricorda i quattro elementi: dati interni, dati esterni, scenari e fattori di contesto e controllo interno.',
        },
      ],
    },
    {
      kind: 'interactive',
      title: 'Calcolatore: capitale per rischio operativo',
      html: capitalLab,
      narration: ['Prova a rendere negativo un anno e confronta come reagiscono i due metodi.'],
    },
    {
      kind: 'slide',
      layout: 'cards',
      title: 'Caso integrato: cyberattacco a Redsys (Black Friday)',
      cols: 4,
      cards: [
        {
          head: '1 · Operativo',
          color: 'red',
          size: 14,
          body: [
            'Origine: attacco hacker esterno / fallo de sistemas; ~mezzo milione di carte compromesse.',
            '<i>Fraude externo (cat. 2).</i>',
          ],
        },
        {
          head: '2 · Legal / compliance',
          color: 'violet',
          size: 14,
          body: [
            'Notifica della violazione entro <b>48 ore</b>; comunicata dopo <b>14 giorni</b> → sanzioni e responsabilità.',
          ],
        },
        {
          head: '3 · Reputacional',
          color: 'amber',
          size: 14,
          body: [
            "Redsys è partecipata dalle grandi banche: la notizia danneggia la fiducia nell'intero sistema bancario.",
          ],
        },
        {
          head: '4 · Effetti a catena',
          color: 'blue',
          size: 14,
          body: [
            'Comunicazione scomposta → panico e <b>phishing</b> (falsi operatori della banca) → nuovo rischio operativo e reputazionale.',
          ],
        },
      ],
      bottom: {
        kind: 'answer',
        html: "Schema per il caso pratico: identifica il rischio d'<b>origine</b> (termine spagnolo esatto) → <b>conseguenze</b> e rischi di secondo livello → <b>misure</b>: ciberseguridad, plan de continuidad, comunicación rápida y ordenada, seguro, controles.",
      },
      narration: [
        {
          spot: 'card0',
          say: "Il professore ha portato il caso Redsys come esempio ideale di caso pratico. L'origine è un rischio operativo: un attacco informatico.",
        },
        {
          spot: 'card1',
          say: 'Da lì nasce un rischio legale, perché la violazione andava notificata entro quarantotto ore e invece sono passati quattordici giorni.',
        },
        {
          spot: 'card2',
          say: 'Poi il rischio reputazionale per tutto il sistema bancario, e gli effetti a catena: phishing e panico. Saper collegare così i rischi è quello che il professore valuta di più.',
        },
      ],
    },
    {
      kind: 'quiz',
      title: 'Verifica Tema 5 · stile esame',
      narration: ['Verifica finale sul rischio operativo.'],
      questions: [
        {
          vf: false,
          text: 'El riesgo operacional incluye el riesgo reputacional.',
          why: 'FALSO. Basilea include il legale ma esclude strategico e reputazionale, per la difficoltà di misurarli.',
        },
        {
          vf: false,
          text: 'El riesgo operacional se asume a cambio de una rentabilidad esperada.',
          why: "FALSO. È inerente all'attività, non genera aspettativa di guadagno e le assicurazioni lo coprono appena.",
        },
        {
          vf: true,
          text: 'En el método del indicador básico se excluyen los años con ingresos brutos negativos.',
          why: 'VERDADERO. Si media solo sugli anni positivi (n = anni positivi), con α = 15%.',
        },
        {
          q: 'Un empleado que oculta pérdidas de trading es:',
          options: [
            'Fraude externo',
            'Fraude interno',
            'Ejecución de procesos',
            'Prácticas con clientes',
          ],
          correct: 1,
          why: 'Almeno una parte interna: fraude interno (cat. 1).',
        },
        {
          q: 'En el método del indicador básico α vale:',
          options: ['12%', '15%', '18%', '8%'],
          correct: 1,
          why: 'α = 15%. Nel metodo standard β = 12/15/18% per linea.',
        },
        {
          q: 'Los eventos de alta frecuencia y baja severidad se cubren con:',
          options: ['Capital', 'Seguros', 'Controles internos (pérdida esperada)', 'No se cubren'],
          correct: 2,
          why: 'Perdita attesa → costo corrente e controlli.',
        },
        {
          q: 'Los métodos AMA exigen cuatro elementos:',
          options: [
            'PD, EAD, LGD, M',
            'Datos internos, datos externos, análisis de escenarios y factores de entorno y control interno',
            'VaR, CeR, RORAC, backtest',
            'Los tres pilares de Basilea',
          ],
          correct: 1,
          why: 'I dati interni sono la pietra angolare.',
        },
        {
          q: 'Ingresos brutos de 3 años: 120, 150 y −20 M€. Capital por BIA:',
          options: ['12,5 M€', '20,25 M€', '13,5 M€', '40,5 M€'],
          correct: 1,
          why: '(120 + 150) × 0,15 / 2 = 20,25 M€.',
        },
        {
          short: '¿En qué se diferencia el riesgo operacional del resto de riesgos?',
          answer:
            'Los riesgos de crédito y de mercado se asumen voluntariamente a cambio de una rentabilidad esperada. El operacional se asume por el simple hecho de operar (inherente a procesos, personas, sistemas y eventos externos): no genera expectativa de beneficio, solo pérdidas potenciales, y las aseguradoras apenas lo cubren (en 2015 solo ~1% de las pérdidas estaba asegurado; asegurarlo desincentivaría los controles internos). Además es difícil de medir.',
        },
        {
          short: 'Define el riesgo operacional y clasifica sus orígenes.',
          answer:
            'Según Basilea II: riesgo de pérdida debido a la inadecuación o a fallos de los procesos, el personal y los sistemas internos o bien a causa de acontecimientos externos. Incluye el legal y excluye el estratégico y el reputacional. Orígenes: personas (fraude, incompetencia), procesos (errores en modelos, ejecución, controles), sistemas (fallos de hardware/software) y eventos externos.',
        },
        {
          short: 'Caso Redsys: ¿qué riesgos identificas y cómo se relacionan?',
          answer:
            'Origen operacional (ciberataque externo, fallo de sistemas, fraude externo con robo de datos de ~500.000 tarjetas). Legal/cumplimiento normativo: obligación de notificar en 48 horas y retraso de 14 días → sanciones. Reputacional: daño a la confianza en Redsys y en los bancos accionistas. Efectos de segundo nivel: una comunicación desordenada en Black Friday genera pánico y phishing, que amplifica el riesgo operacional y reputacional. Medidas: ciberseguridad, plan de continuidad, comunicación rápida y ordenada, controles.',
        },
      ],
    },
  ],
};
