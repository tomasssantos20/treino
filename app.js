'use strict';
(() => {
const $ = id => document.getElementById(id);
const INICIO = new Date(2026, 11, 28), SEMANAS = 12, SALTO = 2.5, PRE = 'treino/';

/* ---------- Datas e números ---------- */
const pad = n => String(n).padStart(2, '0');
const chave = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const ler = k => { const [a, b, c] = k.split('-'); return new Date(a, b - 1, c); };
const mais = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const segunda = d => mais(d, -((d.getDay() + 6) % 7));
const semana = d => Math.round((segunda(d) - INICIO) / 6048e5) + 1;
const leve = d => [6, 12].includes(semana(d));
const fmt = (n, casas = 1) => n.toFixed(casas).replace('.', ',');
const kgs = n => String(Math.round(n * 100) / 100).replace('.', ',');
const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) && n > 0 ? n : 0; };
const dataPt = (d, o = { day: 'numeric', month: 'long' }) => d.toLocaleDateString('pt-PT', o);
const curta = d => dataPt(d, { day: 'numeric', month: 'short' }).replace('.', '');
const mmss = s => Math.floor(s / 60) + ':' + pad(s % 60);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const copia = o => JSON.parse(JSON.stringify(o));
const icone = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;

/* ---------- Registos (localStorage) ---------- */
const D = { dias: {}, compras: {} };
let P = copia(PLANO_BASE);

function gravar(id, v) {
  try { localStorage.setItem(PRE + id, typeof v === 'string' ? v : JSON.stringify(v)); return true; }
  catch (e) { avisar('Não ficou guardado: o navegador não tem espaço ou bloqueia os registos.'); return false; }
}
function carregar() {
  D.dias = {}; D.compras = {};
  try {
    for (const k of Object.keys(localStorage)) {
      const m = /^treino\/(dias|compras)\/(\d{4}-\d\d-\d\d)$/.exec(k);
      if (!m) continue;
      try { const v = JSON.parse(localStorage.getItem(k)); if (v && typeof v === 'object') D[m[1]][m[2]] = v; } catch (e) { /* registo estragado: fica de fora */ }
    }
    P = limpar(JSON.parse(localStorage.getItem(PRE + 'plano') || 'null')) || copia(PLANO_BASE);
  } catch (e) { avisar('Não consegui ler os registos neste navegador.'); }
}
const reg = (c, k) => D[c][k] || {};
function guardar(c, k, fn) { const o = copia(reg(c, k)); fn(o); D[c][k] = o; gravar(c + '/' + k, o); }
const guardarEx = (id, v) => guardar('dias', chave(dia), o => { o.ex = { ...o.ex, [id]: { ...(o.ex || {})[id], ...v } }; });

// Confirma que um plano lido do telemóvel ou de uma cópia tem a forma certa.
function limpar(o) {
  if (!o || typeof o !== 'object' || !o.metas || !o.exercicios || !Array.isArray(o.refeicoes) || !Array.isArray(o.compras)) return null;
  const t = v => String(v ?? '').slice(0, 300), id = v => t(v).replace(/[^\w-]/g, '');
  const n = (v, a, b, d) => { v = +v; return v >= a && v <= b ? v : d; };
  const m = PLANO_BASE.metas, r = { metas: {}, exercicios: {}, refeicoes: [], compras: [], antigos: {} };
  const mac = (x, c) => x[c] === null || x[c] === undefined || x[c] === '' ? null : n(x[c], 0, 1000, null);
  r.metas = { kcal: n(o.metas.kcal, 1000, 8000, m.kcal), p: n(o.metas.p, 1, 1000, m.p), h: n(o.metas.h, 1, 1500, m.h), l: n(o.metas.l, 1, 500, m.l), pesoInicial: n(o.metas.pesoInicial, 30, 200, m.pesoInicial), pesoObjetivo: n(o.metas.pesoObjetivo, 30, 200, m.pesoObjetivo) };
  const ok = l => (Array.isArray(l) ? l : []).filter(x => x && id(x.id) && x.nome);
  for (const d of [1, 3]) r.exercicios[d] = ok(o.exercicios[d]).map(x => ({ id: id(x.id), nome: t(x.nome), series: Math.round(n(x.series, 1, 10, 3)), reps: t(x.reps), descanso: Math.round(n(x.descanso, 5, 900, 60)), par: !!x.par, carga: !!x.carga, nota: t(x.nota) }));
  r.refeicoes = ok(o.refeicoes).map(x => ({ id: id(x.id), hora: /^\d\d:\d\d$/.test(x.hora) ? x.hora : '', nome: t(x.nome), desc: t(x.desc), kcal: Math.round(n(x.kcal, 0, 5000, 0)), p: mac(x, 'p'), h: mac(x, 'h'), l: mac(x, 'l') }));
  // O lanche da tarde chamava-se «Batido».
  for (const x of r.refeicoes) { const b = PLANO_BASE.refeicoes.find(y => y.id === '3'); if (x.id === '3' && x.nome === 'Batido' && b.desc === 'Batido: ' + x.desc) { x.nome = b.nome; x.desc = b.desc; } }
  // Planos guardados antes de haver proteína: usa os valores de base nas refeições que não foram mudadas.
  for (const x of r.refeicoes) { const b = PLANO_BASE.refeicoes.find(y => y.id === x.id); if (b && x.p === null && x.h === null && x.l === null && b.desc === x.desc && b.kcal === x.kcal) Object.assign(x, { p: b.p, h: b.h, l: b.l }); }
  r.compras = ok(o.compras).map(x => ({ id: id(x.id), nome: t(x.nome), qtd: t(x.qtd) }));
  for (const k in o.antigos || {}) if (id(k)) r.antigos[id(k)] = t(o.antigos[k]);
  return r;
}

/* ---------- Estado do ecrã ---------- */
const hojeK = () => chave(new Date());
let dia = ler(hojeK()), visto = hojeK(), aba = 'dia', prog = 'peso', sub = 'regras', exSel = '', instalar = null;
const ABAS = [['dia', 'Dia'], ['treino', 'Treino'], ['progresso', 'Progresso'], ['compras', 'Compras'], ['plano', 'Plano']];

let avT;
function avisar(txt, bt, fn, dura = 5000) {
  const a = $('aviso'); clearTimeout(avT); a.textContent = '';
  const s = document.createElement('span'); s.textContent = txt; a.append(s);
  if (bt) { const b = document.createElement('button'); b.textContent = bt; b.onclick = () => { a.textContent = ''; fn(); }; a.append(b); }
  if (dura) avT = setTimeout(() => { a.textContent = ''; }, dura);
}

function cabecalho() {
  const w = semana(dia), d = dia.getDay(), k = chave(dia), s = segunda(dia), h = hojeK();
  $('date').textContent = (k === h ? 'Hoje, ' : '') + dataPt(dia, { weekday: 'long', day: 'numeric', month: 'long' });
  $('title').textContent = DIAS[d][0];
  $('sub').textContent = (w >= 1 && w <= SEMANAS ? `Semana ${w} de ${SEMANAS}. ` : w < 1 ? 'O plano começa a 28 de dezembro. ' : '') + DIAS[d][1];
  $('hoje').hidden = k === h;
  $('wk').innerHTML = [0, 1, 2, 3, 4, 5, 6].map(i => {
    const x = mais(s, i), xk = chave(x);
    return `<button id="d${i}" data-dia="${xk}" class="${xk === h ? 'agora' : ''}" aria-label="${dataPt(x, { weekday: 'long', day: 'numeric', month: 'long' })}, ${DIAS[x.getDay()][0]}" ${xk === k ? 'aria-current="date"' : ''}>${['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'][i]}<b>${x.getDate()}</b>${DIAS[x.getDay()][2]}</button>`;
  }).join('');
  $('tabs').innerHTML = ABAS.map(([a, n]) => `<button id="aba-${a}" data-aba="${a}" ${a === aba ? 'aria-current="page"' : ''}>${icone(a)}${n}</button>`).join('');
}

function desenhar() {
  const f = document.activeElement?.id, chips = document.querySelector('.chips')?.scrollLeft;
  cabecalho();
  $('main').innerHTML = { dia: ecraDia, treino: ecraTreino, progresso: ecraProgresso, compras: ecraCompras, plano: ecraPlano }[aba]();
  if (aba === 'progresso') graficos();
  if (chips) { const c = document.querySelector('.chips'); if (c) c.scrollLeft = chips; }
  if (f && document.activeElement?.id !== f) $(f)?.focus({ preventScroll: true });
}

/* ---------- Dia ---------- */
function ultima(ex, k) {
  const ks = Object.keys(D.dias).filter(x => x < k && +D.dias[x].ex?.[ex]?.kg > 0).sort();
  return ks.length ? D.dias[ks[ks.length - 1]].ex[ex] : null;
}
const seriesDe = e => leve(dia) ? Math.ceil(e.series / 2) : e.series;
function sugestao(e) {
  const l = e.carga && ultima(e.id, chave(dia));
  return l ? { ult: +l.kg, hoje: l.ok && !leve(dia) ? +l.kg + SALTO : +l.kg } : null;
}
const campoKg = (e, r, x, s) => `<div class="kg"><button data-passo="-1" data-id="${e.id}" id="${x}mn-${e.id}" aria-label="Menos 2,5 kg">${icone('menos')}</button><input id="${x}-${e.id}" data-ex="${e.id}" inputmode="decimal" autocomplete="off" maxlength="6" placeholder="${x === 'g' && s ? kgs(s.hoje) : 'kg'}" aria-label="${esc(e.nome)}: carga em kg" value="${+r.kg ? kgs(+r.kg) : ''}"><button data-passo="1" data-id="${e.id}" id="${x}ms-${e.id}" aria-label="Mais 2,5 kg">${icone('mais')}</button></div>`;
function cartaoEx(e) {
  const r = reg('dias', chave(dia)).ex?.[e.id] || {}, n = seriesDe(e), s = sugestao(e);
  const feitas = r.s === undefined ? (r.ok ? n : 0) : r.s;
  return `<div class="ex">
    <div class="ex-c">${FIGURAS(e.id) && `<button class="ex-f" id="v-${e.id}" data-ver="${e.id}" aria-label="Ver como se faz: ${esc(e.nome)}">${FIGURAS(e.id)}</button>`}<div><h3>${esc(e.nome)}</h3><p>${n} × ${esc(e.reps)}${e.nota ? ', ' + esc(e.nota) : ''}</p></div>
      <button class="desc" id="t-${e.id}" data-timer="${e.id}" aria-label="Começar descanso de ${e.descanso} segundos">${icone('relogio')}${e.descanso % 60 ? e.descanso + ' s' : e.descanso / 60 + ' min'}</button>
      <label><input type="checkbox" id="ok-${e.id}" data-ok="${e.id}" aria-label="${esc(e.nome)}: séries completas" ${r.ok ? 'checked' : ''}></label></div>
    ${s ? `<div class="ult"><span>Última: ${kgs(s.ult)} kg</span><button class="usar" id="us-${e.id}" data-usar="${e.id}">Usar ${kgs(s.hoje)} kg hoje</button></div>` : ''}
    <div class="ex-a">
      <div class="pips" role="group" aria-label="Séries de ${esc(e.nome)}">${Array.from({ length: n }, (_, i) => `<button id="s-${e.id}-${i + 1}" data-serie="${e.id}" data-n="${i + 1}" aria-label="Série ${i + 1}" aria-pressed="${i < feitas}">${i + 1}</button>`).join('')}</div>
      ${e.carga ? campoKg(e, r, 'k', s) : ''}
    </div></div>`;
}
/* ---------- Treino: separador ---------- */
const NOMES = { 1: 'Treino A', 3: 'Treino B' };
let tSel = 0; // treino que se está a ver; 0 = o do dia ou o próximo
// O treino de um dia é o do calendário, a não ser que tenha sido feito outro nesse dia (tp).
const tipoDia = k => reg('dias', k).tp || ({ 1: 1, 3: 3 })[ler(k).getDay()];
const exsDia = () => P.exercicios[tipoDia(chave(dia))];
const treinou = (k, t) => tipoDia(k) === t && P.exercicios[t].some(e => { const x = reg('dias', k).ex?.[e.id]; return x && (x.ok || x.s > 0); });
const proximoDia = t => { for (let i = 0; i < 8; i++) { const d = mais(dia, i); if (d.getDay() === t && d >= INICIO) return d; } return mais(INICIO, t - 1); };
const proximoTipo = () => proximoDia(1) <= proximoDia(3) ? 1 : 3;
function resumoTreino(exs) {
  if (!exs.length) return '<div class="card vazio"><h3>Sem exercícios</h3><p>Junta exercícios em Plano, Editar.</p></div>';
  const tot = exs.reduce((s, e) => s + seriesDe(e), 0), feitas = exs.reduce((s, e) => s + feitasDe(e), 0), fim = feitas >= tot, p = passos().find(x => !x.feito) || passos()[0];
  return `<div class="card treino"><div class="tr-fig">${FIGURAS(p.e.id, true)}</div><div class="tr-t"><h3>${fim ? 'Treino completo' : feitas ? 'A seguir: ' + esc(p.e.nome) : `${exs.length} exercícios, ${tot} séries`}</h3><p>${fim ? 'Bom trabalho. As cargas ficaram guardadas.' : feitas ? `${feitas} de ${tot} séries feitas` : leve(dia) ? 'Semana leve: metade das séries.' : 'Cerca de 45 minutos, com o descanso contado.'}</p><button class="bt" id="guiar">${fim ? 'Ver resumo' : feitas ? 'Continuar treino' : 'Começar treino'}</button></div></div>`;
}
const grupos = exs => { const l = []; for (let i = 0; i < exs.length; i++) { const g = [exs[i]]; while (exs[i].par && exs[i + 1]) g.push(exs[++i]); l.push(g); } return l; };
function ecraTreino() {
  const k = chave(dia), meu = tipoDia(k), t = tSel || meu || proximoTipo(), exs = P.exercicios[t], ativo = t === meu, hj = k === hojeK();
  const cartoes = f => grupos(exs).map(g => `<div class="card">${g.length > 1 ? '<div class="par">Em par: uma série de cada, descanso no fim</div>' : ''}${g.map(f).join('')}</div>`).join('');
  let h = seg('tsel', String(t), [['1', 'Treino A'], ['3', 'Treino B']]);
  h += `<div class="cab t-cab"><h2>${DIAS[t][1].replace(/, 45 minutos$/, '')}</h2></div>`;
  if (ativo) h += resumoTreino(exs) + (exs.length ? `<div class="cab"><h2>Exercícios</h2></div><p class="nota">Marca aqui as séries ou usa o treino guiado. Toca na figura para veres como se faz.</p>${cartoes(cartaoEx)}` : '');
  else {
    const outro = meu && treinou(k, meu), d = proximoDia(t);
    h += `<div class="card pad"><div class="num"><div><b>${exs.length}</b><span>exercícios</span></div><div><b>${exs.reduce((s, e) => s + seriesDe(e), 0)}</b><span>séries</span></div><div><b>45 min</b><span>duração</span></div></div><p class="conselho">${outro ? `${hj ? 'Hoje' : 'Neste dia'} já fizeste o ${NOMES[meu]}.` : `Previsto para ${dataPt(d, { weekday: 'long', day: 'numeric', month: 'long' })}.`}</p>${exs.length && !outro ? `<div class="bts"><button class="bt p" id="fazer" data-tipo="${t}">${hj ? 'Fazer hoje' : 'Fazer neste dia'}</button></div>` : ''}</div>
      <div class="cab"><h2>Exercícios</h2></div>${cartoes(e => { const u = e.carga && ultima(e.id, chave(mais(dia, 1))); return `<button class="linha prox" id="v-${e.id}" data-ver="${e.id}"><span class="ex-f">${FIGURAS(e.id)}</span><span class="t"><b>${esc(e.nome)}</b><small>${seriesDe(e)} × ${esc(e.reps)}, descanso ${e.descanso} s</small>${TECNICA[e.id] ? `<small>${TECNICA[e.id][0]}</small>` : ''}</span><span class="r">${u ? kgs(+u.kg) + ' kg' : ''}</span></button>`; })}`;
  }
  const w0 = semana(new Date());
  h += `<div class="cab"><h2>As 12 semanas</h2><span class="mut">${[...Array(SEMANAS)].reduce((s, _, w) => s + [1, 3].filter(x => feitoNaSemana(w + 1, x)).length, 0)} de ${SEMANAS * 2} treinos</span></div>
    <div class="card pad"><div class="sems">${[...Array(SEMANAS)].map((_, i) => { const w = i + 1, a = feitoNaSemana(w, 1), b = feitoNaSemana(w, 3); return `<div class="${w === w0 ? 'agora' : ''}" role="img" aria-label="Semana ${w}${leve(mais(INICIO, i * 7)) ? ', leve' : ''}: Treino A ${a ? 'feito' : 'por fazer'}, Treino B ${b ? 'feito' : 'por fazer'}"><b>${w}</b><span><i class="${a ? 'f' : ''}">A</i><i class="${b ? 'f' : ''}">B</i></span><small>${leve(mais(INICIO, i * 7)) ? 'leve' : ''}</small></div>`; }).join('')}</div></div>
    <div class="bts"><button class="bt" id="ed-treino">Editar exercícios</button></div>`;
  return h;
}
const feitoNaSemana = (w, t) => [0, 1, 2, 3, 4, 5, 6].some(i => treinou(chave(mais(INICIO, (w - 1) * 7 + i)), t));

/* ---------- Comida: contas do dia ---------- */
const SUGESTOES = [[105, '1 banana'], [180, '50 g de arroz ou massa, pesados em cru'], [270, '1 banana e 25 g de nozes'], [330, '1 fatia de pão com manteiga de amendoim e um copo de leite'], [560, 'um batido como o do plano']];
const comidas = k => reg('dias', k).fx || [];
const comeu = (k, id) => comidas(k).some(f => f.ref === id);
const MACROS = [['p', 'Proteína'], ['h', 'Hidratos'], ['l', 'Gordura']];
const FONTES = [[12, '100 g de queijo cottage'], [19, '3 ovos'], [25, '1 lata de atum'], [30, '130 g de frango ou peru']];
function contas(k) {
  const me = reg('dias', k).me || {}, fx = comidas(k), meta = P.metas.kcal, falta = [], comido = [...fx];
  for (const m of P.refeicoes) { if (fx.some(f => f.ref === m.id)) continue; (me[m.id] ? comido : falta).push(m); }
  const soma = (l, c) => l.reduce((s, x) => s + (+x[c] || 0), 0), r = { v: soma(comido, 'kcal'), meta, resto: soma(falta, 'kcal'), falta, prox: falta[0], restoP: soma(falta, 'p') };
  for (const [c] of MACROS) r[c] = Math.round(soma(comido, c));
  r.sem = comido.filter(x => x.p === null || x.p === undefined).length;
  return r;
}
function dicaProteina(c) {
  if (c.sem) return `${c.sem === 1 ? 'Uma comida está' : c.sem + ' comidas estão'} sem proteína escrita, por isso o valor real é maior.`;
  const dif = P.metas.p - c.p - c.restoP; if (dif <= 15) return '';
  const f = FONTES.reduce((a, b) => Math.abs(b[0] - dif) < Math.abs(a[0] - dif) ? b : a);
  return `Com o resto do plano vão faltar ${Math.round(dif)} g de proteína. Junta ${f[1]}, cerca de ${f[0]} g.`;
}
const horaPt = h => h ? h.replace(':', 'h').replace(/^0/, '').replace(/h00$/, 'h') : '';
function orientacao(k) {
  const c = contas(k), dif = c.meta - c.v - c.resto;
  if (c.v >= c.meta) return c.v - c.meta > 150 ? `Estás ${c.v - c.meta} kcal acima da meta de hoje.` : 'Meta do dia cumprida.';
  if (dif > 100) { const s = SUGESTOES.reduce((a, b) => Math.abs(b[0] - dif) < Math.abs(a[0] - dif) ? b : a); return `${c.resto ? `Mesmo com o resto do plano, vão faltar ${dif} kcal.` : `Já não há refeições no plano e faltam ${dif} kcal.`} Junta ${s[1]}, cerca de ${s[0]} kcal.`; }
  if (dif < -100) return `Se comeres tudo o que falta do plano, passas a meta em ${-dif} kcal. Podes reduzir um pouco a última refeição.`;
  return `A seguir: ${c.prox.nome}${c.prox.hora ? ', às ' + horaPt(c.prox.hora) : ''}, ${c.prox.kcal} kcal. Com o resto do plano chegas à meta.`;
}
function painel() {
  const k = chave(dia), c = contas(k), falta = c.meta - c.v, pc = Math.min(100, 100 * c.v / c.meta);
  return `<div class="anel"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="v" cx="60" cy="60" r="52" pathLength="100" stroke-dasharray="${pc} 200" ${c.v ? '' : 'stroke-opacity="0"'}/></svg><div><b id="kf">${Math.abs(falta)}</b><span>${falta > 0 ? 'kcal em falta' : 'kcal a mais'}</span></div></div>
    <div class="pn"><p class="pn-t"><b id="kc">${c.v}</b> de ${c.meta} kcal</p><p class="mut">${esc(orientacao(k))}</p></div>
    <div class="macs">${MACROS.map(([m, n]) => { const f = Math.round(P.metas[m]) - c[m]; return `<div><p><span>${n}</span><b id="mac-${m}">${c[m]}</b> de ${Math.round(P.metas[m])} g</p><div class="bar"><i style="transform:scaleX(${Math.min(1, c[m] / P.metas[m])})"></i></div><small>${f > 0 ? `faltam ${f} g` : 'meta cumprida'}</small></div>`; }).join('')}</div>${dicaProteina(c) ? `<p class="mut macs-d">${esc(dicaProteina(c))}</p>` : ''}`;
}

// O que está a ser escrito em «O que comi». ref null = a app sugere a refeição.
const vazio = ref => ({ nome: '', kcal: '', p: '', h: '', l: '', ref });
let N = vazio(null);
const gp = x => x.p === null || x.p === undefined ? '' : `, ${kgs(+x.p)} g de proteína`;
function secComi(k) {
  const c = contas(k), me = reg('dias', k).me || {}, falta = c.meta - c.v, ref = N.ref ?? refSugerida();
  const l = [...P.refeicoes.filter(m => me[m.id] && !comeu(k, m.id)).map(m => ({ h: m.hora, t: `<div class="linha"><span class="t"><b>${esc(m.nome)}</b><small>Como no plano${gp(m)}</small></span><span class="r">${m.kcal} kcal</span></div>` })),
    ...comidas(k).map(f => ({ h: f.hora, t: `<button class="linha" id="fx-${esc(f.id)}" data-fx="${esc(f.id)}" aria-label="Editar ${esc(f.nome)}, ${+f.kcal || 0} kcal"><span class="t"><b>${esc(f.nome)}</b><small>${esc(P.refeicoes.find(m => m.id === f.ref)?.nome || 'Extra')}${f.hora ? ', ' + esc(horaPt(f.hora)) : ''}${gp(f)}</small></span><span class="r">${+f.kcal || 0} kcal</span>${icone('dir')}</button>` }))].sort((a, b) => (a.h || '').localeCompare(b.h || ''));
  const antes = Object.keys(conhecidas());
  return `<div class="cab"><h2>O que comi</h2></div><div class="card">
    <form id="comi"><label class="n1"><span>O que comeste</span><input id="n-nome" maxlength="60" list="n-lista" placeholder="Ex.: arroz com frango" autocomplete="off" enterkeyhint="next" value="${esc(N.nome)}"></label><datalist id="n-lista">${antes.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
      <label class="meio"><span>Calorias</span><input id="n-kcal" inputmode="numeric" maxlength="4" placeholder="kcal" autocomplete="off" enterkeyhint="done" value="${esc(N.kcal)}"></label>
      <label class="meio"><span>Refeição</span><select id="n-ref">${[...P.refeicoes.map(m => [m.id, m.nome]), ['', 'Extra']].map(([v, n]) => `<option value="${esc(v)}" ${v === ref ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
      <div class="tres">${MACROS.map(([m, n]) => `<label><span>${n}</span><input id="n-${m}" data-mac="${m}" inputmode="decimal" maxlength="5" placeholder="g" autocomplete="off" enterkeyhint="done" value="${esc(N[m])}"></label>`).join('')}</div>
      <button class="bt p">${icone('mais')}Juntar</button></form>
    ${l.map(x => x.t).join('') || '<p class="linha mut">Ainda não registaste nada neste dia.</p>'}
    <div class="linha soma"><span class="t"><b>Total</b><small>${falta > 0 ? 'Faltam' : 'A mais'}</small></span><span class="r"><b>${c.v} kcal</b><small>${Math.abs(falta)} kcal</small></span></div>
    <div class="linha soma"><span class="t"><b>Proteína</b><small>${P.metas.p > c.p ? 'Faltam' : 'Meta cumprida'}</small></span><span class="r"><b>${c.p} g</b><small>${P.metas.p > c.p ? Math.round(P.metas.p - c.p) + ' g' : ''}</small></span></div></div>`;
}
// Comidas já escritas antes, com as últimas calorias, para não as repetires.
function conhecidas() { const r = {}; for (const k of Object.keys(D.dias).sort()) for (const f of D.dias[k].fx || []) if (f.nome && +f.kcal) r[f.nome] = f; return r; }
// Vazio quer dizer «não sei», que é diferente de 0 g.
const lerMacros = o => Object.fromEntries(MACROS.map(([m]) => [m, String(o[m] ?? '').trim() === '' ? null : Math.min(1000, num(o[m]))]));
function juntarComida() {
  const kc = Math.min(5000, Math.round(num(N.kcal))), nome = N.nome.trim(), k = chave(dia), ref = $('n-ref').value, d = new Date();
  if (!nome) { avisar('Escreve o que comeste.'); return $('n-nome').focus(); }
  if (!kc) { avisar('Escreve quantas calorias foram.'); return $('n-kcal').focus(); }
  guardar('dias', k, o => { o.fx = [...(o.fx || []), { id: 'f' + Date.now().toString(36), ref, nome, kcal: kc, ...lerMacros(N), itens: [], hora: pad(d.getHours()) + ':' + pad(d.getMinutes()) }]; if (ref) o.me = { ...o.me, [ref]: true }; });
  N = vazio(ref); document.activeElement?.blur(); desenhar();
  const c = contas(k); avisar(c.v < c.meta ? `${nome}: ${kc} kcal. Faltam ${c.meta - c.v} kcal${P.metas.p > c.p ? ` e ${Math.round(P.metas.p - c.p)} g de proteína` : ''}.` : `${nome}: ${kc} kcal. Meta do dia cumprida.`);
}

function ecraDia() {
  const k = chave(dia), r = reg('dias', k), exs = exsDia();
  let h = `<div class="card pad"><div id="painel">${painel()}</div>${FOTOS ? `<div class="bts dois"><label class="bt p">${icone('camera')}Fotografar comida<input type="file" id="foto" accept="image/*" capture="environment"></label></div>` : ''}</div>` + secComi(k);
  if (exs) h += `<div class="cab"><h2>${NOMES[tipoDia(k)]}</h2><button class="lig" data-aba="treino" id="ver-ex">Ver exercícios</button></div>${resumoTreino(exs)}`;
  else { const t = proximoTipo(), d = proximoDia(t); h += `<div class="cab"><h2>Próximo treino</h2></div><div class="card"><button class="linha prox" id="ver-prox" data-aba="treino"><span class="ex-f">${FIGURAS(P.exercicios[t][0]?.id)}</span><span class="t"><b>${NOMES[t]}</b><small>${dataPt(d, { weekday: 'long', day: 'numeric', month: 'long' })}, ${P.exercicios[t].length} exercícios</small></span>${icone('dir')}</button></div>`; }
  h += `<div class="cab"><h2>Refeições do plano</h2></div>
    <div class="card">${P.refeicoes.map(m => comeu(k, m.id) ? `<div class="linha"><span class="semfoto p">${icone('ok')}</span><span class="t"><b class="mut">${esc(m.nome)}</b><small>Em vez disto: ${esc(comidas(k).filter(f => f.ref === m.id).map(f => f.nome).join(', '))}</small></span><span class="r">${comidas(k).filter(f => f.ref === m.id).reduce((t, f) => t + (+f.kcal || 0), 0)} kcal</span></div>` : `<label class="linha"><input type="checkbox" id="m-${m.id}" data-me="${m.id}" ${r.me?.[m.id] ? 'checked' : ''}><span class="t"><b>${esc(m.nome)}</b><small>${esc(m.desc)}</small></span><span class="r">${horaPt(m.hora)}<br>${m.kcal} kcal${m.p === null || m.p === undefined ? '' : `<br>${kgs(+m.p)} g prot.`}</span></label>`).join('')}</div>
    <div class="card"><label class="linha"><input type="checkbox" id="cr" data-cr="1" ${r.cr ? 'checked' : ''}><span class="t"><b>Creatina</b><small>3 a 5 g, a qualquer hora</small></span></label></div>
    <p class="nota">Comeste exatamente o que está no plano? Marca o visto. Se foi outra coisa, ${FOTOS ? 'fotografa' : 'escreve-a em «O que comi»'}. As calorias são sempre aproximadas.</p>`;
  return h;
}
const acharEx = id => [...P.exercicios[1], ...P.exercicios[3]].find(e => e.id === id);

/* ---------- Comida: registar por foto ou texto ---------- */
// Leitura de calorias por foto: desligada. Para a ligar: true aqui, juntar https://api.anthropic.com ao connect-src
// do index.html, juntar 'fonte/ia.js' aos ficheiros do sw.js e subir lá a versão.
const FOTOS = false;
let C = null; // refeição que está a ser registada
const totais = its => its.reduce((s, i) => ({ kcal: s.kcal + i.kcal, p: s.p + i.p, h: s.h + i.h, l: s.l + i.l }), { kcal: 0, p: 0, h: 0, l: 0 });
const lerChave = () => { try { return localStorage.getItem(PRE + 'chave') || ''; } catch (e) { return ''; } };
const ERROS = {
  chave: 'A chave não foi aceite. Confirma-a em Plano, Dados.', saldo: 'A conta da API não tem saldo. Carrega-a em platform.claude.com.', limite: 'Chegaste ao limite de pedidos ou de gastos da tua conta. Tenta mais tarde.',
  rede: 'Sem ligação à internet. Tenta outra vez quando tiveres rede, ou escreve as calorias.', ocupado: 'O serviço está ocupado. Tenta outra vez daqui a pouco.', semcomida: 'Não encontrei comida. Tira outra foto, de cima e com luz, ou descreve o que comeste.', recusa: 'Não consegui avaliar esta foto. Tenta outra ou descreve o que comeste.', outro: 'Algo falhou ao calcular. Tenta outra vez.', pedido: 'O pedido não foi aceite. Tenta outra foto.'
};
function refSugerida() {
  const f = contas(chave(dia)).falta; if (!f.length) return '';
  if (chave(dia) !== hojeK()) return f[0].id;
  const d = new Date(), a = d.getHours() * 60 + d.getMinutes(), dist = m => m.hora ? Math.abs(+m.hora.slice(0, 2) * 60 + +m.hora.slice(3) - a) : 9999;
  const m = f.reduce((x, y) => dist(y) < dist(x) ? y : x); return dist(m) <= 120 ? m.id : '';
}
async function reduzir(ficheiro) {
  const b = await createImageBitmap(ficheiro, { imageOrientation: 'from-image' });
  const faz = (w, h, q, corta) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); if (corta) { const l = Math.min(b.width, b.height); x.drawImage(b, (b.width - l) / 2, (b.height - l) / 2, l, l, 0, 0, w, h); } else x.drawImage(b, 0, 0, w, h); return c.toDataURL('image/jpeg', q); };
  const e = Math.min(1, 1280 / Math.max(b.width, b.height));
  const r = { grande: faz(Math.round(b.width * e), Math.round(b.height * e), .82), mini: faz(112, 112, .6, true) }; b.close(); return r;
}
async function novaFoto(input) {
  const f = input.files[0]; input.value = ''; if (!f) return;
  try { const r = await reduzir(f), antes = C; C = { ...(antes || { k: chave(dia), ref: refSugerida(), texto: '' }), foto: r.grande, mini: r.mini, passo: 'antes', erro: '' }; folhaComida(); }
  catch (e) { avisar('Não consegui abrir essa imagem. Tenta uma em JPG ou PNG.'); }
}
function abrirComida(id) {
  const f = id && comidas(chave(dia)).find(x => x.id === id);
  C = f ? { k: chave(dia), id, ref: f.ref || '', nome: f.nome, itens: copia(f.itens || []), kcal: +f.kcal || 0, mini: f.foto, hora: f.hora, conf: f.conf, margem: f.margem, nota: f.nota, p: f.p, h: f.h, l: f.l, passo: 'depois' } : { k: chave(dia), ref: refSugerida(), texto: '', itens: [], kcal: 0, passo: FOTOS ? 'antes' : 'depois', erro: '' };
  folhaComida();
}
function folhaComida() {
  const f = $('folha'), tem = !!lerChave();
  const refs = `<label><span>Que refeição é?</span><select id="c-ref">${[...P.refeicoes.map(m => [m.id, m.nome]), ['', 'Extra, fora do plano']].map(([v, n]) => `<option value="${esc(v)}" ${v === C.ref ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`;
  const topo = t => `<div class="f-cab"><h2 id="f-tit" tabindex="-1" autofocus>${t}</h2><button type="button" data-c="fechar" aria-label="Fechar">${icone('x')}</button></div>`;
  const img = C.foto || C.mini ? `<div class="c-foto ${C.foto ? '' : 'mini'}"><img src="${C.foto || esc(C.mini)}" alt="Foto da refeição">${C.passo === 'espera' ? '<i></i>' : ''}</div>` : '';
  let h;
  if (C.passo === 'espera') h = topo('A calcular') + img + '<p class="c-esp" role="status">A ver o que está no prato e a estimar as quantidades. Costuma demorar uns segundos.</p><button type="button" class="bt" data-c="cancelar">Cancelar</button>';
  else if (C.passo === 'antes') h = topo(C.foto ? 'O que comeste?' : 'Escrever refeição') + img + (C.erro ? `<p class="c-erro" role="alert">${esc(C.erro)}</p>` : '') +
    `<label><span>${C.foto ? 'Pormenores que a foto não mostra (opcional)' : 'O que comeste'}</span><textarea id="c-texto" maxlength="400" placeholder="${C.foto ? 'Ex.: cozinhado com 1 colher de azeite' : 'Ex.: 2 ovos mexidos, 1 pão com queijo e um copo de leite'}">${esc(C.texto)}</textarea></label>${refs}` +
    (tem ? `<button type="button" class="bt p" data-c="calcular">Calcular calorias</button>` : `<div class="c-info"><b>Falta ligar a leitura automática</b><p>Precisa de uma chave tua, que se põe uma só vez. Até lá podes escrever as calorias.</p><button type="button" class="bt p" data-c="chave">Pôr a chave</button></div>`) +
    `<div class="bts"><label class="bt">${icone('camera')}${C.foto ? 'Trocar foto' : 'Juntar foto'}<input type="file" id="c-foto" accept="image/*"></label><button type="button" class="bt" data-c="mao">Sei as calorias</button></div>`;
  else {
    const t = C.itens.length ? totais(C.itens) : { kcal: C.kcal };
    h = topo(C.id ? 'Refeição registada' : C.itens.length ? 'Confirma as quantidades' : 'Registar comida') + img +
      `<label><span>Nome</span><input id="c-nome" maxlength="60" value="${esc(C.nome || '')}" placeholder="Ex.: Almoço no restaurante" autocomplete="off"></label>` +
      (C.itens.length ? `<div class="c-tot"><div class="num"><div><b id="c-kcal">${t.kcal}</b><span>kcal${C.margem ? `, margem de ${C.margem}` : ''}</span></div><div><b id="c-p">${t.p} g</b><span>proteína</span></div><div><b id="c-h">${t.h} g</b><span>hidratos</span></div><div><b id="c-l">${t.l} g</b><span>gordura</span></div></div></div>
        ${C.conf === 'baixa' ? '<p class="c-info">Estimativa pouco certa. Confirma as gramas antes de guardar.</p>' : ''}
        <div class="c-its">${C.itens.map((i, n) => `<div class="c-it"><span class="t"><b>${esc(i.nome)}</b><small id="c-k${n}">${i.kcal} kcal</small></span><input data-g="${n}" inputmode="numeric" maxlength="4" value="${i.g}" aria-label="${esc(i.nome)}: gramas"><span>g</span><button type="button" data-c="tira" data-n="${n}" aria-label="Tirar ${esc(i.nome)}">${icone('x')}</button></div>`).join('')}</div>${C.nota ? `<p class="mut">${esc(C.nota)}</p>` : ''}`
        : `<label><span>Calorias</span><input id="c-mao" inputmode="numeric" maxlength="4" value="${C.kcal || ''}" autocomplete="off"></label><div class="tres">${MACROS.map(([m, n]) => `<label><span>${n}</span><input id="m-mac-${m}" data-cm="${m}" inputmode="decimal" maxlength="5" placeholder="g" value="${C[m] === null || C[m] === undefined ? '' : kgs(+C[m])}" autocomplete="off"></label>`).join('')}</div>`) + refs +
      `<button type="button" class="bt p" data-c="guardar">Guardar refeição</button>${C.id ? '<button type="button" class="bt e" data-c="apagar">Apagar</button>' : ''}`;
  }
  f.innerHTML = `<form>${h}</form>`;
  f.querySelector('form').onsubmit = ev => { ev.preventDefault(); f.querySelector('[data-c=calcular],[data-c=guardar]')?.click(); };
  f.oninput = ev => {
    const e = ev.target;
    if (e.id === 'c-texto') C.texto = e.value; else if (e.id === 'c-ref') C.ref = e.value; else if (e.id === 'c-nome') C.nome = e.value;
    else if (e.id === 'c-mao') C.kcal = Math.min(5000, Math.round(num(e.value)));
    else if (e.dataset.cm) C[e.dataset.cm] = e.value;
    else if (e.dataset.g) {
      const i = C.itens[e.dataset.g]; i.b ||= { g: i.g || 1, kcal: i.kcal, p: i.p, h: i.h, l: i.l };
      i.g = Math.min(5000, Math.round(num(e.value))); for (const c of ['kcal', 'p', 'h', 'l']) i[c] = Math.round(i.b[c] * i.g / i.b.g);
      $('c-k' + e.dataset.g).textContent = i.kcal + ' kcal'; const t = totais(C.itens); $('c-kcal').textContent = t.kcal; for (const c of ['p', 'h', 'l']) $('c-' + c).textContent = t[c] + ' g';
    }
  };
  f.onchange = ev => { if (ev.target.id === 'c-foto') novaFoto(ev.target); };
  f.onclick = ev => { if (ev.target === f && C.passo !== 'espera') return f.close(); const b = ev.target.closest('[data-c]'); if (b) acaoComida(b.dataset.c, b); };
  f.onclose = () => { C?.corta?.abort(); C = null; f.onclose = f.onclick = f.oninput = f.onchange = null; };
  if (!f.open) f.showModal(); else f.scrollTop = 0;
}
function acaoComida(a, b) {
  const f = $('folha');
  if (a === 'fechar') f.close();
  else if (a === 'cancelar') { C.corta?.abort(); C.passo = 'antes'; folhaComida(); }
  else if (a === 'chave') { f.close(); aba = 'plano'; sub = 'dados'; desenhar(); $('chave')?.focus(); $('chave')?.scrollIntoView({ block: 'center' }); }
  else if (a === 'mao') { Object.assign(C, { passo: 'depois', itens: [], kcal: 0, nome: C.nome || (C.texto || '').slice(0, 60) }); folhaComida(); }
  else if (a === 'calcular') calcular();
  else if (a === 'tira') { C.itens.splice(+b.dataset.n, 1); if (!C.itens.length) C.kcal = 0; folhaComida(); }
  else if (a === 'guardar') guardarComida();
  else if (a === 'apagar') {
    const k = C.k, antes = copia(reg('dias', k)), ref = C.ref;
    guardar('dias', k, o => { o.fx = (o.fx || []).filter(x => x.id !== C.id); if (ref && !o.fx.some(x => x.ref === ref)) o.me = { ...o.me, [ref]: false }; });
    f.close(); desenhar(); avisar('Refeição apagada', 'Anular', () => { D.dias[k] = antes; gravar('dias/' + k, antes); desenhar(); }, 7000);
  }
}
let iaPronta;
const carregarIA = () => iaPronta ||= new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'fonte/ia.js'; s.onload = () => ok(IA); s.onerror = () => { iaPronta = null; const e = new Error('ia.js'); e.tipo = 'rede'; ko(e); }; document.head.append(s); });
async function calcular() {
  if (!C.foto && !C.texto.trim()) { C.erro = 'Escreve o que comeste ou junta uma foto.'; return folhaComida(); }
  const eu = C, m = P.refeicoes.find(x => x.id === C.ref); eu.passo = 'espera'; eu.erro = ''; eu.corta = new AbortController(); folhaComida();
  const corta = eu.corta;
  try {
    const r = await (await carregarIA()).analisar({ chave: lerChave(), foto: eu.foto?.split(',')[1], texto: eu.texto.trim(), plano: m?.desc, sinal: corta.signal });
    if (C !== eu || corta.signal.aborted) return;
    Object.assign(eu, r, { passo: 'depois' });
  } catch (e) { if (C !== eu || corta.signal.aborted) return; eu.passo = 'antes'; eu.erro = ERROS[e.tipo] || ERROS.outro; }
  folhaComida();
}
function guardarComida() {
  const kc = C.itens.length ? totais(C.itens).kcal : C.kcal, k = C.k;
  if (!kc) { avisoFolha('Escreve as calorias antes de guardar.'); return; }
  const d = new Date(), id = C.id || 'f' + Date.now().toString(36);
  const r = { id, ref: C.ref, nome: (C.nome || '').trim() || 'Refeição', kcal: kc, ...(C.itens.length ? (({ p, h, l }) => ({ p, h, l }))(totais(C.itens)) : lerMacros(C)), itens: C.itens.map(({ b, ...i }) => i), hora: C.hora || pad(d.getHours()) + ':' + pad(d.getMinutes()), conf: C.conf, margem: C.margem, nota: C.nota, foto: C.mini };
  const velha = comidas(k).find(x => x.id === id)?.ref;
  guardar('dias', k, o => {
    o.fx = C.id ? (o.fx || []).map(x => x.id === id ? r : x) : [...(o.fx || []), r];
    if (velha && velha !== r.ref && !o.fx.some(x => x.ref === velha)) o.me = { ...o.me, [velha]: false };
    if (r.ref) o.me = { ...o.me, [r.ref]: true };
  });
  $('folha').close(); desenhar(); scrollTo({ top: 0 });
  const f = contas(k); avisar(f.v < f.meta ? `${kc} kcal registadas. Faltam ${f.meta - f.v}.` : `${kc} kcal registadas. Meta cumprida.`);
}
function avisoFolha(t) { let e = document.querySelector('#folha .c-erro'); if (!e) { e = document.createElement('p'); e.className = 'c-erro'; e.setAttribute('role', 'alert'); document.querySelector('#folha .f-cab').after(e); } e.textContent = t; $('folha').scrollTop = 0; }
// As fotos pequenas saem ao fim de 45 dias, para não encher o espaço do navegador. As calorias ficam.
function limparFotos() { const lim = chave(mais(new Date(), -45)); for (const k in D.dias) if (k < lim && D.dias[k].fx?.some(f => f.foto)) guardar('dias', k, o => { o.fx.forEach(f => { delete f.foto; }); }); }

/* ---------- Treino guiado ---------- */
function feitasDe(e) { const r = reg('dias', chave(dia)).ex?.[e.id] || {}, n = seriesDe(e); return Math.min(n, r.s === undefined ? (r.ok ? n : 0) : r.s); }
function passos() {
  const exs = exsDia() || [], l = [];
  for (let i = 0; i < exs.length; i++) {
    const g = [exs[i]]; while (exs[i].par && exs[i + 1]) g.push(exs[++i]);
    const max = Math.max(...g.map(seriesDe));
    for (let s = 1; s <= max; s++) { const r = g.filter(e => s <= seriesDe(e)); r.forEach((e, j) => l.push({ e, s, feito: feitasDe(e) >= s, desc: j === r.length - 1 ? e.descanso : 0 })); }
  }
  return l;
}
let G = null, gInt;
function abrirTreino() {
  const p = passos(), tr = reg('dias', chave(dia)).tr || {}, novo = !p.some(x => x.feito);
  G = { k: chave(dia), saltar: new Set(), vista: novo && !tr.ini ? 'aquecer' : 'serie' };
  $('aviso').textContent = ''; desenharTreino(); $('treino').showModal(); clearInterval(gInt); gInt = setInterval(relogio, 1000); manterEcra();
}
const duracao = tr => tr?.ini ? Math.max(0, Math.floor(((tr.fim || Date.now()) - tr.ini) / 1000)) : 0;
const tempoLongo = s => s >= 3600 ? Math.floor(s / 3600) + ':' + pad(Math.floor(s % 3600 / 60)) + ':' + pad(s % 60) : mmss(s);
function relogio() { const e = $('g-tempo'); if (e && G) { const d = duracao(reg('dias', G.k).tr); e.textContent = d ? tempoLongo(d) : ''; } }
function desenharTreino() {
  if (!G) return;
  const l = passos(), i = l.findIndex(x => !x.feito && !G.saltar.has(x.e.id)), p = l[i], feitas = l.filter(x => x.feito).length, tr = reg('dias', G.k).tr || {};
  if (!p && G.vista !== 'aquecer') { G.vista = 'fim'; if (tr.ini && !tr.fim) guardar('dias', G.k, o => { o.tr = { ...o.tr, fim: Date.now() }; }); }
  else if (p && G.vista === 'fim') G.vista = 'serie';
  const desc = T && T.tipo !== 'trabalho' && G.vista === 'serie';
  const anel = `<div class="g-anel"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54"/><circle class="v t-arco" cx="60" cy="60" r="54" pathLength="100" stroke-dasharray="100"/></svg><b class="t-num" role="timer"></b></div>`;
  let c = '', b = '';
  if (G.vista === 'aquecer') {
    c = `<h2>Aquece 5 minutos</h2><p class="g-meta">Bicicleta ou corrida leve, e depois uma série leve do primeiro exercício.</p>${T ? anel : `<div class="g-fig">${FIGURAS('saltos', true)}</div>`}`;
    b = `${T ? '' : '<button class="bt" data-g="aquecer">Contar 5 minutos</button>'}<button class="bt p" data-g="iniciar">Começar os exercícios</button>`;
  } else if (G.vista === 'fim') {
    const exs = exsDia() || [];
    c = `<h2>Treino terminado</h2><div class="num g-num"><div><b>${duracao(reg('dias', G.k).tr) ? tempoLongo(duracao(reg('dias', G.k).tr)) : '–'}</b><span>duração</span></div><div><b>${feitas} de ${l.length}</b><span>séries</span></div></div><div class="g-lista">${exs.map(e => { const r = reg('dias', G.k).ex?.[e.id] || {}, u = e.carga && ultima(e.id, G.k), d = u && +r.kg ? +r.kg - +u.kg : 0; return `<div class="linha"><span class="t"><b>${esc(e.nome)}</b><small>${r.ok ? 'Séries completas' : feitasDe(e) ? `${feitasDe(e)} de ${seriesDe(e)} séries${r.f ? ', com repetições em falta' : ''}` : 'Não feito'}${d > 0 ? `, mais ${kgs(d)} kg do que na última vez` : ''}</small></span><span class="r">${+r.kg ? kgs(+r.kg) + ' kg' : ''}</span></div>`; }).join('')}</div>`;
    b = '<button class="bt p" data-g="fechar">Fechar</button>';
  } else if (desc) {
    const r = reg('dias', G.k).ex?.[p.e.id] || {}, s = sugestao(p.e), kg = +r.kg || s?.hoje;
    c = `<h2>Descansa</h2>${anel}<p class="g-meta">A seguir</p><h3>${esc(p.e.nome)}</h3><p class="g-meta">Série ${p.s} de ${seriesDe(p.e)}, ${esc(p.e.reps)}${/\d\s*s\b/.test(p.e.reps) ? '' : ' repetições'}${p.e.carga && kg ? `, ${kgs(kg)} kg` : ''}</p>`;
    b = '<button class="bt" data-g="mais">+15 s</button><button class="bt p" data-g="passar">Passar à série</button>';
  } else {
    const e = p.e, r = reg('dias', G.k).ex?.[e.id] || {}, s = sugestao(e), t = TECNICA[e.id], seg = /(\d+)\s*s\b/.exec(e.reps), trab = T?.tipo === 'trabalho';
    c = `${trab ? anel : FIGURAS(e.id, true) ? `<div class="g-fig">${FIGURAS(e.id, true)}</div>` : ''}<h2>${esc(e.nome)}</h2><p class="g-meta">${t ? t[0] : esc(e.nota)}</p>
      <div class="num g-num"><div><b>${p.s} de ${seriesDe(e)}</b><span>série</span></div><div><b>${esc(e.reps.split(' por ')[0])}</b><span>${/ por /.test(e.reps) ? 'por ' + esc(e.reps.split(' por ')[1]) : seg ? 'duração' : 'repetições'}</span></div><div><b>${p.desc ? mmss(p.desc) : 'Sem'}</b><span>${p.desc ? 'descanso' : 'descanso, segue o par'}</span></div></div>
      ${e.carga ? `<div class="g-kg"><span>Carga<small>${s ? `última: ${kgs(s.ult)} kg` : 'primeira vez'}</small></span>${campoKg(e, r, 'g', s)}</div>` : ''}
      ${t ? `<ol class="g-tec">${t[1].map(x => `<li>${x}</li>`).join('')}</ol>` : ''}
      <div class="g-extra"><button data-g="falhei">Não fiz as repetições todas</button><button data-g="saltar">Saltar exercício</button></div>`;
    b = `${seg && !trab ? `<button class="bt" data-g="segurar" data-s="${seg[1]}">Contar ${seg[1]} s</button>` : ''}<button class="bt p" data-g="feita">Série feita</button>`;
  }
  $('treino').innerHTML = `<div class="g-topo"><button data-g="fechar" aria-label="Sair do treino">${icone('x')}</button><div class="g-prog" role="img" aria-label="${feitas} de ${l.length} séries feitas">${l.map((x, n) => `<i class="${x.feito ? 'f' : n === i ? 'a' : ''}"></i>`).join('')}</div><span id="g-tempo"></span></div><div class="g-corpo">${c}</div><div class="g-pe">${b}</div>`;
  G.p = p; relogio(); if (T) tique();
}
function acaoTreino(a, b) {
  const p = G.p;
  if (a === 'fechar') return $('treino').close();
  if (a === 'aquecer') comecar(300, 'aquecimento', 'aquecer');
  else if (a === 'iniciar') { parar(); guardar('dias', G.k, o => { o.tr = { ini: Date.now() }; }); G.vista = 'serie'; }
  else if (a === 'mais') { somar15(); return; }
  else if (a === 'passar') parar();
  else if (a === 'segurar') comecar(+b.dataset.s, p.e.nome, 'trabalho');
  else if (a === 'saltar') { parar(); G.saltar.add(p.e.id); }
  else if (a === 'feita' || a === 'falhei') {
    parar(); const tot = seriesDe(p.e), r = reg('dias', G.k).ex?.[p.e.id] || {}, f = !!r.f || a === 'falhei', s = sugestao(p.e);
    guardarEx(p.e.id, { s: p.s, f, ok: p.s >= tot && !f, ...(p.e.carga && !+r.kg && s ? { kg: s.hoje } : {}) });
    if (!reg('dias', G.k).tr?.ini) guardar('dias', G.k, o => { o.tr = { ini: Date.now() }; });
    if (p.desc && passos().some(x => !x.feito && !G.saltar.has(x.e.id))) comecar(p.desc, p.e.nome);
  }
  desenharTreino(); $('treino').scrollTop = 0;
}

/* ---------- Cronómetro ---------- */
let T = null, tInt, som, ecraLigado;
function comecar(seg, nome, tipo = 'descanso') {
  try { som = som || new (window.AudioContext || window.webkitAudioContext)(); som.resume(); } catch (e) { /* sem som */ }
  T = { fim: Date.now() + seg * 1000, total: seg, nome, tipo }; guardarT(); correr();
}
function guardarT() { try { T ? localStorage.setItem(PRE + 'cronometro', JSON.stringify(T)) : localStorage.removeItem(PRE + 'cronometro'); } catch (e) { /* sem espaço */ } }
function correr() { clearInterval(tInt); tInt = setInterval(tique, 200); $('timer').hidden = false; $('timer').classList.remove('fim'); $('t-nome').textContent = T.tipo === 'descanso' || !T.tipo ? 'Descanso: ' + T.nome : T.tipo === 'aquecer' ? 'Aquecimento' : T.nome; manterEcra(); tique(); }
function tique() {
  if (!T) return;
  const falta = (T.fim - Date.now()) / 1000;
  if (falta <= 0) return acabou(falta);
  document.querySelectorAll('.t-num').forEach(e => { e.textContent = mmss(Math.ceil(falta)); });
  document.querySelectorAll('.t-arco').forEach(e => { e.style.strokeDashoffset = 100 - 100 * falta / T.total; });
}
function acabou(falta) {
  const tp = T.tipo; clearInterval(tInt); T = null; guardarT(); largarEcra();
  $('timer').classList.add('fim'); $('t-num').textContent = tp === 'aquecer' ? 'Já aqueceste' : tp === 'trabalho' ? 'Tempo!' : 'Próxima série'; $('t-nome').textContent = tp === 'aquecer' ? 'Começa os exercícios' : tp === 'trabalho' ? 'Marca a série' : 'O descanso acabou'; $('t-arco').style.strokeDashoffset = 0;
  if (falta > -5) { apitar(); navigator.vibrate?.([200, 100, 200]); }
  tInt = setTimeout(() => { $('timer').hidden = true; }, G ? 0 : 8000);
  desenharTreino();
}
function parar() { clearInterval(tInt); T = null; guardarT(); largarEcra(); $('timer').hidden = true; }
function somar15() { if (!T) return; T.fim += 15000; T.total = Math.max(T.total, (T.fim - Date.now()) / 1000); guardarT(); tique(); }
function apitar() {
  if (!som) return;
  try {
    [0, .22, .44].forEach((t, i) => {
      const o = som.createOscillator(), g = som.createGain(), a = som.currentTime + t;
      o.frequency.value = i === 2 ? 1175 : 880;
      g.gain.setValueAtTime(.0001, a); g.gain.exponentialRampToValueAtTime(.4, a + .02); g.gain.exponentialRampToValueAtTime(.0001, a + .18);
      o.connect(g).connect(som.destination); o.start(a); o.stop(a + .2);
    });
  } catch (e) { /* sem som */ }
}
async function manterEcra() {
  if (ecraLigado || !navigator.wakeLock) return;
  try { const l = await navigator.wakeLock.request('screen'); if (!T && !G) return l.release(); ecraLigado = l; l.addEventListener('release', () => { if (ecraLigado === l) ecraLigado = null; }); } catch (e) { /* bateria fraca */ }
}
function largarEcra() { if (G) return; ecraLigado?.release(); ecraLigado = null; }

/* ---------- Progresso ---------- */
function medias() {
  const a = {};
  for (const k in D.dias) { const p = +D.dias[k].kg; if (p > 0) (a[chave(segunda(ler(k)))] ||= []).push(p); }
  return Object.keys(a).sort().map(k => ({ k, n: a[k].length, v: a[k].reduce((s, x) => s + x, 0) / a[k].length }));
}
function conselho() {
  const A = medias().filter(a => a.n >= 2), alvo = P.metas.pesoObjetivo;
  if (!A.length) return 'Pesa-te pelo menos 2 vezes numa semana para veres a primeira média.';
  const z = A[A.length - 1], p = [...A].reverse().find(a => ler(z.k) - ler(a.k) > 13 * 864e5);
  if (z.v >= alvo) return `Chegaste aos ${kgs(alvo)} kg. Para manter, aponta para cerca de 2800 kcal por dia.`;
  if (semana(ler(z.k)) < 3 || !p) return 'Ainda é cedo para mexer nas calorias. A partir da 3.ª semana digo-te se precisas de ajustar.';
  const r = (z.v - p.v) / ((ler(z.k) - ler(p.k)) / 6048e5);
  return `Ritmo: ${r >= 0 ? '+' : '−'}${fmt(Math.abs(r), 2)} kg por semana. ` + (r <= .05 ? 'Não estás a subir: junta 200 kcal por dia, por exemplo 50 g de arroz ou massa.' : r > .4 ? 'Estás a subir depressa: corta 150 a 200 kcal por dia.' : 'Estás no caminho certo, mantém o plano.');
}
const seg = (attr, sel, l) => `<div class="seg">${l.map(([v, n]) => `<button id="${attr}-${v}" data-${attr}="${v}" aria-pressed="${v === sel}">${n}</button>`).join('')}</div>`;
function resumoPeso() {
  const A = medias(), z = A[A.length - 1], falta = z && P.metas.pesoObjetivo - z.v;
  return `<div class="num"><div><b>${z ? fmt(z.v) + ' kg' : '–'}</b><span>${z ? `média da semana de ${curta(ler(z.k))}, ${z.n} ${z.n === 1 ? 'pesagem' : 'pesagens'}` : 'ainda sem pesagens'}</span></div>
    <div><b>${kgs(P.metas.pesoObjetivo)} kg</b><span>${z ? (falta > .05 ? `objetivo, faltam ${fmt(falta)} kg` : 'objetivo cumprido') : 'objetivo em 12 semanas'}</span></div></div><p class="conselho">${conselho()}</p>`;
}
const listaPeso = () => medias().reverse().map(a => `<div class="linha"><span class="t">Semana de ${dataPt(ler(a.k))}<small>${a.n} ${a.n === 1 ? 'pesagem' : 'pesagens'}</small></span><b>${fmt(a.v)} kg</b></div>`).join('');
function cargas() {
  const nomes = {}, r = [];
  for (const e of [...P.exercicios[1], ...P.exercicios[3]]) if (e.carga) nomes[e.id] = e.nome;
  const pts = {};
  for (const k of Object.keys(D.dias).sort()) for (const id in D.dias[k].ex || {}) { const e = D.dias[k].ex[id]; if (+e?.kg > 0) (pts[id] ||= []).push({ k, kg: +e.kg, ok: !!e.ok }); }
  for (const id in pts) nomes[id] ||= acharEx(id)?.nome || P.antigos[id] || id;
  for (const id in nomes) r.push({ id, nome: nomes[id], pts: pts[id] || [] });
  return r;
}
function ecraProgresso() {
  let h = seg('prog', prog, [['peso', 'Peso'], ['cargas', 'Cargas']]);
  if (prog === 'peso') {
    const l = listaPeso();
    return h + `<div class="card pad campo-kg"><label for="pk"><b>Peso de ${chave(dia) === hojeK() ? 'hoje' : dataPt(dia)}</b><small>De manhã, em jejum, 3 vezes por semana</small></label><input id="pk" data-pk="1" inputmode="decimal" autocomplete="off" maxlength="6" placeholder="kg" value="${+reg('dias', chave(dia)).kg ? kgs(+reg('dias', chave(dia)).kg) : ''}"></div>
      <div class="card pad" id="resumo">${resumoPeso()}</div>
      <div class="card pad"><div class="graf" id="g-peso"></div><p class="leg">Pontos: a tua média de cada semana. Tracejado: o caminho até ao objetivo.</p></div>
      <div class="cab"><h2>Médias semanais</h2></div><div class="card" id="lista-peso">${l || '<div class="linha mut">As médias aparecem aqui.</div>'}</div>`;
  }
  const C = cargas();
  if (!C.length) return h + '<div class="card vazio"><h3>Sem exercícios com carga</h3><p>Ativa «Registar carga» num exercício, em Plano, Editar.</p></div>';
  if (!C.some(c => c.id === exSel)) exSel = (C.find(c => c.pts.length) || C[0]).id;
  const c = C.find(x => x.id === exSel), p = c.pts;
  h += `<div class="chips">${C.map(x => `<button id="c-${esc(x.id)}" data-carga="${esc(x.id)}" aria-pressed="${x.id === exSel}">${esc(x.nome)}</button>`).join('')}</div>`;
  if (!p.length) return h + `<div class="card vazio"><h3>${esc(c.nome)}</h3><p>Ainda não há cargas. Regista os quilos no dia de treino e a evolução aparece aqui.</p></div>`;
  const u = p[p.length - 1], dif = u.kg - p[0].kg, max = Math.max(...p.map(x => x.kg));
  return h + `<div class="card pad"><div class="num"><div><b>${kgs(u.kg)} kg</b><span>última carga</span></div><div><b>${kgs(max)} kg</b><span>máximo</span></div><div><b>${dif > 0 ? '+' : dif < 0 ? '−' : ''}${kgs(Math.abs(dif))} kg</b><span>desde o início</span></div></div></div>
    <div class="card pad"><div class="graf" id="g-carga"></div><p class="leg">Ponto cheio: séries completas. Ponto vazio: ficou alguma por fazer.</p></div>
    <div class="cab"><h2>Sessões</h2><span class="mut">${p.length}</span></div>
    <div class="card">${[...p].reverse().map(x => `<div class="linha"><span class="t">${dataPt(ler(x.k), { weekday: 'long', day: 'numeric', month: 'long' })}<small>${x.ok ? 'Séries completas' : 'Séries por completar'}</small></span><b>${kgs(x.kg)} kg</b></div>`).join('')}</div>`;
}
function graficos() {
  if ($('g-peso')) {
    const A = medias().map(a => ({ x: semana(ler(a.k)), y: a.v, t: `Semana de ${curta(ler(a.k))}: ${fmt(a.v)} kg`, ok: true })).filter(a => a.x >= 0 && a.x <= SEMANAS + 1);
    grafico($('g-peso'), { pts: A, ref: [[0, P.metas.pesoInicial], [SEMANAS, P.metas.pesoObjetivo]], x0: 0, x1: SEMANAS + 1, xt: [1, 4, 8, 12].map(x => [x, 'sem. ' + x]), folga: .5, nome: 'Média semanal do peso e caminho até ao objetivo' });
  }
  if ($('g-carga')) {
    const c = cargas().find(x => x.id === exSel), A = c.pts.map(p => ({ x: +ler(p.k), y: p.kg, t: `${curta(ler(p.k))}: ${kgs(p.kg)} kg`, ok: p.ok }));
    const a = A[0].x, b = A[A.length - 1].x, um = a === b;
    grafico($('g-carga'), { pts: A, x0: um ? a - 1 : a, x1: um ? a + 1 : b, xt: um ? [[a, curta(new Date(a))]] : [[a, curta(new Date(a))], [b, curta(new Date(b))]], folga: 2.5, nome: 'Evolução da carga: ' + c.nome });
  }
}
function grafico(el, o) {
  const W = el.clientWidth, H = 230, E = 46, R = 22, TP = 34, B = 30;
  if (!W) return;
  const vs = o.pts.map(p => p.y).concat((o.ref || []).map(r => r[1]));
  const min = Math.max(0, Math.min(...vs) - o.folga), max = Math.max(...vs) + o.folga;
  const passo = [.5, 1, 2, 2.5, 5, 10, 20, 25, 50, 100].find(s => (max - min) / s <= 5) || 200;
  const lo = Math.floor(min / passo) * passo, hi = Math.ceil(max / passo) * passo;
  const X = x => E + (W - E - R) * (x - o.x0) / (o.x1 - o.x0), Y = y => TP + (H - TP - B) * (hi - y) / (hi - lo);
  let g = '';
  for (let v = lo; v <= hi + 1e-6; v += passo) g += `<path d="M${E} ${Y(v)}H${W - R + 10}" stroke="var(--line)"/><text x="${E - 10}" y="${Y(v) + 4}" text-anchor="end">${kgs(v)}</text>`;
  g += `<text x="${E - 10}" y="14" text-anchor="end">kg</text>`;
  o.xt.forEach(([x, t], i) => { const fim = o.xt.length === 2 && i === 1; g += `<text x="${X(x) + (fim ? 12 : 0)}" y="${H - 6}" text-anchor="${fim ? 'end' : o.xt.length === 2 ? 'start' : 'middle'}">${t}</text>`; });
  if (o.ref) g += `<path d="M${o.ref.map(r => X(r[0]) + ' ' + Y(r[1])).join('L')}" stroke="var(--mut)" stroke-width="2" stroke-dasharray="5 6" fill="none"/>`;
  g += '<path class="mira" stroke="var(--ctl)" d=""/>';
  if (o.pts.length > 1) g += `<path d="M${o.pts.map(p => X(p.x) + ' ' + Y(p.y)).join('L')}" fill="none" stroke="var(--hot)" stroke-width="2.5" stroke-linejoin="round"/>`;
  g += o.pts.map(p => p.ok ? `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="5.5" fill="var(--hot)" stroke="var(--sup)" stroke-width="2"/>` : `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="4.5" fill="var(--sup)" stroke="var(--hot)" stroke-width="2.5"/>`).join('');
  el.innerHTML = `<svg role="img" aria-label="${esc(o.nome)}">${g}</svg><div class="dica" hidden></div>`;
  if (!o.pts.length) return;
  const dica = el.querySelector('.dica'), mira = el.querySelector('.mira');
  el.onpointermove = el.onpointerdown = ev => {
    const x = ev.clientX - el.getBoundingClientRect().left;
    const p = o.pts.reduce((a, b) => Math.abs(X(b.x) - x) < Math.abs(X(a.x) - x) ? b : a);
    dica.hidden = false; dica.textContent = p.t;
    dica.style.left = Math.max(0, Math.min(W - dica.offsetWidth, X(p.x) - dica.offsetWidth / 2)) + 'px';
    mira.setAttribute('d', `M${X(p.x)} ${TP}V${H - B}`);
  };
  el.onpointerleave = ev => { if (ev.pointerType === 'mouse') { dica.hidden = true; mira.setAttribute('d', ''); } };
}

/* ---------- Compras ---------- */
function ecraCompras() {
  const s = segunda(dia), r = reg('compras', chave(s)), n = P.compras.filter(c => r[c.id]).length;
  return `<div class="cab"><h2>Compras da semana</h2><span class="mut">${n} de ${P.compras.length}</span></div><p class="nota">Semana de ${dataPt(s)}. Para 7 dias, só a tua parte.</p>
    <div class="card">${P.compras.map(c => `<label class="linha"><input type="checkbox" id="c-${c.id}" data-sh="${c.id}" ${r[c.id] ? 'checked' : ''}><span class="t"><b>${esc(c.nome)}</b><small>${esc(c.qtd)}</small></span></label>`).join('') || '<div class="linha mut">Lista vazia. Junta produtos em Plano, Editar.</div>'}</div>`;
}

/* ---------- Plano: regras, edição e dados ---------- */
const LISTAS = {
  ex1: { tit: 'Treino A', um: 'exercício', l: () => P.exercicios[1] },
  ex3: { tit: 'Treino B', um: 'exercício', l: () => P.exercicios[3] },
  ref: { tit: 'Refeições', um: 'refeição', l: () => P.refeicoes },
  com: { tit: 'Compras', um: 'produto', l: () => P.compras }
};
// [campo, etiqueta, tipo, atributos, meia largura]
const F_EX = [['nome', 'Nome', 'text', 'required maxlength="60"'], ['series', 'Séries', 'number', 'required min="1" max="10" step="1"', 1], ['reps', 'Repetições', 'text', 'required maxlength="30"', 1], ['descanso', 'Descanso em segundos', 'number', 'required min="5" max="900" step="1"'], ['nota', 'Nota (opcional)', 'text', 'maxlength="80"'], ['carga', 'Registar carga em kg', 'checkbox'], ['par', 'Em par com o exercício seguinte', 'checkbox']];
const CAMPOS = {
  ex1: F_EX, ex3: F_EX,
  ref: [['nome', 'Nome', 'text', 'required maxlength="60"'], ['hora', 'Hora', 'time', '', 1], ['kcal', 'Calorias', 'number', 'required min="0" max="5000" step="1"', 1], ['p', 'Proteína (g)', 'number', 'min="0" max="1000" step="0.1"', 1], ['h', 'Hidratos (g)', 'number', 'min="0" max="1000" step="0.1"', 1], ['l', 'Gordura (g)', 'number', 'min="0" max="500" step="0.1"', 1], ['desc', 'O que comes', 'textarea', 'maxlength="300"']],
  com: [['nome', 'Produto', 'text', 'required maxlength="60"'], ['qtd', 'Quantidade', 'text', 'maxlength="80"']],
  metas: [['kcal', 'Calorias por dia', 'number', 'required min="1000" max="8000" step="1"', 1], ['p', 'Proteína (g)', 'number', 'required min="1" max="1000" step="0.1"', 1], ['h', 'Hidratos (g)', 'number', 'required min="1" max="1000" step="0.1"', 1], ['l', 'Gordura (g)', 'number', 'required min="1" max="500" step="0.1"', 1], ['pesoInicial', 'Peso inicial (kg)', 'number', 'required min="30" max="200" step="0.1"', 1], ['pesoObjetivo', 'Objetivo (kg)', 'number', 'required min="30" max="200" step="0.1"', 1]]
};
const NOVO = { ex1: { series: 3, reps: '8', descanso: 90, carga: true }, ref: { kcal: 300 }, com: {} };
NOVO.ex3 = NOVO.ex1;

function ecraPlano() {
  const h = seg('sub', sub, [['regras', 'Regras'], ['editar', 'Editar'], ['dados', 'Dados']]);
  if (sub === 'regras') return h + REGRAS.map(([t, l]) => `<div class="cab"><h2>${t}</h2></div><div class="card pad"><ul>${l.map(x => `<li>${esc(x.replace(/\{(\w+)\}/g, (_, c) => P.metas[c]))}</li>`).join('')}</ul></div>`).join('');
  if (sub === 'editar') {
    const soma = P.refeicoes.reduce((s, m) => s + m.kcal, 0), dif = soma - P.metas.kcal;
    const det = { ex1: e => `${e.series} × ${esc(e.reps)}, descanso ${e.descanso} s${e.par ? ', em par com o seguinte' : ''}`, ref: m => `${m.hora ? m.hora + ', ' : ''}${m.kcal} kcal${gp(m)}`, com: c => esc(c.qtd) };
    det.ex3 = det.ex1;
    return h + `<div class="cab"><h2>Metas</h2></div><div class="card"><button class="linha" id="ed-metas" data-ed="metas"><span class="t"><b>${P.metas.kcal} kcal por dia</b><small>${P.metas.p} g de proteína, ${P.metas.h} g de hidratos, ${P.metas.l} g de gordura</small><small>De ${kgs(P.metas.pesoInicial)} kg para ${kgs(P.metas.pesoObjetivo)} kg</small></span>${icone('dir')}</button></div>` +
      Object.entries(LISTAS).map(([k, L]) => `<div class="cab"><h2>${L.tit}</h2>${k === 'ref' ? `<span class="mut">${soma} kcal${Math.abs(dif) >= 50 ? `, ${Math.abs(dif)} ${dif > 0 ? 'acima' : 'abaixo'} da meta` : ''}</span>` : ''}</div>
        <div class="card">${L.l().map((x, i) => `<button class="linha" id="ed-${k}-${i}" data-ed="${k}" data-i="${i}"><span class="t"><b>${esc(x.nome)}</b><small>${det[k](x)}</small></span>${icone('dir')}</button>`).join('')}<button class="linha add" id="ed-${k}-novo" data-ed="${k}" data-i="-1">${icone('mais')}Juntar ${L.um}</button></div>`).join('') +
      '<div class="bts"><button class="bt e" id="repor">Repor o plano original</button></div>';
  }
  const tema = document.documentElement.dataset.theme || 'auto', app = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  return h + `<div class="cab"><h2>Cópia de segurança</h2></div><div class="card pad"><p>Os registos ficam só neste navegador, sem conta nem servidor. Guarda uma cópia de vez em quando, com o plano incluído.</p><div class="bts"><button class="bt p" id="exp">Guardar cópia</button><label class="bt">Repor cópia<input id="imp" type="file" accept=".json,application/json"></label></div></div>
    ${FOTOS || lerChave() ? `<div class="cab"><h2>Calorias por foto</h2></div><div class="card pad">${lerChave() ? '<p>A leitura está ligada. A chave fica só neste aparelho e não entra na cópia de segurança.</p><div class="bts"><button class="bt e" id="t-chave">Retirar a chave</button></div>' : `<p>A foto é lida pelo Claude, da Anthropic. Precisas de uma chave da API, paga à parte de qualquer subscrição do Claude.</p><ol class="passos"><li>Cria conta e põe algum saldo em <a href="https://platform.claude.com" target="_blank" rel="noopener">platform.claude.com</a>.</li><li>Define lá um limite de gastos mensal.</li><li>Cria uma chave em API keys e cola-a aqui.</li></ol><label class="lab" for="chave">Chave da API</label><input class="txt" id="chave" type="password" autocomplete="off" spellcheck="false" placeholder="sk-ant-api…"><div class="bts"><button class="bt p" id="g-chave">Guardar chave</button></div>`}<p class="leg">Só são enviadas as fotos e os textos em que carregas em «Calcular calorias».</p></div>` : ''}
    <div class="cab"><h2>Aspeto</h2></div>${seg('tema', tema, [['auto', 'Automático'], ['light', 'Claro'], ['dark', 'Escuro']])}
    <div class="cab"><h2>No telemóvel</h2></div><div class="card pad">${app ? '<p>A app está instalada e abre sem internet.</p>' : `<p>No iPhone, abre no Safari, toca em Partilhar e depois em «Adicionar ao ecrã principal». No Android, abre no Chrome e escolhe «Instalar app» no menu.</p>${instalar ? '<div class="bts"><button class="bt p" id="inst">Instalar app</button></div>' : ''}`}</div>`;
}

function abrirFolha(tipo, i) {
  const novo = i === -1, L = LISTAS[tipo], lista = L?.l(), x = tipo === 'metas' ? P.metas : novo ? NOVO[tipo] : lista[i];
  const campo = ([c, n, t, a = '', meio]) => {
    const v = x[c];
    if (t === 'checkbox') return `<label class="ck"><input type="checkbox" name="${c}" ${v ? 'checked' : ''}><span>${n}</span></label>`;
    return `<label class="${meio ? 'meio' : ''}"><span>${n}</span>${t === 'textarea' ? `<textarea name="${c}" ${a}>${esc(v)}</textarea>` : `<input name="${c}" type="${t}" ${t === 'number' ? 'inputmode="decimal"' : ''} ${a} value="${esc(v)}" autocomplete="off">`}</label>`;
  };
  const f = $('folha');
  f.innerHTML = `<form><div class="f-cab"><h2 id="f-tit" tabindex="-1" autofocus>${tipo === 'metas' ? 'Metas' : novo ? 'Juntar ' + L.um : 'Editar ' + L.um}</h2><button type="button" data-f="fechar" aria-label="Fechar">${icone('x')}</button></div>
    ${CAMPOS[tipo].map(campo).join('')}
    <div class="bts"><button class="bt p">Guardar</button></div>
    ${L && !novo ? `<div class="bts"><button type="button" class="bt" data-f="cima" ${i === 0 ? 'hidden' : ''}>Subir</button><button type="button" class="bt" data-f="baixo" ${i === lista.length - 1 ? 'hidden' : ''}>Descer</button><button type="button" class="bt e" data-f="apagar">Apagar</button></div>` : ''}</form>`;
  f.oninput = f.onchange = f.onclose = null;
  const antes = copia(P), fechar = txt => { gravar('plano', P); f.close(); desenhar(); avisar(txt, 'Anular', () => { P = antes; gravar('plano', P); desenhar(); }, 7000); };
  f.querySelector('form').onsubmit = ev => {
    ev.preventDefault();
    const d = new FormData(ev.target), o = {};
    for (const [c, , t] of CAMPOS[tipo]) o[c] = t === 'checkbox' ? d.has(c) : t === 'number' ? (d.get(c) === '' ? null : +d.get(c)) : d.get(c).trim();
    if ('nome' in o && !o.nome) { ev.target.elements.nome.value = ''; return ev.target.reportValidity(); }
    if (tipo === 'metas') P.metas = o;
    else if (novo) lista.push({ id: 'n' + Date.now().toString(36), ...o });
    else Object.assign(lista[i], o);
    fechar('Plano guardado');
  };
  f.onclick = ev => {
    if (ev.target === f) return f.close();
    const a = ev.target.closest('[data-f]')?.dataset.f;
    if (!a) return;
    if (a === 'fechar') return f.close();
    if (a === 'apagar') { if (tipo.startsWith('ex')) P.antigos[x.id] = x.nome; lista.splice(i, 1); return fechar(`${x.nome}: apagado`); }
    const j = a === 'cima' ? i - 1 : i + 1; [lista[i], lista[j]] = [lista[j], lista[i]]; fechar('Ordem mudada');
  };
  f.showModal();
}
function verExercicio(e) {
  const t = TECNICA[e.id], f = $('folha'), h = (cargas().find(c => c.id === e.id)?.pts || []).slice(-5).reverse(), tp = P.exercicios[1].includes(e) ? 1 : 3, fig = FIGURAS(e.id, true);
  f.oninput = f.onchange = f.onclose = null;
  f.innerHTML = `<form><div class="f-cab"><h2 id="f-tit" tabindex="-1" autofocus>${esc(e.nome)}</h2><button type="button" data-f="fechar" aria-label="Fechar">${icone('x')}</button></div>${fig ? `<div class="g-fig">${fig}</div>` : ''}
    <div class="num c-num"><div><b>${seriesDe(e)}</b><span>séries</span></div><div><b>${esc(e.reps.split(' por ')[0])}</b><span>${/ por /.test(e.reps) ? 'por ' + esc(e.reps.split(' por ')[1]) : 'repetições'}</span></div><div><b>${mmss(e.descanso)}</b><span>descanso</span></div></div>
    ${t ? `<div><h3>Como se faz</h3><p class="mut">${t[0]}</p><ol class="g-tec">${t[1].map(x => `<li>${x}</li>`).join('')}</ol></div>` : ''}
    ${h.length ? `<div><h3>Últimas cargas</h3>${h.map(x => `<p class="c-h"><span>${dataPt(ler(x.k))}${x.ok ? '' : ', séries por completar'}</span><b>${kgs(x.kg)} kg</b></p>`).join('')}</div>` : ''}
    <button type="button" class="bt" data-f="editar">Editar exercício</button></form>`;
  f.onclick = ev => {
    const a = ev.target === f ? 'fechar' : ev.target.closest('[data-f]')?.dataset.f; if (!a) return; f.close();
    if (a === 'editar') abrirFolha('ex' + tp, P.exercicios[tp].indexOf(e));
  };
  f.showModal();
}
function guardarChave() {
  const v = $('chave').value.trim();
  if (!/^sk-ant-\S{20,}$/.test(v) || v.startsWith('sk-ant-admin')) return avisar('Isso não parece uma chave da API. Começa por sk-ant-api.');
  if (gravar('chave', v)) { desenhar(); avisar('Chave guardada. Já podes fotografar a comida.'); }
}
function reporPlano() {
  const antes = copia(P), nomes = { ...P.antigos };
  for (const e of [...P.exercicios[1], ...P.exercicios[3]]) nomes[e.id] = e.nome;
  P = copia(PLANO_BASE); P.antigos = nomes; gravar('plano', P); desenhar();
  avisar('Plano original reposto', 'Anular', () => { P = antes; gravar('plano', P); desenhar(); }, 8000);
}
function exportar() {
  const u = URL.createObjectURL(new Blob([JSON.stringify({ ...D, plano: P })], { type: 'application/json' })), a = document.createElement('a');
  a.href = u; a.download = 'treino-' + hojeK() + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000);
}
async function importar(t) {
  const f = t.files[0]; if (!f) return;
  try {
    const o = JSON.parse(await f.text()); if (!o.dias || !o.compras) throw 0;
    const l = []; for (const c of ['dias', 'compras']) for (const k in o[c]) if (/^\d{4}-\d\d-\d\d$/.test(k) && o[c][k] && typeof o[c][k] === 'object') l.push([c, k]);
    const p = limpar(o.plano), n = l.filter(x => x[0] === 'dias').length;
    if (confirm(`Repor ${n} ${n === 1 ? 'dia' : 'dias'}${p ? ' e o plano' : ''} desta cópia? Os registos das mesmas datas são substituídos.`)) {
      let ok = true;
      for (const [c, k] of l) { D[c][k] = o[c][k]; ok = gravar(c + '/' + k, o[c][k]) && ok; }
      if (p) { P = p; ok = gravar('plano', P) && ok; }
      desenhar(); if (ok) avisar('Cópia reposta');
    }
  } catch (e) { avisar('Este ficheiro não é uma cópia válida.'); }
  t.value = '';
}

/* ---------- Toques e escrita ---------- */
const irPara = d => { dia = d; tSel = 0; N = vazio(null); desenhar(); };
document.addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b || b.closest('#folha')) return;
  const s = b.dataset;
  if (s.g && G) return acaoTreino(s.g, b);
  if (s.dia) irPara(ler(s.dia));
  else if (b.id === 'prev') irPara(mais(dia, -1));
  else if (b.id === 'next') irPara(mais(dia, 1));
  else if (b.id === 'hoje') irPara(ler(hojeK()));
  else if (s.aba) { aba = s.aba; desenhar(); scrollTo(0, 0); }
  else if (s.prog) { prog = s.prog; desenhar(); }
  else if (s.sub) { sub = s.sub; desenhar(); }
  else if (s.carga) { exSel = s.carga; desenhar(); }
  else if (s.ed) abrirFolha(s.ed, s.i === undefined ? undefined : +s.i);
  else if (s.tema) { if (s.tema === 'auto') { delete document.documentElement.dataset.theme; localStorage.removeItem(PRE + 'tema'); } else { document.documentElement.dataset.theme = s.tema; gravar('tema', s.tema); } desenhar(); }
  else if (s.serie) {
    const e = acharEx(s.serie), r = reg('dias', chave(dia)).ex?.[e.id] || {}, n = +s.n, tot = seriesDe(e), antes = r.s === undefined ? (r.ok ? tot : 0) : r.s;
    const agora = n === antes ? n - 1 : n;
    guardarEx(e.id, { s: agora, ok: agora >= tot, f: false }); desenhar();
    const l = exsDia() || [];
    if (agora > antes && !(e.par && l.indexOf(e) < l.length - 1)) comecar(e.descanso, e.nome);
  }
  else if (s.timer) { const e = acharEx(s.timer); comecar(e.descanso, e.nome); }
  else if (s.usar) { guardarEx(s.usar, { kg: sugestao(acharEx(s.usar)).hoje }); desenhar(); }
  else if (s.passo) {
    const e = acharEx(s.id), v = num(b.closest('.kg').querySelector('input').value), sg = sugestao(e);
    guardarEx(e.id, { kg: v ? Math.max(0, v + s.passo * SALTO) : sg ? sg.hoje : s.passo > 0 ? SALTO : 0 }); G ? desenharTreino() : desenhar();
  }
  else if (b.id === 't-mais') somar15();
  else if (b.id === 't-fim') parar();
  else if (b.id === 'guiar') abrirTreino();
  else if (s.tsel) { tSel = +s.tsel; desenhar(); }
  else if (b.id === 'fazer') { guardar('dias', chave(dia), o => { o.tp = +s.tipo; }); abrirTreino(); }
  else if (b.id === 'ed-treino') { aba = 'plano'; sub = 'editar'; desenhar(); scrollTo(0, 0); }
  else if (b.id === 'escrever') abrirComida();
  else if (s.fx) abrirComida(s.fx);
  else if (s.ver) verExercicio(acharEx(s.ver));
  else if (b.id === 'g-chave') guardarChave();
  else if (b.id === 't-chave') { localStorage.removeItem(PRE + 'chave'); desenhar(); avisar('Chave retirada deste aparelho'); }
  else if (b.id === 'repor') reporPlano();
  else if (b.id === 'exp') exportar();
  else if (b.id === 'inst' && instalar) { instalar.prompt(); instalar = null; desenhar(); }
});
document.addEventListener('input', ev => {
  const t = ev.target, s = t.dataset, k = chave(dia);
  if (s.me) { guardar('dias', k, o => { o.me = { ...o.me, [s.me]: t.checked }; }); const y = t.getBoundingClientRect().top; desenhar(); scrollBy(0, $(t.id).getBoundingClientRect().top - y); }
  else if (t.id === 'n-nome') { N.nome = t.value; const c = conhecidas()[t.value]; if (c && !N.kcal) for (const x of ['kcal', 'p', 'h', 'l']) if (c[x] !== null && c[x] !== undefined) { N[x] = kgs(+c[x]); $('n-' + x).value = N[x]; } }
  else if (t.id === 'n-kcal') N.kcal = t.value;
  else if (s.mac) N[s.mac] = t.value;
  else if (t.id === 'n-ref') N.ref = t.value;
  else if (s.cr) guardar('dias', k, o => { o.cr = t.checked; });
  else if (s.ok) { const e = acharEx(s.ok); guardarEx(e.id, t.checked ? { ok: true, f: false, s: seriesDe(e) } : { ok: false, f: true }); if (!t.checked && reg('dias', k).ex[e.id].s === undefined) guardarEx(e.id, { s: seriesDe(e) }); desenhar(); }
  else if (s.ex) guardarEx(s.ex, { kg: num(t.value) });
  else if (s.pk) { const v = num(t.value); if (t.value.trim() && (v < 30 || v > 200)) return; guardar('dias', k, o => { o.kg = v; }); $('resumo').innerHTML = resumoPeso(); $('lista-peso').innerHTML = listaPeso() || '<div class="linha mut">As médias aparecem aqui.</div>'; graficos(); }
  else if (s.sh) { guardar('compras', chave(segunda(dia)), o => { o[s.sh] = t.checked; }); desenhar(); }
});
document.addEventListener('submit', ev => { if (ev.target.id === 'comi') { ev.preventDefault(); juntarComida(); } });
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.id === 'imp') importar(t);
  else if (t.id === 'foto') { C = null; novaFoto(t); }
  else if (t.id === 'pk') { const v = num(t.value); if (t.value.trim() && (v < 30 || v > 200)) avisar('Escreve um peso entre 30 e 200 kg.'); }
});
// Outra janela mexeu nos registos.
addEventListener('storage', () => { carregar(); if (!$('folha').open && !G) desenhar(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  const h = hojeK(); if (h !== visto) { if (chave(dia) === visto) dia = ler(h); visto = h; if (!$('folha').open && !G) desenhar(); }
  if (T) tique(); if (T || G) manterEcra();
});
let larg = innerWidth;
addEventListener('resize', () => { if (innerWidth !== larg) { larg = innerWidth; if (aba === 'progresso') graficos(); } });

/* ---------- Arranque ---------- */
carregar(); limparFotos(); desenhar();
$('treino').addEventListener('close', () => {
  // Saiu sem fazer nenhuma série: o dia volta ao treino do calendário.
  const k = G.k, x = reg('dias', k); if (x.tp && !treinou(k, x.tp)) { tSel = x.tp; guardar('dias', k, o => { delete o.tp; delete o.tr; }); }
  G = null; clearInterval(gInt); if (T) $('timer').hidden = false; else largarEcra(); desenhar(); });
try { T = JSON.parse(localStorage.getItem(PRE + 'cronometro')); if (T && T.fim > Date.now() && T.total > 0) correr(); else { T = null; guardarT(); } } catch (e) { T = null; }
navigator.storage?.persist?.().catch(() => {});
addEventListener('beforeinstallprompt', ev => { ev.preventDefault(); instalar = ev; if (aba === 'plano' && sub === 'dados') desenhar(); });

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  let pedido = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (pedido) location.reload(); });
  navigator.serviceWorker.register('sw.js').then(r => {
    const nova = w => { if (navigator.serviceWorker.controller) avisar('Há uma versão nova da app.', 'Atualizar', () => { pedido = true; w.postMessage('atualizar'); }, 0); };
    if (r.waiting) nova(r.waiting);
    r.addEventListener('updatefound', () => { const w = r.installing; w.addEventListener('statechange', () => { if (w.state === 'installed') nova(w); }); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); });
  }).catch(() => {});
}
})();
