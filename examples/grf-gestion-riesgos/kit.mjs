// Small authoring kit: turns a compact lesson description into an OpenMAIC
// classroom manifest (the same shape as a Classroom ZIP's manifest.json).

export const COLORS = {
  ink: '#1f2937',
  muted: '#4b5563',
  navy: '#0f2a4a',
  blue: '#1d4ed8',
  teal: '#0f766e',
  amber: '#b45309',
  red: '#b91c1c',
  green: '#15803d',
  violet: '#6d28d9',
  paper: '#f8fafc',
};

const TINTS = {
  blue: { bg: '#eff6ff', border: '#93c5fd', head: '#1d4ed8' },
  teal: { bg: '#f0fdfa', border: '#5eead4', head: '#0f766e' },
  amber: { bg: '#fffbeb', border: '#fcd34d', head: '#b45309' },
  red: { bg: '#fef2f2', border: '#fca5a5', head: '#b91c1c' },
  green: { bg: '#f0fdf4', border: '#86efac', head: '#15803d' },
  violet: { bg: '#f5f3ff', border: '#c4b5fd', head: '#6d28d9' },
  gray: { bg: '#f8fafc', border: '#cbd5e1', head: '#334155' },
};

const FONT = 'Inter, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const RECT = 'M 0 0 L 200 0 L 200 200 L 0 200 Z';

let counter = 0;
const uid = (p) => `${p}-${(++counter).toString(36)}`;

function textEl({
  left,
  top,
  width,
  height,
  html,
  color = COLORS.ink,
  fill,
  lineHeight = 1.4,
  paragraphSpace = 6,
  name,
}) {
  return {
    id: uid('t'),
    type: 'text',
    left,
    top,
    width,
    height,
    rotate: 0,
    content: html,
    defaultFontName: FONT,
    defaultColor: color,
    lineHeight,
    paragraphSpace,
    ...(fill ? { fill } : {}),
    ...(name ? { name } : {}),
  };
}

function boxEl({
  left,
  top,
  width,
  height,
  fill,
  border,
  html,
  color = COLORS.ink,
  align = 'top',
  radius = false,
}) {
  return {
    id: uid('s'),
    type: 'shape',
    left,
    top,
    width,
    height,
    rotate: 0,
    viewBox: [200, 200],
    path: radius
      ? 'M 12 0 L 188 0 Q 200 0 200 12 L 200 188 Q 200 200 188 200 L 12 200 Q 0 200 0 188 L 0 12 Q 0 0 12 0 Z'
      : RECT,
    fixedRatio: false,
    fill,
    ...(border ? { outline: { style: 'solid', width: 1.5, color: border } } : {}),
    ...(html
      ? {
          text: {
            content: html,
            defaultFontName: FONT,
            defaultColor: color,
            align,
            lineHeight: 1.4,
            paragraphSpace: 5,
          },
        }
      : {}),
  };
}

const p = (inner, style = '') => `<p style="${style}">${inner}</p>`;
const px = (n) => `font-size:${n}px`;

function header(title, kicker, accent) {
  return [
    boxEl({ left: 0, top: 0, width: 1000, height: 6, fill: accent }),
    textEl({
      left: 40,
      top: 22,
      width: 920,
      height: 30,
      html: p(kicker, `${px(13)};letter-spacing:2px;color:${accent};font-weight:bold`),
    }),
    textEl({
      left: 40,
      top: 46,
      width: 920,
      height: 56,
      html: p(title, `${px(30)};font-weight:bold;color:${COLORS.navy}`),
      name: 'title',
    }),
  ];
}

function footer(lessonTag) {
  return [
    textEl({
      left: 40,
      top: 528,
      width: 920,
      height: 28,
      html: p(lessonTag, `${px(11)};color:#94a3b8`),
    }),
  ];
}

function bulletsHtml(items, size = 17) {
  return items
    .map((it) =>
      p(`<span style="color:#94a3b8">●</span>&nbsp; ${it}`, `${px(size)};margin-bottom:8px`),
    )
    .join('');
}

function callout(kind, html, box) {
  const map = {
    trap: { tint: TINTS.red, label: '⚠️ TRAPPOLA' },
    remember: { tint: TINTS.amber, label: '⭐ DA RICORDARE' },
    exam: { tint: TINTS.violet, label: "🎯 ALL'ESAME" },
    answer: { tint: TINTS.green, label: '✍️ COME RISPONDERE' },
    example: { tint: TINTS.blue, label: '🧮 CASO SVOLTO' },
  };
  const { tint, label } = map[kind];
  return boxEl({
    ...box,
    fill: tint.bg,
    border: tint.border,
    radius: true,
    html:
      p(
        label,
        `${px(12)};font-weight:bold;letter-spacing:1px;color:${tint.head};margin-bottom:6px`,
      ) +
      (Array.isArray(html)
        ? html.map((h) => p(h, px(box.size ?? 15))).join('')
        : p(html, px(box.size ?? 15))),
  });
}

/** Lay out a slide from a compact spec. Returns { canvas, elementsByKey }. */
function buildCanvas(spec, lesson) {
  const accent = lesson.accent;
  const els = [];
  const keys = {};
  const bg = { type: 'solid', color: '#ffffff' };

  if (spec.layout === 'cover') {
    els.push(boxEl({ left: 0, top: 0, width: 1000, height: 562.5, fill: COLORS.navy }));
    els.push(boxEl({ left: 0, top: 0, width: 14, height: 562.5, fill: accent }));
    els.push(
      textEl({
        left: 70,
        top: 60,
        width: 860,
        height: 30,
        html: p(spec.kicker, `${px(15)};letter-spacing:3px;color:#93c5fd;font-weight:bold`),
        color: '#ffffff',
      }),
    );
    const title = textEl({
      left: 70,
      top: 100,
      width: 860,
      height: 120,
      html: p(spec.title, `${px(44)};font-weight:bold;line-height:1.15`),
      color: '#ffffff',
    });
    els.push(title);
    keys.title = title.id;
    els.push(
      textEl({
        left: 70,
        top: 230,
        width: 860,
        height: 60,
        html: p(spec.subtitle, `${px(19)};color:#cbd5e1`),
        color: '#ffffff',
      }),
    );
    if (spec.chips) {
      const w = (860 - (spec.chips.length - 1) * 14) / spec.chips.length;
      spec.chips.forEach((chip, i) => {
        const el = boxEl({
          left: 70 + i * (w + 14),
          top: 330,
          width: w,
          height: 150,
          fill: '#13365e',
          border: '#2b5687',
          radius: true,
          color: '#ffffff',
          html:
            p(chip.head, `${px(15)};font-weight:bold;color:#fcd34d;margin-bottom:6px`) +
            p(chip.body, `${px(14)};color:#e2e8f0`),
        });
        els.push(el);
        keys[`chip${i}`] = el.id;
      });
    }
    return { canvas: canvas(els, bg), keys };
  }

  els.push(...header(spec.title, spec.kicker ?? lesson.kicker, accent));
  const top = 112;

  if (spec.layout === 'bullets') {
    const hasSide = !!spec.side;
    const width = hasSide ? 540 : 920;
    const body = textEl({
      left: 40,
      top,
      width,
      height: 400,
      html: bulletsHtml(spec.bullets, spec.size ?? 17),
    });
    els.push(body);
    keys.body = body.id;
    if (hasSide) {
      const sides = Array.isArray(spec.side) ? spec.side : [spec.side];
      let y = top;
      const h = (400 - (sides.length - 1) * 14) / sides.length;
      sides.forEach((s, i) => {
        const el = callout(s.kind, s.html, {
          left: 600,
          top: y,
          width: 360,
          height: s.height ?? h,
          size: s.size,
        });
        els.push(el);
        keys[`side${i}`] = el.id;
        y += (s.height ?? h) + 14;
      });
    }
  } else if (spec.layout === 'cards') {
    const cols = spec.cols ?? spec.cards.length;
    const rows = Math.ceil(spec.cards.length / cols);
    const gap = 14;
    const areaH = spec.areaH ?? (spec.bottom ? 280 : 400);
    const w = (920 - (cols - 1) * gap) / cols;
    const h = (areaH - (rows - 1) * gap) / rows;
    spec.cards.forEach((c, i) => {
      const tint = TINTS[c.color ?? 'gray'];
      const col = i % cols;
      const row = Math.floor(i / cols);
      const bodyItems = Array.isArray(c.body) ? c.body : [c.body];
      const el = boxEl({
        left: 40 + col * (w + gap),
        top: top + row * (h + gap),
        width: w,
        height: h,
        fill: tint.bg,
        border: tint.border,
        radius: true,
        html:
          p(
            c.head,
            `${px(c.headSize ?? 17)};font-weight:bold;color:${tint.head};margin-bottom:6px`,
          ) + bodyItems.map((b) => p(b, px(c.size ?? spec.size ?? 15))).join(''),
      });
      els.push(el);
      keys[`card${i}`] = el.id;
    });
    if (spec.bottom) {
      const el = callout(spec.bottom.kind, spec.bottom.html, {
        left: 40,
        top: top + areaH + 14,
        width: 920,
        height: 400 - areaH - 14,
        size: spec.bottom.size ?? 15,
      });
      els.push(el);
      keys.bottom = el.id;
    }
  } else if (spec.layout === 'table') {
    const cols = spec.columns.length;
    const widths = spec.widths ?? spec.columns.map(() => 920 / cols);
    const rowH = spec.rowHeight ?? Math.min(56, (spec.bottom ? 300 : 400) / (spec.rows.length + 1));
    let x = 40;
    spec.columns.forEach((c, j) => {
      els.push(
        boxEl({
          left: x,
          top,
          width: widths[j],
          height: rowH,
          fill: accent,
          color: '#ffffff',
          align: 'middle',
          html: p(c, `${px(14)};font-weight:bold`),
        }),
      );
      x += widths[j];
    });
    spec.rows.forEach((r, i) => {
      let xx = 40;
      r.forEach((cell, j) => {
        els.push(
          boxEl({
            left: xx,
            top: top + rowH * (i + 1),
            width: widths[j],
            height: rowH,
            fill: i % 2 ? '#ffffff' : '#f1f5f9',
            border: '#e2e8f0',
            align: 'middle',
            html: p(cell, `${px(spec.size ?? 13)}${j === 0 ? ';font-weight:bold' : ''}`),
          }),
        );
        xx += widths[j];
      });
    });
    keys.table = els[els.length - 1].id;
    if (spec.bottom) {
      const y = top + rowH * (spec.rows.length + 1) + 14;
      const el = callout(spec.bottom.kind, spec.bottom.html, {
        left: 40,
        top: y,
        width: 920,
        height: Math.max(60, 512 - y),
        size: spec.bottom.size ?? 15,
      });
      els.push(el);
      keys.bottom = el.id;
    }
  } else if (spec.layout === 'formula') {
    // left: formulas; right: worked example
    const f = boxEl({
      left: 40,
      top,
      width: spec.example ? 430 : 920,
      height: 400,
      fill: '#0f172a',
      radius: true,
      color: '#e2e8f0',
      html: spec.formulas
        .map((x) =>
          x.label
            ? p(
                x.label,
                `${px(12)};letter-spacing:1px;color:#93c5fd;font-weight:bold;margin-bottom:2px`,
              )
            : p(
                x.f,
                `${px(x.size ?? 18)};font-family:Menlo,Consolas,monospace;color:#fde68a;margin-bottom:12px`,
              ),
        )
        .join(''),
    });
    els.push(f);
    keys.formulas = f.id;
    if (spec.example) {
      const el = callout(spec.example.kind ?? 'example', spec.example.html, {
        left: 490,
        top,
        width: 470,
        height: 400,
        size: spec.example.size ?? 14,
      });
      els.push(el);
      keys.example = el.id;
    }
  }
  els.push(...footer(lesson.footer));
  return { canvas: canvas(els, bg), keys };
}

function canvas(elements, background) {
  return {
    id: uid('slide'),
    viewportSize: 1000,
    viewportRatio: 0.5625,
    theme: {
      backgroundColor: '#ffffff',
      themeColors: [COLORS.navy, COLORS.blue],
      fontColor: COLORS.ink,
      fontName: FONT,
    },
    elements,
    background,
  };
}

function speechActions(narration, keys) {
  const actions = [];
  for (const line of narration ?? []) {
    if (typeof line === 'string') {
      actions.push({ id: uid('a'), type: 'speech', text: line });
    } else {
      if (line.spot && keys[line.spot]) {
        actions.push({
          id: uid('a'),
          type: 'spotlight',
          elementId: keys[line.spot],
          dimOpacity: 0.4,
        });
      }
      actions.push({ id: uid('a'), type: 'speech', text: line.say });
    }
  }
  return actions;
}

export function buildManifest(lesson) {
  const scenes = lesson.scenes.map((s, order) => {
    if (s.kind === 'slide') {
      const { canvas: c, keys } = buildCanvas(s, lesson);
      return {
        type: 'slide',
        title: s.sceneTitle ?? s.title.replace(/<[^>]+>/g, ''),
        order,
        content: { type: 'slide', canvas: c },
        actions: speechActions(s.narration, keys),
      };
    }
    if (s.kind === 'interactive') {
      return {
        type: 'interactive',
        title: s.title,
        order,
        content: { type: 'interactive', html: s.html, widgetType: s.widgetType ?? 'simulation' },
        actions: speechActions(s.narration, {}),
      };
    }
    if (s.kind === 'quiz') {
      return {
        type: 'quiz',
        title: s.title,
        order,
        content: {
          type: 'quiz',
          questions: s.questions.map((q, i) => normalizeQuestion(q, i)),
        },
        actions: speechActions(s.narration, {}),
      };
    }
    throw new Error(`unknown scene kind ${s.kind}`);
  });
  const now = Date.parse('2026-12-19T12:00:00Z');
  return {
    formatVersion: 1,
    exportedAt: new Date(now).toISOString(),
    appVersion: 'grf-lessons-1.0',
    stage: {
      name: lesson.name,
      description: lesson.description,
      language: "Italiano, con i termini tecnici in spagnolo usati all'esame",
      createdAt: now,
      updatedAt: now,
    },
    agents: [
      {
        name: 'Prof. Riesgos',
        role: 'teacher',
        persona:
          "Docente di Gestión de Riesgos Financieros (Universidad de León). Spiega in italiano usando i termini spagnoli dell'esame, insiste su calcolo + interpretazione e sulle trappole tipiche.",
        avatar: '/avatars/teacher.png',
        color: '#1d4ed8',
        priority: 10,
      },
      {
        name: 'Compagno curioso',
        role: 'student',
        persona:
          'Studente che prepara lo stesso esame e fa le domande che farebbe chi studia per la prima volta.',
        avatar: '/avatars/curious.png',
        color: '#0284c7',
        priority: 5,
      },
    ],
    scenes,
    mediaIndex: {},
  };
}

function normalizeQuestion(q, i) {
  const id = `q${i + 1}`;
  if (q.vf !== undefined) {
    return {
      id,
      type: 'single',
      question: `Verdadero o falso? «${q.text}»`,
      options: [
        { label: 'Verdadero', value: 'A' },
        { label: 'Falso', value: 'B' },
      ],
      answer: [q.vf ? 'A' : 'B'],
      analysis: q.why,
      hasAnswer: true,
      points: 1,
    };
  }
  if (q.short) {
    return {
      id,
      type: 'short_answer',
      question: q.short,
      analysis: q.answer,
      commentPrompt: q.answer,
      hasAnswer: false,
      points: 2,
    };
  }
  const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
  return {
    id,
    type: q.multiple ? 'multiple' : 'single',
    question: q.q,
    options: q.options.map((label, j) => ({ label, value: letters[j] })),
    answer: (Array.isArray(q.correct) ? q.correct : [q.correct]).map((j) => letters[j]),
    analysis: q.why,
    hasAnswer: true,
    points: 1,
  };
}

export { callout as _callout };
