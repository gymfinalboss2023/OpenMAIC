// Shared page shell for the interactive scenes: one self-contained HTML
// document (inline CSS/JS, no network), rendered by OpenMAIC in a sandboxed iframe.
export function shell({ title, accent = '#1d4ed8', body }) {
  return `<!doctype html>
<html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<style>
:root{--a:${accent};--ink:#1f2937;--mut:#64748b;--line:#e2e8f0}
*{box-sizing:border-box}
body{margin:0;font-family:Inter,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:var(--ink);background:#f1f5f9;padding:18px;line-height:1.45}
h1{font-size:22px;margin:0 0 6px;color:#0f2a4a;border-left:6px solid var(--a);padding-left:10px}
h2{font-size:17px;margin:4px 0 10px;color:#0f2a4a}
.lead{color:#334155;margin:4px 0 14px}
.card{background:#fff;border:1px solid var(--line);border-radius:12px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
.grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px}
.grid3{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}
.row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.between{justify-content:space-between}
label{display:block;font-size:13px;color:#334155;margin:6px 0}
input,select,textarea{display:block;width:100%;margin-top:3px;padding:7px 9px;border:1px solid #cbd5e1;border-radius:8px;font:inherit;font-size:14px;background:#fff}
textarea{font-family:Menlo,Consolas,monospace;font-size:13px}
.inline input,.inline select{display:inline-block;width:auto}
.btn{background:var(--a);color:#fff;border:0;border-radius:8px;padding:9px 16px;font-weight:600;cursor:pointer;font-size:14px;margin-top:8px}
.btn.ghost{background:#fff;color:var(--a);border:1.5px solid var(--a)}
.opt{background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:8px;padding:9px;cursor:pointer;font:inherit;font-size:14px;text-align:center}
.opt:hover{border-color:var(--a)}
.opt.right{background:#dcfce7;border-color:#16a34a}.opt.wrong{background:#fee2e2;border-color:#dc2626}
.pill{background:#e2e8f0;border-radius:999px;padding:3px 10px;font-size:12px;font-weight:600}.pill.ok{background:#dcfce7;color:#166534}
.res{padding:7px 10px;border-radius:8px;background:#f8fafc;margin:5px 0;font-size:14px;border:1px solid var(--line)}
.good{background:#f0fdf4;border-color:#86efac;color:#14532d}.bad{background:#fef2f2;border-color:#fca5a5;color:#7f1d1d}
.fb .good,.fb .bad{padding:10px;border-radius:8px;border:1px solid;margin-top:10px}
.tip{background:#fffbeb;border:1px solid #fcd34d;border-radius:8px;padding:9px 11px;margin-top:10px;font-size:13.5px}
.big{font-size:26px;font-weight:800}
table{border-collapse:collapse;width:100%;font-size:13px}th,td{border:1px solid var(--line);padding:5px 7px;text-align:right}th{background:#f1f5f9}
td.l,th.l{text-align:left}
.tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}.tab{border:1.5px solid var(--a);background:#fff;color:var(--a);border-radius:999px;padding:6px 14px;cursor:pointer;font-weight:600;font-size:13px}.tab.on{background:var(--a);color:#fff}
.hide{display:none}
svg text{font-family:inherit}
</style></head><body>
<h1>${title}</h1>
${body}
</body></html>`;
}
