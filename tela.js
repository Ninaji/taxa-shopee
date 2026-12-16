// Liga os campos da página à conta de conta.js. Monta tudo com elementos e texto puro.
const $ = id => document.getElementById(id);
const monta = criar => (tag, at, ...filhos) => {
  const e = criar(tag);
  for (const [k, v] of Object.entries(at || {})) if (v !== false && v != null) e.setAttribute(k, v);
  e.append(...filhos.filter(Boolean));
  return e;
};
const E = monta(t => document.createElement(t));
const S = monta(t => document.createElementNS('http://www.w3.org/2000/svg', t));
const R = c => (c < 0 ? '−' : '') + 'R$ ' + (Math.abs(c) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const inteiro = v => 'R$ ' + (v / 100).toLocaleString('pt-BR');
const MAX = 10000000;
const est = { p: 8200, tipo: 'cnpj', custo: 0, outros: 0 };
const aviso = (cls, forte, resto) => E('div', { class: 'aviso ' + cls }, E('strong', null, forte), E('p', null, resto));
const troca = (alvo, cls, forte, resto) => { alvo.className = 'aviso ' + cls; alvo.replaceChildren(...(forte ? [E('strong', null, forte)] : []), E('p', null, resto)); };

function veredito(c) {
  const { p, tipo, outros, custo } = est, m = melhorAbaixo(p, tipo, outros);
  if (c.liquido - custo < 0) {
    const min = custo ? precoPara(custo, tipo, outros) : null;
    return aviso('mau', 'Este preço não paga a conta.', min ? `Para cobrir a comissão e o seu custo, cobre pelo menos ${R(min)}.` : 'As taxas passam do preço do item.');
  }
  if (m && m.liquido > c.liquido) {
    const volta = precoPara(m.liquido, tipo, outros, p);
    return aviso('mau', `Cobre ${R(m.preco)} e receba ${R(m.liquido - c.liquido)} a mais.`,
      `Seu cliente paga ${R(p - m.preco)} a menos.` + (volta ? ` Se quiser subir, só compensa acima de ${R(volta)}.` : ''));
  }
  if (m && (c.liquido - m.liquido) / (p - m.preco) < .5) {
    const ganho = c.liquido - m.liquido;
    return aviso('', ganho ? `Sobra só ${R(ganho)} a mais do que em ${R(m.preco)}.` : `Sobra o mesmo que em ${R(m.preco)}.`,
      `Seu cliente paga ${R(p - m.preco)} a mais. Veja se não vale cobrar menos e vender mais.`);
  }
  const prox = zonas(tipo, outros).find(x => x.de > p && x.de - p <= 1500);
  return aviso('bom', 'Este preço está fora das faixas ruins.', prox
    ? `Cuidado ao subir: de ${R(prox.de)} a ${R(prox.ate)} você receberia menos do que em ${R(prox.ref)}.`
    : 'Um preço menor não deixaria mais dinheiro com você.');
}

function mostrar() {
  const { p, tipo, custo, outros } = est, saida = $('saida');
  if (p === null || p < 1 || p > MAX) { saida.replaceChildren(E('p', null, `Digite um preço entre R$ 0,01 e ${R(MAX)}.`)); return; }
  const c = conta(p, tipo, outros), lin = (a, b) => E('div', null, E('dt', null, a), E('dd', null, b));
  const copiar = E('button', { type: 'button' }, 'Copiar link desta conta');
  copiar.onclick = async () => {
    const u = location.href.split('#')[0] + `#preco=${(p / 100).toFixed(2)}&tipo=${tipo}`;
    try { await navigator.clipboard.writeText(u); copiar.textContent = 'Link copiado'; } catch { prompt('Copie o link:', u); }
  };
  saida.replaceChildren(
    E('b', null, custo || outros ? 'Sobra depois dos custos' : 'Sobra depois da comissão'),
    E('span', { class: 'sobra' }, R(c.liquido - custo)),
    E('dl', null, lin('Preço', R(p)), lin(`Comissão de ${c.pct}%`, R(-c.comissao)), lin('Taxa fixa desta faixa', R(-c.fixa)),
      c.adicional && lin('Adicional do CPF', R(-c.adicional)), c.outros && lin('Outras taxas', R(-c.outros)), custo && lin('Custo por item', R(-custo))),
    veredito(c),
    c.estimada ? E('p', { class: 'nota' }, 'A Shopee não publica a tabela completa para CPF nesta faixa de preço. A taxa fixa acima é uma estimativa.') : '',
    E('p', { class: 'acao' }, copiar));
}

let janela = null;
function grafico() {
  const el = $('grafico'), p = est.p >= 1 && est.p <= MAX ? est.p : 8200, { tipo, outros } = est;
  const W = Math.max(280, el.clientWidth - parseFloat(getComputedStyle(el).paddingLeft) * 2), estreito = W < 520, H = estreito ? 300 : 340;
  const M = { e: 58, d: 14, t: 34, b: 34 }, base = H - M.b;
  // Janela de R$ 60 em volta do preço: na escala inteira os degraus quase somem.
  if (!janela || p < janela[0] + 500 || p > janela[1] - 500) {
    const a = p >= 6500 && p <= 11500 ? 6000 : Math.max(0, Math.round((p - 3000) / 1000) * 1000);
    janela = [a, a + 6000];
  }
  const [x0, x1] = janela, partes = [[]];
  for (let q = Math.max(x0, 100); q <= x1; q += 20) {
    const f = faixaDe(q), fim = partes[partes.length - 1];
    fim.push(conta(q, tipo, outros));
    if (q + 20 > f.ate && q < x1) { if (q < f.ate) fim.push(conta(f.ate, tipo, outros)); partes.push([]); }
  }
  const ys = partes.flat().map(c => c.liquido), y0 = Math.floor(Math.min(...ys) / 1000) * 1000, y1 = Math.max(y0 + 1000, Math.ceil(Math.max(...ys) / 1000) * 1000);
  const X = v => M.e + (v - x0) / (x1 - x0) * (W - M.e - M.d), Y = v => base - (v - y0) / (y1 - y0) * (base - M.t);
  const c = conta(p, tipo, outros), f = n => n.toFixed(1);
  const svg = S('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `Valor que sobra para cada preço entre ${inteiro(x0)} e ${inteiro(x1)}. Em ${R(p)} sobram ${R(c.liquido)}.` },
    S('defs', null, S('pattern', { id: 'risca', width: 7, height: 7, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' },
      S('rect', { width: 7, height: 7, class: 'zona-fundo' }), S('path', { d: 'M0 0V7', class: 'zona-risca' }))));
  for (let v = y0; v <= y1; v += y1 - y0 > 6000 ? 2000 : 1000)
    svg.append(S('path', { d: `M${M.e} ${f(Y(v))}H${W - M.d}`, class: 'grade' }), S('text', { x: M.e - 8, y: f(Y(v) + 4), 'text-anchor': 'end' }, inteiro(v)));
  for (let v = x0; v <= x1; v += estreito ? 2000 : 1000) svg.append(S('text', { x: f(X(v)), y: H - 12, 'text-anchor': v === x1 ? 'end' : 'middle' }, inteiro(v)));
  for (const z of zonas(tipo, outros).filter(z => z.ate > x0 && z.de < x1)) {
    const a = X(Math.max(z.de, x0)), b = X(Math.min(z.ate + 1, x1));
    svg.append(S('rect', { x: f(a), y: M.t, width: f(b - a), height: base - M.t, fill: 'url(#risca)' }),
      S('text', { class: 'forte', x: f(Math.min((a + b) / 2, W - 24)), y: M.t - 10, 'text-anchor': 'middle' }, 'evite'));
    if (z.ref >= x0 && z.ate < x1) svg.append(S('path', { d: `M${f(X(z.ref))} ${f(Y(z.liquido))}H${f(b)}`, class: 'empate' }));
  }
  svg.append(S('path', { class: 'curva', d: partes.filter(s => s.length).map(s => 'M' + s.map(q => f(X(q.preco)) + ' ' + f(Y(q.liquido))).join('L')).join('') }));
  const mx = X(p), my = Y(c.liquido), esq = mx > W * .6;
  svg.append(S('path', { d: `M${f(mx)} ${f(my)}V${base}`, class: 'prumo' }), S('circle', { cx: f(mx), cy: f(my), r: 7, class: 'ponto' }),
    S('text', { class: 'forte valor', x: f(mx + (esq ? -13 : 13)), y: f(Math.min(base - 8, my + (esq ? -10 : 22))), 'text-anchor': esq ? 'end' : 'start' }, 'sobram ' + R(c.liquido)));
  const dica = E('div', { class: 'dica', hidden: '' });
  const precoEm = e => {
    const b = svg.getBoundingClientRect(), v = x0 + ((e.clientX - b.left) / b.width * W - M.e) / (W - M.e - M.d) * (x1 - x0);
    return v < x0 || v > x1 ? null : Math.max(10, Math.round(v / 10) * 10);
  };
  svg.onpointermove = e => {
    const q = precoEm(e); dica.hidden = q === null || e.pointerType === 'touch';
    if (dica.hidden) return;
    const b = svg.getBoundingClientRect(), g = el.getBoundingClientRect(), k = conta(q, tipo, outros);
    dica.replaceChildren(`${R(q)}: sobram `, E('b', null, R(k.liquido)));
    dica.style.left = Math.max(100, Math.min(g.width - 100, X(q) / W * b.width + b.left - g.left)) + 'px';
    dica.style.top = Y(k.liquido) / H * b.height + b.top - g.top - 14 + 'px';
  };
  svg.onpointerleave = () => { dica.hidden = true; };
  svg.onclick = e => { const q = precoEm(e); if (q !== null) { $('preco').value = (q / 100).toFixed(2).replace('.', ','); atualizar(); } };
  el.replaceChildren(svg, dica);
}

function tabela() {
  const z = zonas(est.tipo, est.outros), td = t => E('td', null, t);
  $('zonas').replaceChildren(...(z.length
    ? z.map(x => E('tr', null, td(`${R(x.de)} a ${R(x.ate)}`), td(`${R(x.ref)}, que deixa ${R(x.liquido)}`), td(R(x.ate + 1))))
    : [E('tr', null, E('td', { colspan: 3 }, 'Com essas taxas não há faixa a evitar.'))]));
  $('zonas-nota').textContent = est.outros
    ? `Com ${est.outros.toLocaleString('pt-BR')}% de outras taxas. Quanto maior esse número, mais largas ficam as faixas ruins.`
    : 'Vale para CNPJ e CPF. Imposto, afiliado e anúncio em % alargam essas faixas. Para ver as suas, abra “Descontar meus custos”.';
}

function inverso() {
  const a = ler($('alvo').value), o = $('saida-alvo');
  if (!a || a > MAX) return troca(o, '', '', 'Digite quanto você quer receber.');
  const q = precoPara(a + est.custo, est.tipo, est.outros);
  if (q === null) return troca(o, '', '', 'Com essas taxas, nenhum preço chega nesse valor.');
  troca(o, '', `Cobre ${R(q)}.`, `Sobram ${R(conta(q, est.tipo, est.outros).liquido - est.custo)}${est.custo || est.outros ? ', já sem os seus custos' : ''}.`);
}

function kit() {
  const u = ler($('kit-un').value), n = parseInt($('kit-n').value, 10), k = ler($('kit-preco').value), o = $('saida-kit'), { tipo, outros } = est;
  if (!u || !k || !(n > 1 && n <= 1000) || u > MAX || k > MAX) return troca(o, '', '', 'Preencha os três campos, com pelo menos 2 unidades.');
  const s = conta(u, tipo, outros).liquido * n, j = conta(k, tipo, outros).liquido, igual = j === s ? null : precoPara(s, tipo, outros);
  troca(o, j < s ? 'mau' : 'bom', j < s ? `O kit deixa ${R(s - j)} a menos.` : j > s ? `O kit deixa ${R(j - s)} a mais.` : 'Dá no mesmo.',
    `${n} unidades soltas deixam ${R(s)}. O kit deixa ${R(j)}.` + (igual ? ` Os dois empatam com o kit a ${R(igual)}.` : ''));
}

function atualizar() {
  est.p = ler($('preco').value); est.tipo = document.querySelector('[name=tipo]:checked').value;
  est.custo = ler($('custo').value) || 0; est.outros = Math.min(70, (ler($('outros').value) || 0) / 100);
  mostrar(); grafico(); tabela(); inverso(); kit();
}

const link = new URLSearchParams(location.hash.slice(1));
if (ler(link.get('preco') ?? '')) $('preco').value = (ler(link.get('preco')) / 100).toFixed(2).replace('.', ',');
document.querySelectorAll('[name=tipo]').forEach(r => { if (r.value === link.get('tipo')) r.checked = true; });
document.addEventListener('input', atualizar);
$('preco').addEventListener('focus', e => e.target.select());
let largura = 0;
new ResizeObserver(() => { const w = $('grafico').clientWidth; if (w !== largura) { largura = w; grafico(); } }).observe($('grafico'));
atualizar();
// Soma uma visita só quando a página está no ar.
if (location.hostname.endsWith('github.io')) fetch('https://abacus.jasoncameron.dev/hit/taxa-shopee-snail/visitas', { credentials: 'omit', referrerPolicy: 'no-referrer' }).catch(() => {});
