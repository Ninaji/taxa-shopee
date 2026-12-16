// Conta da comissão da Shopee. Tudo em centavos inteiros.
// Tabela: https://seller.shopee.com.br/edu/article/18483 (CNPJ) e /18484 (CPF), lidas em 16/12/2026.
const FAIXAS = [
  { de: 1,     ate: 7999,     pct: 20, fixa: 450 },
  { de: 8000,  ate: 9999,     pct: 14, fixa: 1600 },
  { de: 10000, ate: 19999,    pct: 14, fixa: 2000 },
  { de: 20000, ate: Infinity, pct: 14, fixa: 2600 },
];
const faixaDe = p => FAIXAS.find(f => p <= f.ate);

// tipo: 'cnpj', 'cpf' ou 'cpf450' (já passou de 450 pedidos em 90 dias)
function conta(p, tipo = 'cnpj', outrosPct = 0) {
  const f = faixaDe(p);
  let fixa = f.fixa, estimada = false;
  const adicional = tipo === 'cpf450' ? 300 : 0;
  if (tipo === 'cpf450' && p < 1200) {
    // A Shopee só publica dois exemplos: item de R$ 10 paga R$ 6,50 e de R$ 8 paga R$ 6,00.
    fixa = 100 + Math.round(p / 4); estimada = true;
  } else if (p < 900) {
    fixa = Math.round(p / 2); estimada = tipo !== 'cnpj';   // a regra da metade é publicada só para CNPJ
  }
  const comissao = Math.round(p * f.pct / 100), outros = Math.round(p * outrosPct / 100);
  return { preco: p, pct: f.pct, comissao, fixa, adicional, outros, estimada, liquido: p - comissao - fixa - adicional - outros };
}

// Dos preços que fecham uma faixa abaixo de p, o que mais paga.
function melhorAbaixo(p, tipo, outros = 0) {
  return FAIXAS.filter(f => f.ate < p).map(f => conta(f.ate, tipo, outros))
    .sort((a, b) => b.liquido - a.liquido || a.preco - b.preco)[0] || null;
}

// Menor preço, a partir de "desde", que deixa pelo menos "alvo". null se nenhum deixa.
function precoPara(alvo, tipo, outros = 0, desde = 1) {
  for (const f of FAIXAS) {
    if (f.ate < desde) continue;
    const taxa = (f.pct + outros) / 100;
    if (taxa >= 1) return null;
    const ini = Math.max(f.de, desde);
    // Na primeira faixa a taxa muda nos itens baratos, então testa centavo a centavo.
    const perto = Math.floor((alvo + f.fixa + (tipo === 'cpf450' ? 300 : 0)) / (1 - taxa)) - 300;
    let p = f.de === 1 ? ini : Math.max(ini, perto);
    const fim = f.de === 1 ? f.ate : Math.min(f.ate, p + 700);
    for (; p <= fim; p++) if (conta(p, tipo, outros).liquido >= alvo) return p;
  }
  return null;
}

// Faixas em que o preço é maior e o valor recebido é menor.
function zonas(tipo, outros = 0) {
  const r = [];
  for (const f of FAIXAS.slice(1)) {
    const ref = melhorAbaixo(f.de, tipo, outros);
    if (conta(f.de, tipo, outros).liquido >= ref.liquido) continue;
    const volta = precoPara(ref.liquido, tipo, outros, f.de);
    if (volta === null) return r;
    const ult = r[r.length - 1];
    if (ult && ult.ate >= f.de - 1) { ult.ate = Math.max(ult.ate, volta - 1); continue; }
    r.push({ de: f.de, ate: volta - 1, ref: ref.preco, liquido: ref.liquido });
  }
  return r;
}

// "1.234,56", "1234.56" e "80" viram centavos; texto inválido vira null.
function ler(t) {
  t = String(t).replace(/[R$\s%]/g, '');
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  return /^\d+(\.\d*)?$|^\.\d+$/.test(t) ? Math.round(parseFloat(t) * 100) : null;
}

if (typeof module !== 'undefined') module.exports = { FAIXAS, faixaDe, conta, melhorAbaixo, precoPara, zonas, ler };
