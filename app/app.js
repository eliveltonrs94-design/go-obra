/* App do Método · protótipo (dados salvos só neste aparelho) */
const KEY = 'appMetodo.v1';
const $ = (s, el = document) => el.querySelector(s);
const R = v => (isFinite(v) ? v : 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const N = (v, d = 0) => (isFinite(v) ? v : 0).toLocaleString('pt-BR', { maximumFractionDigits: d, minimumFractionDigits: d });
const num = v => { if (v === '' || v == null) return 0; const n = parseFloat(String(v).replace(/\./g, '').replace(',', '.')); return isFinite(n) ? n : 0; };
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- referências ---------- */
/* Projetos-padrão residenciais do CUB (NBR 12.721) */
const PADROES = {
  'R1-B': { nome: 'Padrão baixo (R1-B)', area: 59, desc: 'Térrea, 2 quartos, sala, banheiro, cozinha e área para tanque. Acabamento simples.' },
  'R1-N': { nome: 'Padrão normal (R1-N)', area: 106, desc: 'Térrea, 3 quartos (1 suíte), banheiro social, sala, circulação, cozinha, área de serviço com banheiro e varanda/garagem. Acabamento médio.' },
  'R1-A': { nome: 'Padrão alto (R1-A)', area: 225, desc: 'Térrea, 4 quartos (1 suíte com closet e outro com banheiro), banheiro social, salas de estar, jantar e íntima, cozinha, área de serviço completa e varanda/garagem. Acabamento superior.' }
};
const VIZINHO = { AC: 'RO', TO: 'GO' }; /* estados sem CUB publicado */
/* EXEMPLO: aguardando os valores de referência das obras do autor */
const CUSTOS = [
  { id: 'proj', m: 1, nome: 'Projetos e ART', val: 4500, on: true, obs: 'Necessário. Dependendo da situação, pode sair mais barato ou já estar resolvido.' },
  { id: 'alv', m: 1, nome: 'Alvará e taxas da prefeitura', val: 1500, on: true, obs: 'Varia por prefeitura. Em muitas cidades do interior, alvará e numeração predial ficam perto de R$ 500.' },
  { id: 'banco', m: 1, nome: 'Taxas do banco (avaliação e contrato)', val: 3000, on: true, obs: 'Valor de referência para obra financiada.' },
  { id: 'cart', m: 1, nome: 'Cartório: registro do contrato', val: 2500, on: true, obs: 'Em média de R$ 2.000 a R$ 2.500.' },
  { id: 'itbi', m: 1, nome: 'ITBI', pct: 2, on: true, obs: 'Imposto da prefeitura: uma alíquota sobre o valor do terreno, em geral de 2% a 4%.' },
  { id: 'fund', m: 2, nome: 'Fundação especial', val: 12000, on: false, obs: 'Na maioria dos casos a fundação cabe dentro do CUB do padrão escolhido, e você não paga à parte. Marque só se o projeto e a estrutura da casa pedirem uma fundação especial.' },
  { id: 'juros', m: 2, nome: 'Juros e encargos durante a obra', val: 6000, on: true, obs: 'Não é pago de uma vez: é pago por mês, durante a obra. A soma pode chegar perto desse valor ou passar, porque cresce com o valor financiado. Veja a aula 4.3.' },
  { id: 'inss', m: 2, nome: 'INSS da obra', val: 0, on: true, obs: 'Calculado pela regra da Receita (Sero) para a área da sua casa. Quem faz a aferição é o responsável técnico; o custo é seu. Acima de 100 m² o INSS dobra.' },
  { id: 'agua', m: 2, nome: 'Água e luz da obra (provisório)', val: 1200, on: true },
  { id: 'aver', m: 3, nome: 'Averbação da construção', val: 1500, on: true, obs: 'Em média de R$ 1.000 a R$ 2.000; em algumas cidades do interior, menos.' },
  { id: 'muro', m: 3, nome: 'Muro', val: 12000, on: false, opc: true },
  { id: 'calc', m: 3, nome: 'Calçada', val: 3000, on: false, opc: true },
  { id: 'port', m: 3, nome: 'Portão', val: 3500, on: false, opc: true },
  { id: 'fach', m: 3, nome: 'Fachada (detalhes além do padrão)', val: 5000, on: false, opc: true },
  { id: 'plan', m: 4, nome: 'Móveis planejados', val: 15000, on: false, opc: true },
  { id: 'mud', m: 4, nome: 'Mudança', val: 1500, on: false, opc: true }
];
const CUB_INFO = `<div class="card"><h2>O que o CUB considera</h2>
  <div class="inc"><span class="ic ok">✓</span><div><b>Material e mão de obra da casa-padrão</b><small>Do projeto escolhido, com o acabamento daquele padrão.</small></div></div>
  <details class="fold"><summary><span>O que o CUB <b>não</b> considera</span><span class="pill">6 itens</span></summary>
  <div class="list"><div class="inc"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18M6 20v-4h12v4M9 16v-3h6v3"/></svg></span><div><b>Fundação especial e contenções</b><small>Na maioria dos casos, a fundação comum cabe no CUB</small></div></div><div class="inc"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg></span><div><b>Projetos</b><small>Arquitetônico, estrutural, elétrico, hidráulico e aprovações</small></div></div><div class="inc"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg></span><div><b>Impostos e taxas</b><small>Alvará, ITBI, cartório, taxas do banco e INSS da obra</small></div></div><div class="inc"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/></svg></span><div><b>Ligações de água, luz e esgoto</b><small>Feitas pelas concessionárias</small></div></div><div class="inc"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21V9h18v12M3 13h18M8 9v12M16 9v12"/></svg></span><div><b>Muro, calçada e portão</b><small>Paisagismo e área de lazer também</small></div></div><div class="inc"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h10M7 14h6"/></svg></span><div><b>Equipamentos</b><small>Aquecedor, bomba, ar-condicionado e móveis planejados</small></div></div></div>
  <p class="sm mut" style="margin:10px 0 0">Esses itens estão nos custos à parte, para você marcar o que vai ter na sua obra.</p></details></div>`;
const MOMENTOS = { 1: 'Antes do primeiro tijolo', 2: 'Durante a obra', 3: 'Fim da obra', 4: 'Mudança' };
/* % sobre o m² do CUB por item de acabamento: como no padrão / melhor / caprichado (REFERÊNCIA) */
const ACAB = [
  { id: 'piso', nome: 'Pisos', p: [0, 3, 6] },
  { id: 'rev', nome: 'Revestimentos', p: [0, 2, 5] },
  { id: 'lou', nome: 'Louças e metais', p: [0, 2, 4] },
  { id: 'esq', nome: 'Portas e janelas', p: [0, 3, 7] },
  { id: 'cob', nome: 'Telhado e forro', p: [0, 2, 4] }
];
const ACAB_MAX = ACAB.reduce((s, a) => s + a.p[2], 0);
/* Divisão do custo por etapa (REFERÊNCIA) */
const ETAPAS = [
  ['prel', 'Serviços preliminares e canteiro', 3], ['estr', 'Estrutura (pilares, vigas, lajes)', 12],
  ['alv', 'Alvenaria', 10], ['cob', 'Cobertura', 10], ['ele', 'Instalações elétricas', 6], ['hid', 'Instalações hidrossanitárias', 7],
  ['esq', 'Portas e janelas', 8], ['rev', 'Reboco e revestimentos', 13], ['piso', 'Pisos', 8], ['pint', 'Pintura', 6],
  ['lou', 'Louças, metais e acabamento final', 5], ['limp', 'Limpeza e entrega', 3]
];
/* Faixas urbanas do MCMV (Módulo 14) e juros nominais das simulações reais do curso (Módulo 13, 03/12/2026) */
function faixa(renda) {
  if (renda <= 3200) return { f: 'Faixa 1 do Minha Casa Minha Vida', taxa: 4.75, teto: 275000, sub: true };
  if (renda <= 5000) return { f: 'Faixa 2 do Minha Casa Minha Vida', taxa: 6.5, teto: 275000, sub: true };
  if (renda <= 9600) return { f: 'Faixa 3 do Minha Casa Minha Vida', taxa: 7.66, teto: 400000, sub: false };
  if (renda <= 13000) return { f: 'Faixa 4 do Minha Casa Minha Vida', taxa: 10, teto: 600000, sub: false };
  return { f: 'SBPE (renda acima do Minha Casa Minha Vida)', taxa: 11.38, teto: null, sub: false };
}
const PRO = { f: 'Pró-cotista', taxa: 8.66, teto: null, sub: false };
/* Enquadramento pela renda: Minha Casa Minha Vida (faixas 1 a 4) ou SBPE. O Pró-cotista é outro programa, à parte. */
function base() {
  const r = num(V.renda);
  if (V.primeiro === 'nao') return { ...faixa(99999), motivo: 'Quem já tem imóvel ou financiamento não entra no Minha Casa Minha Vida.' };
  return faixa(r);
}
function proStatus(b) {
  if (V.fgts3 === 'nao') return { vale: false, txt: 'Exige 3 anos ou mais de FGTS: não se aplica a vocês.' };
  const se = V.fgts3 === 'sim' ? '' : 'Se alguém tiver 3 anos ou mais de FGTS: ';
  if (b.f.startsWith('SBPE') || b.f.includes('Faixa 4')) return { vale: true, txt: `${se}<b>${se ? 'vale' : 'Vale'} simular também no Pró-cotista.</b> Os juros dele (8,66% ao ano) são menores que os ${N(b.taxa, 2)}% do seu enquadramento. A entrada pode ser maior, então compare as duas simulações.` };
  if (b.f.includes('Faixa 3')) return { vale: false, txt: `${se}${se ? 'na' : 'Na'} Faixa 3 o Minha Casa Minha Vida tem juros menores (7,66%). Só vale simular no Pró-cotista se o imóvel passar do teto da Faixa 3 (R$ 400 mil).` };
  return { vale: false, txt: 'Nas faixas 1 e 2 o Minha Casa Minha Vida é mais vantajoso: juros menores e subsídio.' };
}
function programa() {
  const b = base();
  return (V.prog === 'pro' && V.fgts3 !== 'nao') ? PRO : b;
}
function enquadra(escolha) {
  const r = num(V.renda); if (!r) return '';
  const b = base(), ps = proStatus(b);
  const nome = b.f.startsWith('Faixa') ? `Minha Casa Minha Vida · ${b.f.replace(' do Minha Casa Minha Vida', '')}` : 'SBPE';
  return `<div class="card amb">${b.motivo ? `<span class="sm">${b.motivo}</span><br>` : ''}<span class="sm mut">Seu enquadramento pela renda</span><br><b>${nome}</b><br>Juros de <b>${N(b.taxa, 2)}% ao ano</b>${b.teto ? ` · imóvel até ${R(b.teto)}${b.teto === 275000 ? ' (o teto das faixas 1 e 2 varia por município)' : ''}` : ''}${b.sub ? ' · pode ter subsídio' : ' · sem subsídio'}.
  <br><span class="sm mut">Quem enquadra é a renda, não o valor da casa. A simulação na Caixa confirma os números (aula 3.1).</span></div>
  <div class="card" style="border-color:#C9D2E0"><span class="sm mut">Outro programa, para comparar</span><br><b>Pró-cotista</b> · financiamento com recursos do FGTS · juros de 8,66% ao ano, sem subsídio.
  <p class="sm" style="margin:6px 0 0">${ps.txt}</p>
  ${V.fgts3 !== 'nao' ? '<p class="sm mut" style="margin:6px 0 0">Regra: não pode ter imóvel nem financiamento ativo onde mora ou trabalha.</p>' : ''}
  ${escolha && V.fgts3 !== 'nao' ? `<label class="f">Fazer a conta com</label>${radios('prog', [['base', nome, `Juros de ${N(b.taxa, 2)}% ao ano`], ['pro', 'Pró-cotista', 'Juros de 8,66% ao ano']])}` : ''}</div>`;
}

/* ---------- estado ---------- */
const DEF = () => ({
  v: { uf: 'SP', cidade: '', renda: '', idade: '', primeiro: 'sim', fgts3: 'nsei', prog: 'base', fgts: '', dinheiro: '', subsidio: '', temTerreno: 'sim', terreno: '', modo: 'renda', valorImovel: '', taxa: '', padrao: 'R1-N', area: '', peDireito: false, fachada: false, custos: {}, acab: {}, ciente: null },
  step: 0, orc: {}
});
let S;
try { S = Object.assign(DEF(), JSON.parse(localStorage.getItem(KEY) || '{}')); S.v = Object.assign(DEF().v, S.v); } catch (e) { S = DEF(); }
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const V = S.v;
/* boas-vindas: o link da área de membros pode trazer ?nome=Fulano */
try { const qn = new URLSearchParams(location.search).get('nome'); if (qn) { S.aluno = qn.trim().slice(0, 40); save(); } } catch (e) {}
const primeiroNome = () => (S.aluno || '').split(/\s+/)[0];
const HOUSE = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 22 24 7l19 15"/><path d="M10 18v23h28V18"/><path d="M20 41V30h8v11"/></svg>';
const ICO = {
  viab: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8.5 7h7M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 15h.01M12 15h.01M15.5 15h.01"/></svg>',
  orc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  cron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  med: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18M5 21V8l7-4 7 4v13"/><path d="M9 21v-5h6v5"/></svg>',
  gas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M7 15h4"/></svg>',
  dia: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>'
};
if (!PADROES[V.padrao]) V.padrao = 'R1-N';

/* ---------- cálculo ---------- */
function calc() {
  const ufSel = CUB.uf[V.uf];
  const vizinho = ufSel.v[V.padrao] == null ? VIZINHO[V.uf] : null;
  const ufd = vizinho ? CUB.uf[vizinho] : ufSel;
  const casa = PADROES[V.padrao];
  const padrao = casa.nome;
  const m2 = ufd.v[V.padrao];
  const ref = ufd.ref;
  const acabPct = ACAB.reduce((s, a) => s + a.p[V.acab[a.id] || 0], 0);
  const m2Acab = m2 * (1 + acabPct / 100);
  const renda = num(V.renda), idade = num(V.idade) || 30;
  const fx = programa();
  const taxa = fx.taxa;
  const prazo = Math.max(60, Math.min(420, Math.floor((80.5 - idade) * 12)));
  const parcela = renda * 0.30;
  const i = Math.pow(1 + taxa / 100, 1 / 12) - 1;
  const capFin = parcela * (1 - Math.pow(1 + i, -prazo)) / i;
  const terreno = num(V.terreno), fgts = num(V.fgts), sub = num(V.subsidio), dinheiro = num(V.dinheiro);
  /* regra da aula: o terreno só entra como entrada se já é do cliente, quitado e no nome dele */
  const terrenoQuitado = V.temTerreno === 'sim';
  /* lote ainda sendo pago (e não alienado): o que já foi pago conta como entrada; a Caixa quita o saldo no financiamento */
  const terrenoPago = V.temTerreno === 'parc' ? Math.min(terreno, num(V.terrenoPago)) : 0;
  const terrenoEnt = terrenoQuitado ? terreno : terrenoPago;
  let valor;
  if (V.modo === 'valor' && num(V.valorImovel) > 0) valor = num(V.valorImovel);
  else {
    valor = Math.min(capFin / 0.8, capFin + terrenoEnt + fgts + sub + dinheiro);
    if (fx.teto) valor = Math.min(valor, fx.teto);
  }
  const fin = Math.min(capFin, valor * 0.8);
  const entrada = valor - fin;
  const terrenoUsado = Math.min(terrenoEnt, entrada);
  const fgtsSubUsado = Math.min(fgts + sub, Math.max(0, entrada - terrenoUsado));
  const entradaBolso = Math.max(0, entrada - terrenoUsado - fgtsSubUsado);
  const paraObra = Math.max(0, valor - terreno);           /* tudo o que não é terreno */
  const custos = CUSTOS.map(c => {
    const s = V.custos[c.id] || {}; const o = { ...c, on: s.on ?? c.on, val: s.val ?? c.val };
    if (c.id === 'itbi') { o.pct = s.pct ?? c.pct; o.val = Math.round(terreno * o.pct / 100); }
    if (c.id === 'inss') { o.plan = !!s.plan; }
    return o;
  });
  /* o INSS depende da área, e a área depende dos custos: algumas voltas até estabilizar */
  const ins = custos.find(c => c.id === 'inss');
  const ufI = V.uf || 'SP';
  let obra = 0, totalCustos = 0, somaM;
  for (let k = 0; k < 12; k++) {
    somaM = { 1: 0, 2: 0, 3: 0, 4: 0 };
    custos.filter(c => c.on).forEach(c => somaM[c.m] += num(c.val));
    totalCustos = somaM[1] + somaM[2] + somaM[3] + somaM[4];
    /* imóvel = terreno + obra + custos à parte + reserva (10% da obra) */
    obra = Math.max(0, (paraObra - totalCustos) / 1.1);
    const r = inssObra(obra / m2Acab, ufI);
    Object.assign(ins, { calc: r, cheio: r.cheio, area: obra / m2Acab });
    let nv = Math.round(ins.plan ? r.plan : r.cheio);
    if (k >= 6) nv = Math.max(nv, num(ins.val));   /* no degrau dos 100 m², fica com o valor maior (conservador) */
    if (Math.abs(nv - num(ins.val)) < 1) { ins.val = nv; break; }
    ins.val = nv;
  }
  somaM = { 1: 0, 2: 0, 3: 0, 4: 0 };
  custos.filter(c => c.on).forEach(c => somaM[c.m] += num(c.val));
  totalCustos = somaM[1] + somaM[2] + somaM[3] + somaM[4];
  obra = Math.max(0, (paraObra - totalCustos) / 1.1);
  const reserva = obra * 0.10;
  const areaMax = obra / m2, areaMaxAcab = obra / m2Acab;
  const alvo = areaMax;
  const obraAcab = obra, obraSinapi = obra;
  const total = terreno + obra + totalCustos + reserva;
  const extraObra = 0;
  const bolso = entradaBolso;
  const momentos = { 1: somaM[1], 2: somaM[2] + reserva, 3: somaM[3], 4: somaM[4] };
  const custoReal = obra + totalCustos + reserva;
  return { terrenoPago, terrenoSaldo: V.temTerreno === 'parc' ? Math.max(0, terreno - terrenoPago) : 0, terrenoQuitado, terrenoUsado, fgtsSubUsado, ufd, ufSel, vizinho, ref, casa, padrao, m2, m2Acab, acabPct, renda, fx, taxa, prazo, parcela, capFin, valor, fin, entrada, entradaBolso, terreno, paraObra, obra, areaMax, areaMaxAcab, alvo, obraSinapi, obraAcab, custos, somaM, totalCustos, reserva, extraObra, momentos, bolso, dinheiro, custoReal, total, sobra: dinheiro - bolso };
}
const mesRef = () => CUB.uf.SP.ref;


/* ---------- INSS da obra de pessoa física (IN RFB 2.021/2021, Sero) ----------
   área equivalente = área × 89% (casa popular até 70 m²: 98%)
   COD = área equivalente × VAU do estado
   RMT = COD × 20% (alvenaria; casa popular 12%)
   base = RMT × fator social (até 100 m² 20%; até 200 40%; até 300 55%; até 400 70%; acima 90%)
   INSS = base × 36,8% (20% patronal + 3% RAT + 5,8% terceiros + 8% segurados) */
const FATOR_SOCIAL = [[100, .20], [200, .40], [300, .55], [400, .70], [Infinity, .90]];
const INSS_ALIQ = 0.368, INSS_PLAN = 0.30;
function inssObra(area, uf) {
  area = Math.max(0, area || 0);
  const vau = (window.VAU && VAU.uf[uf]) || VAU.uf.SP;
  const pop = area <= 70;
  const eq = pop ? 0.98 : 0.89, mo = pop ? 0.12 : 0.20;
  const fs = FATOR_SOCIAL.find(([lim]) => area <= lim)[1];
  const cheio = area * eq * vau * mo * fs * INSS_ALIQ;
  return { cheio, plan: cheio * INSS_PLAN, fs, vau, pop };
}

/* ---------- alerta INSS: degraus do fator social (IN RFB 2.021/2021, art. 26 §1º) ---------- */
const DEGRAUS = [
  { m2: 100, de: 20, para: 40, txt: 'dobra' },
  { m2: 200, de: 40, para: 55, txt: 'sobe cerca de 37%' }
];
function alertaINSS(c, areas) {
  const uf = V.uf || 'SP';
  const lo = Math.min(...areas), hi = Math.max(...areas);
  const d = DEGRAUS.find(g => (hi >= g.m2 - 10 && lo <= g.m2 + 10) || (lo < g.m2 && hi > g.m2));
  if (!d) return '';
  const a = inssObra(d.m2, uf), b = inssObra(d.m2 + 2, uf);
  return `<div class="warn" style="border-left-color:var(--amb);background:var(--amb2)">
    <b>Atenção ao degrau dos ${d.m2} m²: às vezes vale ficar abaixo de ${d.m2} m².</b>
    <table class="sm" style="margin:6px 0">
      <tr><td><b>INSS</b></td><td class="r"><b>Normal</b></td><td class="r"><b>Planejado</b></td></tr>
      <tr><td>Casa de ${d.m2} m²</td><td class="r">${R(a.cheio)}</td><td class="r">${R(a.plan)}</td></tr>
      <tr><td>Casa de ${d.m2 + 2} m²</td><td class="r">${R(b.cheio)}</td><td class="r">${R(b.plan)}</td></tr>
    </table>
    <p class="sm" style="margin:6px 0">São 2 m² a mais e <b>${R(b.cheio - a.cheio)} a mais de INSS</b> (${R(b.plan - a.plan)} com planejamento). Só compensa passar se a casa for crescer bastante.</p>
    <details class="fold mini"><summary>Entenda a regra</summary><p class="sm" style="margin:6px 0">Na obra de pessoa física, o INSS da mão de obra é calculado pela área total da casa. A Receita aplica um fator social por faixa de área: até 100 m² entra 20% da base; de 100 a 200 m², 40%; de 200 a 300 m², 55%. Passou do degrau, o novo percentual vale para a casa inteira.</p>
    <p class="sm mut" style="margin:6px 0">Conta a área total: principal e complementar (varanda e garagem cobertas entram). Cálculo pela regra do Sero com o VAU de ${esc(uf)} de ${VAU.ref}; o valor final sai na aferição feita pelo responsável técnico. Ficou em dúvida? Fale com a nossa equipe antes de fechar o projeto.</p></details>
  </div>`;
}


/* ---------- telas ---------- */
const view = $('#view');
function field(id, label, hint = '', ph = '', type = 'money') {
  const val = V[id] ?? '';
  return `<label class="f" for="${id}">${label}${hint ? `<small>${hint}</small>` : ''}</label>
  <input id="${id}" data-k="${id}" ${type === 'money' ? 'inputmode="decimal"' : 'type="text"'} placeholder="${ph}" value="${esc(val)}">`;
}
function radios(id, items) {
  return `<div class="opts">${items.map(([v, t, s]) => `<label class="opt ${V[id] === v ? 'on' : ''}"><input type="radio" name="${id}" data-k="${id}" value="${v}" ${V[id] === v ? 'checked' : ''}><span><b>${t}</b>${s ? `<span class="mut sm">${s}</span>` : ''}</span></label>`).join('')}</div>`;
}
function bind(rerender) {
  view.querySelectorAll('[data-k]').forEach(el => {
    const ev = el.type === 'radio' || el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input';
    el.addEventListener(ev, () => {
      const k = el.dataset.k;
      V[k] = el.type === 'checkbox' ? el.checked : el.value;
      save();
      if (k === 'renda' && $('#enq')) $('#enq').innerHTML = enquadra();
      if (rerender && ev === 'change') rerender();
    });
  });
}

const STEPS = [
  { t: 'Onde você vai construir?', r: () => `
    <label class="f">Estado<small>O custo do m² (CUB do Sinduscon) muda de estado para estado.</small></label>
    <select data-k="uf">${Object.entries(CUB.uf).sort((a, b) => a[1].nome.localeCompare(b[1].nome)).map(([k, u]) => `<option value="${k}" ${V.uf === k ? 'selected' : ''}>${u.nome}</option>`).join('')}</select>
    ${field('cidade', 'Cidade', '', 'Ex.: Angatuba', 'text')}` },
  { t: 'Renda e família', r: () => `
    ${field('renda', 'Renda bruta mensal da família (R$)', 'Some a renda de quem vai entrar no financiamento.', 'Ex.: 6.000')}
    ${field('idade', 'Idade de quem é mais velho', 'O prazo do financiamento depende da idade.', 'Ex.: 32')}
    <label class="f">É o primeiro imóvel de vocês?<small>Sem casa própria, sem financiamento habitacional ativo e sem benefício habitacional antes.</small></label>${radios('primeiro', [['sim', 'Sim'], ['nao', 'Não']])}
    <label class="f">Alguém da família tem 3 anos ou mais de FGTS?<small>Somando os períodos de carteira assinada.</small></label>${radios('fgts3', [['sim', 'Sim'], ['nao', 'Não'], ['nsei', 'Não sei']])}
    <div id="enq">${enquadra()}</div>` },
  { t: 'Dinheiro disponível', r: () => `
    ${field('fgts', 'FGTS disponível (R$)', 'Pode ajudar na entrada.', '0')}
    ${field('dinheiro', 'Dinheiro guardado (R$)', 'O que você tem para entrada e custos à parte.', '0')}
    ${field('subsidio', 'Subsídio (R$)', 'Se não sabe, deixe 0. O banco confirma na análise.', '0')}` },
  { t: 'Terreno', r: () => `
    <label class="f">Você já tem o terreno?</label>${radios('temTerreno', [['sim', 'Sim, já é meu, quitado e no meu nome', 'Pode entrar como parte da entrada do financiamento.'], ['parc', 'Tenho, mas ainda estou pagando', 'O que você já pagou conta como entrada, e a Caixa quita o saldo dentro do financiamento.'], ['nao', 'Ainda vou comprar', 'A entrada sai do seu bolso, do FGTS ou do subsídio.']])}
    ${field('terreno', 'Valor do terreno (R$)', V.temTerreno === 'parc' ? 'O valor cheio do lote, como entra na simulação. Ele é descontado do valor do imóvel: o que sobra é só para a construção.' : 'O que ele vale hoje, ou o preço do que pretende comprar. Ele é descontado do valor do imóvel: o que sobra é só para a construção.', 'Ex.: 100.000')}
    ${V.temTerreno === 'parc' ? `${field('terrenoPago', 'Quanto você já pagou do lote (R$)', 'Esse valor conta como entrada. O saldo que falta a Caixa quita dentro do financiamento.', 'Ex.: 60.000')}
    <div class="warn"><b>Regra: o lote não pode estar alienado.</b> Se o lote está financiado com ele mesmo como garantia (alienação fiduciária), não dá para construir nele pelo financiamento. Com loteadora ou contrato direto, sem alienação, a Caixa entra com a quitação e considera o que você pagou como entrada. Na simulação, o terreno entra sempre pelo valor cheio do lote.</div>` : ''}
    <div class="note"><b>Terreno como entrada:</b> vale o terreno inteiro quando ele já é seu, quitado e registrado no seu nome; se ainda está pagando, vale o que você já pagou, desde que o lote não esteja alienado (aula sobre entrada). O banco confirma o valor na avaliação, e a simulação na Caixa continua necessária.</div>` },
  { t: 'Valor do imóvel', r: () => {
    const c = calc();
    return `<p class="mut">O valor do imóvel é terreno + casa pronta. Daqui sai quanto sobra para construir.</p>
    ${radios('modo', [['renda', 'Calcular pela minha renda', 'Estimativa: parcela de até 30% da renda.'], ['valor', 'Já tenho um valor', 'Avaliação, proposta ou simulação que você já fez.']])}
    ${V.modo === 'valor' ? field('valorImovel', 'Valor do imóvel (R$)', '', 'Ex.: 350.000') : `
      ${enquadra(true)}
      <div class="card"><b>Parcela de até ${R(c.parcela)}</b> (30% da renda) · ${c.prazo} meses<br><span class="sm mut">Financiamento estimado: ${R(c.capFin)}</span></div>`}
    ${V.modo === 'valor' && c.fx.teto && num(V.valorImovel) > c.fx.teto ? `<div class="warn">Esse valor passa do teto da sua faixa (${R(c.fx.teto)}).</div>` : ''}` }
  },
  { t: 'Que casa você quer?', r: () => {
    const u = CUB.uf[V.uf], viz = VIZINHO[V.uf], base = u.v['R1-N'] == null && viz ? CUB.uf[viz] : u;
    const c = calc();
    const area = k => c.obra / base.v[k];
    return `<p class="mut sm">Projetos-padrão do CUB (NBR 12.721), calculados todo mês pelo Sinduscon do estado. Referência ${base.ref}${base !== u ? `, usando ${base.nome} porque ${u.nome} não publica CUB` : ''}.</p>
    ${radios('padrao', Object.entries(PADROES).map(([k, p]) => [k, `${p.nome} · até ${N(area(k))} m²`, `${R(base.v[k])}/m². Referência do CUB: ${p.desc}`]))}
    <div class="card navy"><small class="mut">Com ${R(c.obra)} para a obra (imóvel − terreno − custos à parte de referência − reserva), no ${PADROES[V.padrao].nome}, você constrói até</small><div class="big">${N(area(V.padrao))} m²</div><p class="mut sm">É o ponto de partida da sua viabilidade. Os ajustes de planta e tamanho vêm depois, com o projetista.</p></div>
    ${alertaINSS(c, [area(V.padrao)])}
    <label class="opt ${V.peDireito ? 'on' : ''}"><input type="checkbox" data-k="peDireito" ${V.peDireito ? 'checked' : ''}><span><b>Pé-direito alto</b></span></label>
    <div style="height:8px"></div>
    <label class="opt ${V.fachada ? 'on' : ''}"><input type="checkbox" data-k="fachada" ${V.fachada ? 'checked' : ''}><span><b>Fachada diferenciada</b></span></label>
    ${(V.peDireito || V.fachada) ? '<div class="warn"><b>Isso tem custo a mais.</b> O CUB calcula a casa-padrão. Pé-direito alto e fachada diferenciada precisam ser avaliados à parte no orçamento do seu construtor.</div>' : ''}`; }
  },
  { t: 'Custos à parte', r: () => {
    const c = calc();
    return `<div class="note"><b>Valores de referência das obras do autor</b>, só para você ter a base. Confirme cada um no seu orçamento. <span class="pill">EXEMPLO</span> enquanto a referência oficial não chega.</div>
    ${[1, 2, 3, 4].map(m => `<div class="card"><h3>${MOMENTOS[m]}</h3>${c.custos.filter(x => x.m === m).map(x => `
      <div class="cost"><input type="checkbox" data-c="${x.id}" data-f="on" ${x.on ? 'checked' : ''}>
      <div class="n">${x.nome}${x.opc ? ' <span class="pill blue">opcional</span>' : ''}${x.obs ? `<small>${x.obs}</small>` : ''}</div>
      ${x.id === 'itbi' ? `<div class="rv"><select data-c="itbi" data-f="pct">${[2, 3, 4].map(v => `<option value="${v}" ${x.pct == v ? "selected" : ""}>${v}%</option>`).join('')}</select><small class="mut">do terreno: ${R(x.val)}</small></div>`
        : x.id === 'inss' ? `<div class="rv"><b>${R(x.val)}</b><small class="mut">casa de ${N(x.area)} m²</small></div>`
        : `<input type="number" inputmode="decimal" data-c="${x.id}" data-f="val" value="${x.val}">`}</div>
      ${x.id === 'inss' ? `<div class="note sm" style="margin:0 0 8px">Sua casa de ${N(x.area)} m² em ${esc(V.uf || 'SP')}: <b>INSS normal ${R(x.calc.cheio)}</b>${x.calc.pop ? ' (regra de casa popular, até 70 m²)' : ''}. Com planejamento tributário, cerca de <b>${R(x.calc.plan)}</b>.</div>
      <label class="opt ${x.plan ? 'on' : ''}" style="margin:0 0 8px"><input type="checkbox" data-c="inss" data-f="plan" ${x.plan ? 'checked' : ''}><span><b>Vou fazer planejamento tributário</b><span class="mut sm">Referência de mercado: paga cerca de 30% do INSS normal (${R(x.calc.plan)} em vez de ${R(x.calc.cheio)}). Quem conduz é o responsável técnico.</span></span></label>` : ''}`).join('')}</div>`).join('')}
    <p class="sm mut">Itens opcionais começam desmarcados: marque só o que vai fazer.</p>${CUB_INFO}` }
  },
  { t: 'Antes do resultado', r: () => `
    <div class="card amb"><h3>Quem mais decide o custo da obra é você.</h3>
    <p>Dá para construir dentro do custo do CUB, mas cada decisão de acabamento muda a conta.</p>
    <p>Duas casas de 100 m² podem custar R$ 3.000/m² e R$ 3.500/m². São R$ 50 mil de diferença só por escolhas de piso, louças, portas e janelas, telhado e fachada.</p>
    <p>Os valores deste app são referência. O orçamento final é o do seu construtor.</p></div>
    <label class="opt ${V.ciente ? 'on' : ''}"><input type="checkbox" id="ciente" ${V.ciente ? 'checked' : ''}><span><b>Li e entendi</b><span class="mut sm">Os números são estimativas e dependem das minhas decisões.</span></span></label>` }
];

function rViab() {
  if (S.step >= STEPS.length) return rResultado();
  const st = STEPS[S.step];
  view.innerHTML = `<div class="prog">${STEPS.map((_, i) => `<span class="${i < S.step ? 'on' : i === S.step ? 'cur' : ''}"></span>`).join('')}</div>
    <div class="stephead"><div class="eyebrow">Passo ${S.step + 1} de ${STEPS.length} · Viabilidade</div><h1>${st.t}</h1></div>${st.r()}
    <div class="stack noprint" style="margin-top:18px"><button class="btn" id="next">${S.step === STEPS.length - 1 ? 'Ver meu resultado' : 'Continuar'}</button>
    ${S.step > 0 ? '<button class="btn ghost" id="back">← Voltar</button>' : ''}</div>`;
  bind(rViab);
  view.querySelectorAll('[data-c]').forEach(el => el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', () => {
    const o = V.custos[el.dataset.c] ||= {};
    o[el.dataset.f] = el.type === 'checkbox' ? el.checked : num(el.value);
    save();
    if (el.dataset.f === 'pct' || el.dataset.f === 'plan') { const y = scrollY; rViab(); scrollTo(0, y); }
  }));
  const ci = $('#ciente'); if (ci) ci.onchange = () => { V.ciente = ci.checked ? new Date().toISOString() : null; save(); rViab(); };
  $('#next').onclick = () => {
    if (S.step === 1 && !num(V.renda)) return alertBox('Informe a renda bruta da família.');
    if (S.step === STEPS.length - 1 && !V.ciente) return alertBox('Marque "Li e entendi" para ver o resultado.');
    S.step++; save(); rViab(); scrollTo(0, 0);
  };
  const b = $('#back'); if (b) b.onclick = () => { S.step--; save(); rViab(); scrollTo(0, 0); };
}
function alertBox(msg) { let w = $('#msg'); if (!w) { w = document.createElement('div'); w.id = 'msg'; w.className = 'warn'; $('#next').before(w); } w.textContent = msg; }

function rResultado() {
  const c = calc();
  const cod = c.casa.nome.match(/\((.*)\)/)[1];
  view.innerHTML = `
  <div class="stephead"><div class="eyebrow">Sua viabilidade${primeiroNome() ? ` · ${esc(primeiroNome())}` : ''}</div><h1>Seu resultado</h1>
  <p class="sm mut" style="margin:.4em 0 0">${esc(V.cidade || c.ufSel.nome)} · CUB ${c.ref}${c.vizinho ? ` (${c.ufd.nome})` : ''} · ${c.casa.nome}</p></div>
  <div class="card navy">
    <small class="mut">Com um imóvel de ${R(c.valor)}, terreno incluído, sua casa pode ter até</small>
    <div class="big">${N(c.areaMaxAcab)} m²</div>
    <p class="mut sm">no ${c.casa.nome}${c.acabPct ? `, com +${c.acabPct}% de acabamento` : ''}. Ponto de partida da viabilidade: os ajustes de planta e tamanho vêm com o projetista.</p>
  </div>
  ${c.vizinho ? `<div class="note">${c.ufSel.nome} não publica CUB: usamos o de ${c.ufd.nome} como referência.</div>` : ''}
  ${(V.peDireito || V.fachada) ? '<div class="warn"><b>Pé-direito alto ou fachada diferenciada:</b> esse custo a mais não está no CUB e precisa ser avaliado no orçamento do construtor.</div>' : ''}

  ${(() => {
    const parts = [['Terreno', c.terreno, '#6E7F99'], ['Obra da casa', c.obra, '#E8A33D'], ['Custos à parte', c.totalCustos, '#14243A'], ['Reserva', c.reserva, '#9FD5BC']];
    const tot = parts.reduce((t, p) => t + p[1], 0) || 1;
    return `<div class="card"><h2>Para onde vai o dinheiro</h2><p class="sm mut">Os ${R(c.valor)} do imóvel, divididos.</p>
      <div class="stk">${parts.map(([n, v, col]) => `<i style="width:${v / tot * 100}%;background:${col}" title="${n}"></i>`).join('')}</div>
      <div class="leg">${parts.map(([n, v, col]) => `<div><span style="background:${col}"></span><div><small>${n}</small><b>${R(v)}</b><em>${N(v / tot * 100)}%</em></div></div>`).join('')}</div></div>`;
  })()}

  <div class="card">
    <h2>A conta do seu imóvel</h2>
    <p class="mut sm">Tudo cabe dentro do valor do imóvel.</p>
    <table>
      <tr><td><b>Valor do imóvel</b></td><td class="r"><b>${R(c.valor)}</b></td></tr>
      <tr><td>− Terreno</td><td class="r">${R(c.terreno)}</td></tr>
      <tr><td>− Custos à parte (o que o CUB não inclui)</td><td class="r">${R(c.totalCustos)}</td></tr>
      <tr><td>− Reserva de 10% da obra</td><td class="r">${R(c.reserva)}</td></tr>
      <tr><td><b>= Obra da casa (CUB)</b></td><td class="r"><b>${R(c.obra)}</b></td></tr>
      <tr><td>÷ CUB ${esc(cod)}${c.acabPct ? ` + ${c.acabPct}%` : ''}</td><td class="r">${R(c.m2Acab)}/m²</td></tr>
      <tr><td><b>= Área da casa</b></td><td class="r"><b>${N(c.areaMaxAcab)} m²</b></td></tr>
    </table>
  </div>

  <div class="card">
    <h2>Sua casa em 4 realidades</h2>
    <p class="mut sm">A conta acima é a mais segura. Com uma boa gestão, o dinheiro que estava guardado vira casa maior ou economia. Em todas, o total fica dentro dos ${R(c.valor)}.</p>
    ${(() => {
      const m = c.m2Acab, base = c.areaMaxAcab;
      const cen = [
        ['Segura', 'Com custos à parte e reserva', c.obra, 0],
        ['Sem usar a reserva', 'Não houve imprevisto e a reserva vai para a obra', c.obra + c.reserva, c.reserva],
        ['Com boa gestão', 'Os custos à parte couberam no orçamento da obra', (c.paraObra) / 1.1, c.totalCustos],
        ['Melhor cenário', 'Boa gestão e sem usar a reserva', c.paraObra, c.totalCustos + c.reserva]
      ];
      const ins = c.custos.find(x => x.id === 'inss'), uf = V.uf || 'SP';
      const pago = a => { const q = inssObra(a, uf); return ins.on ? (ins.plan ? q.plan : q.cheio) : 0; };
      const pago0 = pago(base);
      return cen.map(([t, d, obra, eco], i) => {
        /* casa maior pode pagar mais INSS: a diferença sai da obra */
        const bruto = obra / m;
        let a = bruto, extra = 0, teto = '';
        /* resolve dentro da mesma faixa do fator social (sem pular de faixa a cada volta) */
        const faixa = x => FATOR_SOCIAL.findIndex(([lim]) => x <= lim);
        const fx0 = faixa(bruto);
        for (let k = 0; k < 8; k++) { extra = Math.max(0, pago(Math.max(a, fx0 ? FATOR_SOCIAL[fx0 - 1][0] + 0.01 : 0)) - pago0); a = (obra - extra) / m; }
        if (base <= 100 && bruto > 100 && a < 105) {
          /* passar dos 100 m² daria poucos metros e dobraria o INSS: melhor parar nos 100 m² */
          const ext100 = Math.max(0, pago(Math.min(100, bruto)) - pago0);
          const sobra = obra - Math.min(100, bruto) * m - ext100;
          a = Math.min(100, bruto); extra = ext100;
          teto = `Parou nos 100 m² para não dobrar o INSS${sobra > 1 ? ` e ainda sobram ${R(sobra)}` : ''}. `;
        }
        const q = inssObra(a, uf);
        const topo = Math.max(...cen.map(x => x[2])) / m;
        return `<div class="scn ${i ? '' : 'first'}"><div class="h"><span class="pill ${i ? 'ok' : 'blue'}">${i ? `Cenário ${i + 1}` : 'Base segura'}</span><div class="m">${N(a)} m²</div></div><div class="n"><b>${t}</b><small>${d}</small>${i ? `<small class="g">+${N(a - base)} m² ou você economiza ${R(eco)}</small>` : ''}<small>${teto}INSS da obra: ${R(q.cheio)} · com planejamento ${R(q.plan)}${extra > 1 ? ` (a casa maior paga ${R(extra)} a mais, já descontado)` : ''}</small><div class="bar"><i style="width:${Math.min(100, a / topo * 100)}%"></i></div></div></div>`; }).join('');
    })()}
    <p class="sm" style="margin-top:10px"><b>O que são os custos à parte?</b> São gastos que o CUB não cobre, como fundação, projetos, taxas da prefeitura e do cartório, juros durante a obra e água e luz provisórias. Muitos são obrigatórios; outros dá para reduzir negociando e acompanhando bem a obra.</p>
    ${alertaINSS(c, [c.obra, c.obra + c.reserva, c.paraObra / 1.1, c.paraObra].map(o => o / c.m2Acab))}
  </div>

  <div class="card amb">
    <h2>Resumo</h2>
    <table>
      <tr><td>Terreno</td><td class="r">${R(c.terreno)}</td></tr>
      <tr><td>Obra da casa de ${N(c.areaMaxAcab)} m²</td><td class="r">${R(c.obra)}</td></tr>
      <tr><td>Custos à parte</td><td class="r">${R(c.totalCustos)}</td></tr>
      <tr><td>Reserva para imprevistos</td><td class="r">${R(c.reserva)}</td></tr>
      <tr class="tot"><td>Total do imóvel</td><td class="r">${R(c.total)}</td></tr>
    </table>
    <p class="sm" style="margin-top:8px">Só a construção, sem o terreno: <b>${R(c.custoReal)}</b>. O imóvel fecha em ${R(c.total)}, dentro dos ${R(c.valor)}.</p>
  </div>

  <div class="card">
    <h2>E se eu subir o acabamento?</h2>
    <p class="mut sm">Com o mesmo dinheiro, acabamento melhor = casa menor. Percentuais de referência.</p>
    <p class="sm">No CUB: <b>${N(c.areaMax)} m²</b>${c.acabPct ? ` · com o seu acabamento: <b>${N(c.areaMaxAcab)} m²</b>` : ''} · tudo caprichado: <b>${N(c.obra / (c.m2 * (1 + ACAB_MAX / 100)))} m²</b></p>
    ${ACAB.map(a => `<div style="margin:10px 0"><b class="sm">${a.nome}</b><div class="seg">${['Como no CUB', 'Melhor', 'Caprichado'].map((t, i) => `<button data-a="${a.id}" data-i="${i}" class="${(V.acab[a.id] || 0) === i ? 'on' : ''}">${t}${i ? ` +${a.p[i]}%` : ''}</button>`).join('')}</div></div>`).join('')}
  </div>

  <div class="card">
    <h2>Quando cada custo à parte acontece</h2>
    <div class="tl">${[1, 2, 3, 4].map(m => `<div><b>${MOMENTOS[m]}</b> · ${R(c.momentos[m])}${m === 2 ? `<br><span class="sm mut">Inclui a reserva de ${R(c.reserva)}</span>` : ''}</div>`).join('')}</div>
  </div>

  <div class="card">
    <h2>De onde sai o dinheiro</h2>
    <table>
    <tr><td>Valor do imóvel</td><td class="r">${R(c.valor)}</td></tr>
    <tr><td>Financiamento estimado (a Caixa paga)</td><td class="r">${R(c.fin)}</td></tr>
    <tr class="tot"><td>Entrada necessária</td><td class="r">${R(c.entrada)}</td></tr>
    <tr><td colspan="2" class="sm mut" style="padding-top:14px;border-bottom:0"><b>A entrada é paga com:</b></td></tr>
    <tr><td>Terreno<br><small class="mut">${c.terrenoQuitado ? 'Seu terreno é quitado e está no seu nome' : V.temTerreno === 'parc' ? `Você já pagou ${R(c.terrenoPago)}; a Caixa quita o saldo de ${R(c.terrenoSaldo)} no financiamento` : 'Não conta: o terreno ainda vai ser comprado'}</small></td><td class="r" style="color:var(--ok)">${R(c.terrenoUsado)}</td></tr>
    <tr><td>FGTS e subsídio</td><td class="r" style="color:var(--ok)">${R(c.fgtsSubUsado)}</td></tr>
    <tr class="tot"><td>Falta pagar do seu bolso</td><td class="r">${R(c.bolso)}</td></tr>
    <tr><td>Dinheiro guardado (você informou)</td><td class="r">${R(c.dinheiro)}</td></tr>
    <tr><td><b>${c.sobra >= 0 ? 'Ainda sobra' : 'Falta juntar'}</b></td><td class="r" style="color:${c.sobra >= 0 ? 'var(--ok)' : 'var(--bad)'}"><b>${R(Math.abs(c.sobra))}</b></td></tr></table>
    <p class="sm mut" style="margin-top:8px">Viabilidade não substitui a simulação: o valor do financiamento, a entrada e o uso do terreno são confirmados na simulação e na avaliação da Caixa.${c.terrenoQuitado ? '' : V.temTerreno === 'parc' ? ' Lote ainda sendo pago: só vale se ele não estiver alienado. O terreno entra pelo valor cheio do lote, e o saldo é quitado dentro do financiamento.' : ' Comprando o terreno junto com a construção, ele entra no valor do imóvel e a entrada sai do bolso, do FGTS ou do subsídio.'}</p>
  </div>

  ${CUB_INFO}
  <div class="card amb sm"><b>Quem mais decide o custo da obra é você.</b> Estes números são referência: o CUB calcula a casa-padrão, e os custos à parte vêm das obras do autor. Confirme tudo com o seu construtor e na simulação da Caixa. Ciente em ${new Date(V.ciente).toLocaleDateString('pt-BR')}.</div>

  <div class="stack noprint">
    <div class="card navy"><div class="eyebrow">E agora?</div><h2 style="color:#fff;margin:4px 0 6px">Saiba quanto material a sua casa vai precisar</h2><p class="mut sm">Tijolo, areia, pedra, ferro, telha… O app monta a lista da sua casa, etapa por etapa, para você cotar nas lojas.</p><a class="btn" href="#/obra" onclick="S.g && (S.g.tab = 'casa'); save()">Gerar a lista de material</a></div>
    <button class="btn sec" onclick="print()">Salvar em PDF</button>
    <button class="btn ghost" id="refazer">Refazer a viabilidade</button>
  </div>`;
  view.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { V.acab[b.dataset.a] = +b.dataset.i; save(); const y = scrollY; rResultado(); scrollTo(0, y); });
  $('#refazer').onclick = () => { S.step = 0; save(); rViab(); scrollTo(0, 0); };
}

/* ---------- Minha obra: sua casa → quantitativo → preços → orçamento ---------- */
const FIG_PD = `<svg class="fig" viewBox="0 0 320 150" fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#14243A" stroke-width="2.5"><path d="M20 130h120M20 130V52M140 130V52M14 52h132"/><path d="M180 130h120M180 130V36M300 130V36M174 36h132"/></g><g fill="#E8A33D"><circle cx="70" cy="80" r="6"/><rect x="64" y="88" width="12" height="26" rx="5"/><rect x="65" y="112" width="4" height="18" rx="2"/><rect x="71" y="112" width="4" height="18" rx="2"/><circle cx="230" cy="80" r="6"/><rect x="224" y="88" width="12" height="26" rx="5"/><rect x="225" y="112" width="4" height="18" rx="2"/><rect x="231" y="112" width="4" height="18" rx="2"/></g><g stroke="#8A93A3" stroke-width="1.2"><path d="M118 52v78M114 52h8M114 130h8"/><path d="M278 36v94M274 36h8M274 130h8"/></g><g font-family="Inter" font-size="11" font-weight="700" fill="#14243A"><text x="88" y="95">2,80 m</text><text x="248" y="88">3,20 m</text><text x="40" y="146" font-weight="600" fill="#5B6576">Comum</text><text x="210" y="146" font-weight="600" fill="#5B6576">Alto</text></g></svg>`;
const FIG_COB = `<svg class="fig" viewBox="0 0 320 140" fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#14243A" stroke-width="2.5"><path d="M10 120h140"/><path d="M26 120V66h108v54"/><path d="M14 68 80 30l66 38" stroke="#E8A33D" stroke-width="4"/><rect x="66" y="88" width="20" height="32"/><rect x="38" y="80" width="18" height="14"/><rect x="104" y="80" width="18" height="14"/></g><g stroke="#14243A" stroke-width="2.5"><path d="M170 120h140"/><path d="M186 120V50h108v70"/><path d="M186 62h108" stroke="#8A93A3" stroke-dasharray="4 4"/><path d="M190 58 290 52" stroke="#E8A33D" stroke-width="3" stroke-dasharray="2 5"/><rect x="226" y="88" width="20" height="32"/><rect x="198" y="80" width="18" height="14"/><rect x="264" y="80" width="18" height="14"/></g><g font-family="Inter" font-size="11" font-weight="600" fill="#5B6576"><text x="38" y="136">Telhado aparente</text><text x="208" y="136">Platibanda</text></g></svg>`;
const GT = [['casa', 'Sua casa'], ['quant', 'Quantitativo'], ['precos', 'Preços'], ['orc', 'Orçamento'], ['cron', 'Cronograma']];
function gDef(c) {
  S.g ||= {};
  const g = S.g;
  if (!g.area) g.area = Math.max(30, Math.round(c.alvo));
  g.quartos ||= String(Math.min(QUANT.maxQuartos(num(g.area)), c.alvo < 70 ? 2 : 3)); g.suite ||= 'nao'; g.compacta ||= 'nao'; g.fach ||= 'eco';
  g.forro ||= 'laje'; g.fund ||= 'broca'; g.pd ||= '2.7'; g.cob ||= 'aparente'; g.telha ||= 'ceramica'; g.planta ||= 'nao'; g.tab ||= 'casa';
  S.pr ||= {};
  return g;
}
function gRadios(k, items) {
  return `<div class="opts g2">${items.map(([v, t, sub]) => `<label class="opt ${String(S.g[k]) === v ? 'on' : ''}"><input type="radio" name="g_${k}" data-g="${k}" value="${v}" ${String(S.g[k]) === v ? 'checked' : ''}><span><b>${t}</b>${sub ? `<span class="mut sm">${sub}</span>` : ''}</span></label>`).join('')}</div>`;
}
function moRef(c) { return Math.round(c.m2 * (QUANT.MO_PCT[V.padrao] || 0.55)); }
function gOrc(m, c) { return QUANT.orcar(m, Object.fromEntries(Object.entries(S.pr).map(([k, v]) => [k, numP(v)])), numP(S.pr.mo) > 0 ? 0 : moRef(c)); }
function pdMsg(h) {
  const [c, t] = h <= 2.75 ? ['ok2', '<b>Padrão: 2,70 m.</b> É o mais comum e o mais econômico.'] : h < 3.95 ? ['warn', `<b>Pé-direito alto: ${N(h, 2)} m.</b> Deixa a casa mais arejada, mas encarece.`] : h < 4.45 ? ['ok2', `<b>${N(h, 2)} m: adequado</b> para um pé-direito duplo na sala, com laje ou forro bem resolvidos.`] : ['warn', `<b>${N(h, 2)} m: melhor avaliar com um arquiteto.</b> Altura assim pede estudo de estrutura, ventilação e fachada.`];
  return `<div class="${c === 'ok2' ? 'note' : 'warn'} sm">${t}</div>`;
}
function figPD(h) {
  const k = 22, base = 140, top = base - h * k, x0 = 40, x1 = 170;
  return `<svg class="fig" viewBox="0 0 260 150" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect x="${x0}" y="${top}" width="${x1 - x0}" height="${h * k}" fill="#FFF6E5"/><g stroke="#14243A" stroke-width="2.5"><path d="M20 ${base}h170M${x0} ${base}V${top}M${x1} ${base}V${top}M${x0 - 8} ${top}h${x1 - x0 + 16}"/></g><g stroke="#14243A" stroke-width="2"><circle cx="78" cy="${base - 37}" r="4"/><path d="M78 ${base - 33}v14M78 ${base - 19}l-5 13M78 ${base - 19}l5 13M71 ${base - 28}h14"/></g><g stroke="#E8A33D" stroke-width="1.6"><path d="M200 ${base}V${top}M195 ${base}h10M195 ${top}h10"/></g><text x="208" y="${(base + top) / 2 + 4}" font-family="Inter" font-size="13" font-weight="700" fill="#8A5A12">${N(h, 2)} m</text><text x="78" y="${base + 0}" font-size="0">.</text></svg>`;
}
function durTxt(d) { if (d < 10) return `${d} dias`; const w = Math.round(d / 5 * 2) / 2; return `${String(w).replace('.', ',')} semana${w > 1 ? 's' : ''}`; }
function mesTxt(dia, k) { const i = Math.min(k.mes.length - 1, Math.floor(dia / k.DM)); return `${k.mes[i].nome} (mês ${i + 1})`; }
function gParams(pd) { const g = S.g; return { area: num(g.area), compacta: g.compacta === 'sim', quartos: +g.quartos, suite: g.suite === 'sim', forro: g.forro, fund: g.fund, pd: pd || +g.pd, cob: g.cob, telha: g.telha, planta: g.planta === 'sim' ? { pe: num(g.pPe), li: num(g.pLi), jan: num(g.pJan) } : (g.plUse ? (p => p && { pe: p.pe, li: p.li, jan: p.jan })(gPlanta(+g.plUse)) : null), ...(g.plUse && g.planta !== 'sim' ? (u => u ? { area: u.A || num(g.area), ...(u.proj ? { quartos: u.q, suite: u.s } : {}) } : {})(gPlanta(+g.plUse)) : {}) }; }
function gLote() { const g = S.g, tf = num(g.tf), tp = num(g.tp); return tf >= 5 && tf * tp >= 125 ? { tf, tp, bw: tf - 1.5, bd: tp - 6.5 } : null; }
function gOpcoes() { const g = S.g, L = gLote(); if (!L) return []; const A = Math.min(num(g.area), L.bw * L.bd), q = +g.quartos, su = g.suite === 'sim';
  const pr = window.PROJETOS ? PROJETOS.cabem(L.tf, L.tp, A, q, su) : [];
  return [...pr.slice(0, 1).map(p => ({ t: 'proj', p })), { t: 'gen', k: 1 }, { t: 'gen', k: 2 }, ...pr.slice(1, 3).map(p => ({ t: 'proj', p }))]; }
function gPlanta(op) { const g = S.g, L = gLote(); if (!L) return null; const o = gOpcoes()[op - 1]; if (!o) return null;
  if (o.t === 'proj') { const p = o.p, W = Math.max(3.3, Math.min(p.f - 1.5, 7)), D = p.A / W; return { proj: p, nome: `Projeto ESANTOS nº ${p.n}`, W, D, A: p.A, q: p.q, s: p.s, pe: Math.round(2 * (W + D) * 1.15 * 100) / 100 }; }
  const A = Math.min(num(g.area), L.bw * L.bd); return PLANTA.gerar(A, +g.quartos, g.suite === 'sim', L.bw, L.bd, o.k, g.compacta === 'sim'); }
function peDiff(c) { const base = gParams(); const a = QUANT.orcar(QUANT.modelo({ ...base, pd: 2.7 }), {}, 0), b = QUANT.orcar(QUANT.modelo({ ...base }), {}, 0); return b.mat - a.mat; }
function gModelo() { return QUANT.modelo(gParams()); }
const numP = v => { const t = String(v ?? '').trim(); if (!t) return 0; if (t.includes(',')) return num(t); const n = /^\d+\.\d{1,2}$/.test(t) ? parseFloat(t) : num(t); return isFinite(n) ? n : 0; };
const QN = (x, un) => { const n = /un|cj|pontos|saco|lata|unidade|banheiro|conjunto|ponto/.test(un) ? Math.ceil(x - 1e-9) : x; return N(n, n === Math.round(n) ? 0 : 1); };
function listaPDF(m) {
  const us = QUANT.usados(m).filter(i => i.id !== 'mo');
  const w = window.open('', '_blank'); if (!w) return;
  w.document.write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Lista de materiais · ${esc(V.cidade || 'minha obra')}</title><meta name="viewport" content="width=device-width,initial-scale=1">
  <style>body{font:14px/1.45 Inter,Arial,sans-serif;color:#14243A;margin:28px}h1{font:700 22px Arial;margin:0 0 4px}.s{color:#5B6576;margin:0 0 16px}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:8px 6px;border-bottom:1px solid #E6DFD0}th{background:#14243A;color:#fff;font-size:12px}td.q{text-align:right;white-space:nowrap;font-weight:700}td.p{width:110px;border-bottom:1px solid #999}.b{height:4px;width:60px;background:#E8A33D;margin:0 0 14px}.n{font-size:12px;color:#5B6576;margin-top:14px}</style></head><body>
  <h1>Lista de materiais da obra</h1><div class="b"></div><p class="s">Casa de ${N(m.A)} m² · ${S.g.quartos} quartos · ${S.g.banheiros} banheiro(s)${V.cidade ? ' · ' + esc(V.cidade) : ''} · estimativa sem projeto (App do Método)</p>
  <table><tr><th>Material</th><th style="text-align:right">Quantidade</th><th>Preço da loja</th></tr>${us.map(i => `<tr><td>${i.nome}<br><small style="color:#5B6576">${i.dica || ''}</small></td><td class="q">${QN(m.ins[i.id], i.un)} ${i.un}</td><td class="p"></td></tr>`).join('')}</table>
  <p class="n">Peça o preço em 2 ou 3 lojas, com entrega na obra. Pergunte prazo de entrega e desconto à vista. Quantidades estimadas sem projeto: quando o projeto ficar pronto, quem confirma é o responsável técnico.</p>
  <script>setTimeout(()=>print(),400)<\/script></body></html>`);
  w.document.close();
}
function rObra() {
  if (S.step < STEPS.length) {
    view.innerHTML = `<div class="stephead"><div class="eyebrow">Gestão da obra</div><h1>Minha obra</h1></div><div class="card"><p>O quantitativo e o orçamento da sua casa nascem da viabilidade: é ela que diz o tamanho da casa que cabe no seu dinheiro.</p><a class="btn" href="#/viabilidade">Fazer a viabilidade primeiro</a></div>${roadmap()}`;
    return;
  }
  const c = calc(); const g = gDef(c);
  const tabs = `<div class="gseg noprint">${GT.map(([id, t], i) => `<button data-tab="${id}" class="${g.tab === id ? 'on' : ''}"><i>${i + 1}</i>${t}</button>`).join('')}</div>`;
  const head = `<div class="stephead"><div class="eyebrow">Minha obra</div><h1>${{ casa: 'Como é a sua casa', quant: 'Quanto material a sua casa leva', precos: 'Preços da sua cidade', orc: 'Quanto custa a sua casa', cron: 'Quanto tempo e quanto por mês' }[g.tab]}</h1></div>`;
  const aviso = `<div class="warn sm"><b>Estimativa sem projeto.</b> Estes números servem para orçar e planejar, não para executar a obra. Quando os projetos ficarem prontos, quem confirma as quantidades é o responsável técnico.</div>`;
  let body = '';
  if (g.tab === 'casa') {
    const A = num(g.area), mq = QUANT.maxQuartos(A, g.compacta === 'sim'); if (+g.quartos > mq) g.quartos = String(mq);
    const sMin = QUANT.SUITE_MIN[+g.quartos], cabe = A >= sMin; if (!cabe) g.suite = 'nao';
    const plat = g.cob === 'platibanda'; if (plat && g.telha === 'ceramica') g.telha = 'fibro';
    const Q = (n, t, sub, html) => `<div class="card qz"><div class="qn">${n}</div><h3>${t}</h3>${sub ? `<p class="sm mut">${sub}</p>` : ''}${html}</div>`;
    body = `<div class="card navy"><div class="eyebrow">Próximo passo</div><h2 style="color:#fff;margin:4px 0 6px">Saiba quanto material a sua casa vai precisar</h2><p class="mut sm" style="margin:0">Quantos tijolos, quanta areia, quanta pedra, quanto ferro… Como você ainda não tem o projeto, responda algumas perguntas rápidas sobre a casa. Leva 1 minuto.</p></div>
      ${(() => { const tf = num(g.tf) || 0, tp = num(g.tp) || 0, at = tf * tp, ok = tf >= 5 && at >= 125;
        const bw = Math.max(0, tf - 1.5), bd = Math.max(0, tp - 6.5), cabe = bw * bd;
        const pre = [['5x25', '5 × 25'], ['6x25', '6 × 25'], ['8x25', '8 × 25'], ['10x25', '10 × 25'], ['10x30', '10 × 30'], ['12x30', '12 × 30']];
        const sc = tf && tp ? Math.min(240 / tf, 150 / tp) : 1, W = tf * sc, H = tp * sc, ox = (300 - W) / 2, oy = 14;
        const svg = tf && tp ? `<svg class="fig lote" viewBox="0 0 300 ${H + 40}"><rect x="${ox}" y="${oy}" width="${W}" height="${H}" fill="#EAF6EF" stroke="#2F9E68" stroke-width="2" stroke-dasharray="6 4"/>${ok && cabe > 0 ? `<rect x="${ox + 1.5 * sc}" y="${oy + 1.5 * sc}" width="${bw * sc}" height="${bd * sc}" fill="#FBE9C8" stroke="#E8A33D" stroke-width="2"/><text x="${ox + 1.5 * sc + bw * sc / 2}" y="${oy + 1.5 * sc + bd * sc / 2}" text-anchor="middle" font-family="Inter" font-size="11" font-weight="700" fill="#8A5A12">até ${N(cabe)} m²</text>` : ''}<text x="${ox + W / 2}" y="${oy + H + 16}" text-anchor="middle" font-family="Inter" font-size="11" font-weight="700" fill="#14243A">frente ${N(tf, 1)} m · rua</text><text x="${ox + W + 6}" y="${oy + H / 2}" font-family="Inter" font-size="11" font-weight="700" fill="#14243A" transform="rotate(90 ${ox + W + 6} ${oy + H / 2})">fundo ${N(tp, 1)} m</text></svg>` : '';
        return Q(1, 'Seu terreno', 'Escolha uma medida ou digite a do seu terreno (frente × fundo).', gRadios('lote', pre) + `<div class="lt2"><label class="f">Frente (m)<input data-g="tf" inputmode="decimal" value="${esc(g.tf || '')}"></label><label class="f">Fundo (m)<input data-g="tp" inputmode="decimal" value="${esc(g.tp || '')}"></label></div>` + svg +
          (tf && tp ? (ok ? `<div class="note sm">Terreno de ${N(at)} m². Com recuo de 5 m na frente (vaga para um carro sedã), 1,5 m no fundo e 1,5 m numa lateral, cabe uma casa térrea de até <b>${N(cabe)} m²</b> no chão.${num(g.area) > cabe ? ` A área da sua casa (${N(num(g.area))} m²) passa disso: seria sobrado ou casa menor.` : ''} Os recuos mudam de uma prefeitura para outra: confirme no código de obras da sua cidade.</div>` : `<div class="warn sm"><b>Terreno abaixo do mínimo.</b> A Caixa e a maioria das prefeituras pedem pelo menos 5 m de frente e 125 m² (por exemplo, 5 × 25) para aprovar o projeto e emitir o alvará.</div>`) : '')); })()}
      ${Q(2, 'Tamanho da casa', `Veio da sua viabilidade: até ${N(c.alvo)} m².`, `<input id="garea" data-g="area" inputmode="decimal" value="${esc(g.area)}"><small class="sm mut">m² de casa. Se já tem projeto, use a área dele.</small>`)}
      ${Q(3, 'A casa vai ter laje?', 'A laje fica em cima dos cômodos, embaixo do telhado.', gRadios('forro', [['laje', 'Sim, com laje', 'mais resistente e fresca'], ['pvc', 'Não, forro de PVC', 'mais barato']]))}
      ${Q(4, 'Qual a altura do pé-direito?', 'Pé-direito é a altura do chão até o teto. O padrão é 2,70 m. Arraste o nivelador para cima se quiser mais alto.', `<div class="pdbox"><div id="pdfig">${figPD(+g.pd)}</div><div class="pdsl"><b id="pdv">${N(+g.pd, 2)} m</b><input id="pdR" type="range" min="2.7" max="5" step="0.1" value="${+g.pd}" aria-label="Pé-direito"><small>2,70</small></div></div><div id="pdmsg">${pdMsg(+g.pd)}</div>` + (+g.pd > 2.75 ? `<div class="warn sm"><b>Pé-direito acima do padrão encarece a casa.</b> Com a mesma área, sobem a alvenaria, o reboco, a pintura e a estrutura: cerca de ${R(peDiff(c))} a mais só de material, pelos preços de referência.</div>` : ''))}
      ${Q(5, 'Como vai ser o telhado?', 'Na platibanda, uma mureta na frente esconde o telhado.', FIG_COB + gRadios('cob', [['aparente', 'Telhado aparente', 'com beiral'], ['platibanda', 'Platibanda', 'fachada reta, telhado escondido']]))}
      ${Q(6, 'Qual telha?', plat ? 'Com platibanda, o telhado tem pouca inclinação: a telha cerâmica não serve.' : '', gRadios('telha', (plat ? [] : [['ceramica', 'Cerâmica', 'a mais comum']]).concat([['fibro', 'Fibrocimento', 'mais barata, esquenta mais'], ['sanduiche', 'Sanduíche', 'termoacústica, mais cara']])))}
      ${Q(7, 'Quantos quartos?', `Com ${N(A, A % 1 ? 2 : 0)} m², cabem até ${mq} quarto(s)${g.compacta === 'sim' ? ' numa casa compacta' : ' sem a casa ficar apertada'}.`, `<p class="sm" style="margin:6px 0 4px"><b>Você prefere uma casa compacta ou espaçosa?</b></p>${gRadios('compacta', [['nao', 'Espaçosa'], ['sim', 'Compacta']])}<p class="sm mut" style="margin:4px 0 8px">Compacta: ambientes menores para caber mais quartos. Exemplo real: 3 quartos em 69,92 m² num lote 6 × 30, abaixo de 70 m² por causa do INSS. Espaçosa: 2 quartos a partir de 52 m² e 3 quartos a partir de 70 m².</p>` + gRadios('quartos', [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4']].filter(x => +x[0] <= mq)))}
      ${Q(8, 'Um dos quartos é suíte?', cabe ? 'Suíte é o quarto com banheiro próprio.' : '', cabe ? gRadios('suite', [['nao', 'Não'], ['sim', 'Sim, 1 suíte']]) : `<div class="note sm"><b>Aqui não cabe suíte.</b> Com ${g.quartos} quarto(s), a suíte pede pelo menos ${sMin} m²: abaixo disso a casa fica muito pequena.</div>`)}
      ${(() => { const L = gLote(); if (!L) return Q(9, 'Quer uma ideia de planta?', '', `<div class="note sm">Escolha o terreno na pergunta 1 para o app desenhar uma ideia de planta que cabe nele.</div>`);
        const op = +g.plOp || 0;
        if (!op) return Q(9, 'Quer uma ideia de planta?', 'Ainda não tem projeto? O app desenha uma ideia de casa que cabe no seu terreno, com as medidas de cada cômodo.', `<button class="btn" data-plop="1">Trazer uma ideia de planta</button>`);
        const ops = gOpcoes(); if (op > ops.length) { g.plOp = '1'; } const op2 = Math.min(op, ops.length), p = gPlanta(op2), nx = op2 % ops.length + 1;
        const fig = p.proj ? `<div class="pwrap proj"><img src="proj/p${p.proj.n}.png?v=1" alt="Planta do projeto ${p.proj.n}" loading="lazy"></div><div class="note sm"><b>Projeto real da ESANTOS.</b> Lote de ${N(p.proj.f, p.proj.f % 1 ? 2 : 0)} × ${N(p.proj.d, p.proj.d % 1 ? 1 : 0)} m · ${N(p.A, 2)} m² · ${p.q} quarto(s)${p.s ? ' (1 suíte)' : ''} · ${p.proj.b} banheiro(s). É um dos 20 projetos do pacote Minha Casa Minha Vida da ESANTOS.</div>` : `<div class="pwrap hq">${PLANTA.svg(p, L)}</div>${PLANTA.painel(p, L)}${p.cabe === false ? `<div class="warn sm">Esta ideia passa do espaço do terreno com os recuos. Escolha uma casa menor ou fale com o projetista.</div>` : ""}`;
        return Q(9, `Ideia de planta · opção ${op2} de ${ops.length}`, p.proj ? `${p.nome}: cabe no seu terreno.` : `${p.nome}. Casa de ${N(p.W, 2)} × ${N(p.D, 2)} m = <b>${N(p.A)} m²</b>.`, `${fig}
          <p class="sm mut">${p.proj ? 'O quantitativo usa a área e os cômodos deste projeto.' : 'É uma ideia para você ter noção do espaço e calcular o material.'} O projeto da sua casa é feito por um arquiteto ou engenheiro, com as regras da sua prefeitura.</p>
          ${+g.plUse === op2 ? `<div class="note sm"><b>✓ Esta planta está sendo usada</b> no quantitativo, no orçamento e no cronograma.</div>` : `<button class="btn" data-pluse="${op2}">Usar esta planta</button>`}
          <button class="btn sec" data-plop="${nx}" style="margin-top:8px">${nx === 1 ? 'Voltar para a opção 1' : `Gostou? Quer outra opção? Ver opção ${nx}`}</button>
          <div class="fwrap"><h3 style="margin:16px 0 4px">Fachada modelo</h3><p class="sm mut" style="margin:0 0 8px">Como a frente desta casa pode ficar. Escolha o estilo:</p>${gRadios('fach', [['eco', 'Econômica', 'telhado aparente, pintura e esquadria branca'], ['premium', 'Premium', 'platibanda, ripado, pedra e esquadria preta']])}
          ${FACHADA.svg(p, { estilo: g.fach === 'premium' ? 'premium' : 'eco', cob: g.cob, telha: g.telha, pd: g.pd })}
          <p class="sm mut">${g.fach === 'premium' ? 'A premium custa mais: revestimento, platibanda e esquadria preta entram acima do padrão do CUB. O orçamento do app continua no padrão escolhido.' : 'A econômica segue o padrão das casas do Minha Casa Minha Vida e cabe no custo do CUB.'} Fachada ilustrativa: a definitiva sai do projeto.</p></div>`); })()}
      ${Q(10, 'Fundação', 'Se não souber, deixe a mais comum. Quem define é o projeto estrutural.', gRadios('fund', [['broca', 'Estaca broca + baldrame', 'a mais comum no interior'], ['sapata', 'Sapata + baldrame'], ['radier', 'Radier', 'laje no chão']]))}
      ${Q(11, 'Você já tem a planta da casa?', 'Com 3 medidas da planta, o quantitativo fica mais perto do real.', gRadios('planta', [['nao', 'Ainda não'], ['sim', 'Sim, tenho a planta']]) + (g.planta === 'sim' ? `<div class="pl3"><label class="f">Perímetro das paredes de fora (m)<small>a volta da casa, somando as 4 faces</small></label><input data-g="pPe" inputmode="decimal" value="${esc(g.pPe || '')}"><label class="f">Comprimento das paredes de dentro (m)<small>some as paredes internas da planta</small></label><input data-g="pLi" inputmode="decimal" value="${esc(g.pLi || '')}"><label class="f">Área das janelas (m²)<small>largura × altura de cada janela, somadas</small></label><input data-g="pJan" inputmode="decimal" value="${esc(g.pJan || '')}"><p class="sm mut">Campo vazio = o app estima. Ler o PDF da planta direto no app vem numa próxima versão.</p></div>` : ''))}
      <button class="btn" data-go="quant">Gerar a lista de material</button>`;
  } else {
    const m = gModelo();
    if (g.tab === 'quant') {
      const porEt = QUANT.ETAPAS.map(([id, nome]) => [id, nome, m.servicos.filter(s => s.et === id)]).filter(x => x[2].length);
      body = `<div class="card ok2"><b>Pronto!</b> Você acabou de fazer, em segundos, o levantamento de material que pagaria a um engenheiro para fazer. Agora baixe a lista e peça preço nas lojas da sua cidade e nas lojas online.<div class="stack noprint" style="margin-top:10px"><button class="btn" data-pdf>Baixar a lista em PDF</button></div></div>
      ${aviso}
      <div class="card navy"><div class="eyebrow">Confira estas 5 medidas com o seu projeto</div>
        <div class="med">${m.medidas.map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>
        <p class="mut sm" style="margin:8px 0 0">A maior parte da diferença entre orçamentos vem de quantidade errada. Se o seu projeto já existe e alguma medida passa de 10% de diferença, use a do projeto.</p></div>
      <div class="card"><h2>Serviços por etapa</h2>${porEt.map(([id, nome, sv]) => `<details class="fold et"><summary><span><b>${id}</b> ${nome}</span><span class="pill">${sv.length}</span></summary>${sv.map(s => `<div class="qrow"><div class="n">${s.nome}<small>${s.mem}</small></div><b>${QN(s.q, s.un)} <span>${s.un}</span></b><span class="pill es">ESTIMADO</span></div>`).join('')}</details>`).join('')}</div>
      <div class="card"><h2>Lista de materiais</h2><p class="sm mut">É esta lista que você leva para a loja pedir preço.</p>${QUANT.usados(m).filter(i => i.id !== 'mo').map(i => `<div class="qrow"><div class="n">${i.nome}</div><b>${QN(m.ins[i.id], i.un)} <span>${i.un}</span></b></div>`).join('')}
      <div class="stack noprint" style="margin-top:12px"><button class="btn sec" data-pdf>Baixar a lista em PDF</button><button class="btn sec" id="cotar">Mandar a lista no WhatsApp da loja</button></div></div>
      <div class="card amb"><h3>Mas ainda não acabou</h3><p class="sm">Quer saber quanto a sua obra deve custar? O app monta um orçamento de referência com preços de lojas online. É uma estimativa: o custo real da sua obra só sai com o projeto definido e os preços da sua cidade.</p><button class="btn" data-go="orc">Gerar o orçamento de referência</button><button class="btn ghost" data-go="precos">Antes, colocar os preços da minha cidade</button></div>`;
    } else if (g.tab === 'precos') {
      const us = QUANT.usados(m); const mr = moRef(c);
      const refDe = i => i.id === 'mo' ? mr : i.ref;
      const meus = us.filter(i => numP(S.pr[i.id]) > 0).length;
      body = `<div class="card amb sm"><b>Os campos já vêm com preço de referência</b> de lojas online, para você ver o custo na hora. Para o orçamento ficar com a cara da sua cidade, baixe a lista de materiais (passo 2), mande no WhatsApp de 2 ou 3 lojas e digite aqui o menor preço. Campo vazio = usa a referência.</div>
      ${Object.entries(QUANT.GRUPOS).map(([gk, gn]) => { const it = us.filter(i => i.g === gk); return it.length ? `<div class="card"><h2>${gn}</h2>${it.map(i => `<div class="cost"><div class="n">${i.nome}<small>R$ por ${i.un}${i.dica ? ' · ' + i.dica : ''} · você precisa de ${QN(m.ins[i.id], i.un)}</small><small class="ref">${i.id === 'mo' ? `Referência pelo CUB ${V.padrao} de ${V.uf}: ${R(mr)}/m² (com encargos). Se o empreiteiro da sua cidade cobra menos, digite o valor dele.` : `Referência ${i.rt === 'o' ? 'online' : 'estimada'}: R$ ${N(refDe(i), 2)}`}</small></div><input type="text" inputmode="decimal" data-p="${i.id}" placeholder="${N(refDe(i), 2)}" value="${esc(S.pr[i.id] || '')}"></div>`).join('')}</div>` : ''; }).join('')}
      <p class="sm mut">Fonte das referências: ${QUANT.REF_FONTE}. Mão de obra: CUB do Sinduscon do seu estado (${mesRef()}) × a parte da mão de obra na composição do CUB.</p>
      <div class="sticky noprint"><div class="sm" id="falta">${meus ? `<b>${meus}</b> de ${us.length} preços são da sua cidade` : 'Todos os preços estão na referência'}</div><button class="btn" data-go="orc">Ver quanto custa</button></div>`;
    } else if (g.tab === 'cron') {
      const o = gOrc(m, c);
      if (o.falta.length) body = `<div class="card"><p>O cronograma usa o custo de cada etapa. Primeiro coloque os preços da sua cidade.</p><button class="btn" data-go="precos">Colocar os preços</button></div>`;
      else {
        g.ini ||= (() => { const d = new Date(); d.setMonth(d.getMonth() + 1, 1); return d.toISOString().slice(0, 10); })();
        g.prazo ||= 'real';
        const FX = [[50, 5, 6, 9], [70, 6, 8, 11], [100, 7, 9, 12], [150, 9, 11, 15], [1e9, 11, 14, 18]], fx = FX.find(x => m.A <= x[0]);
        const PZ = { oti: ['Otimista', fx[1], 'Tudo dá certo: equipe completa, material chegando na hora e pouca chuva.'], real: ['Real', fx[2], 'O que mais acontece na prática: uma chuva aqui, um material que atrasa ali, uma medição que demora.'], pes: ['Pessimista', fx[3], 'As coisas não saem como o planejado: troca de equipe, falta de dinheiro, chuva ou medição atrasada. Pode passar disso.'] }, pz = PZ[g.prazo];
        const k = QUANT.cronograma(m, o, g.ini, pz[1]);
        body = `${aviso}
        <div class="card"><h2>Você tem 3 possibilidades de prazo</h2><p class="sm mut">Escolha um para ver o cronograma e o gráfico de Gantt.</p>${gRadios('prazo', Object.entries(PZ).map(([k2, v]) => [k2, `${v[0]} · ${v[1]}${k2 === 'pes' ? '+' : ''} meses`, v[2]]))}</div>
        <div class="card navy"><div class="eyebrow">Prazo ${pz[0].toLowerCase()} · obra de ${N(m.A)} m²</div><div class="big">${N(k.meses)}${g.prazo === 'pes' ? '+' : ''} meses</div>
          <p class="mut sm" style="margin:0">${N(k.fim)} dias úteis, começando em ${new Date(g.ini + 'T12:00:00').toLocaleDateString('pt-BR')}.</p>
          <div class="kpi"><div><small>Mês mais pesado</small><b>${R(k.pico)}</b></div><div><small>Média por mês</small><b>${R(o.total / k.meses)}</b></div></div></div>
        <div class="card"><label class="f" for="gini">Início previsto da obra</label><input id="gini" type="date" data-g="ini" value="${esc(g.ini)}"></div>
        <div class="card"><h2>Etapas no tempo</h2><p class="sm mut">Cada barra mostra quando a etapa acontece. As linhas são os meses.</p><div class="gantt2" style="--m:${k.meses}"><div class="g2ax">${k.mes.map(x => `<span>${x.nome}</span>`).join('')}</div>${k.etapas.map(e => `<div class="g2r${e.crit ? ' cr' : ''}"><div class="g2h"><b>${e.nome}</b><em>${durTxt(e.dur)}</em></div><div class="g2t"><i style="left:${e.ini / k.fim * 100}%;width:${Math.max(1.5, e.dur / k.fim * 100)}%"></i></div><small>${mesTxt(e.ini, k)} → ${mesTxt(e.fim - 1, k)}</small></div>`).join('')}</div>
          <p class="sm"><span class="lg cr"></span> <b>Caminho crítico:</b> ${k.etapas.filter(e => e.crit).length} etapas em sequência. Se uma delas atrasar, a obra toda atrasa. <span class="lg"></span> As outras têm folga.</p><p class="sm mut">As etapas que se sobrepõem andam juntas na obra: hidráulica e elétrica entram enquanto a alvenaria sobe, e as portas entram com o reboco.</p></div>
        <div class="card"><h2>Quanto sai por mês</h2><p class="sm mut">Material e mão de obra de cada etapa, divididos pelos dias dela. Na obra financiada, a Caixa libera por medição do que foi feito: separe o dinheiro do primeiro mês antes de começar.</p>
          <div class="desemb">${k.mes.map(x => `<div><i style="height:${Math.max(4, x.v / k.pico * 100)}%"></i><b>${R(x.v).replace('R$', '').trim()}</b><span>${x.nome}</span></div>`).join('')}</div></div>
        <div class="card"><h2>Premissas do cronograma</h2><ul class="sm prem"><li>1 equipe (2 pedreiros e 2 serventes), ${k.DM} dias úteis por mês.</li><li>Três cenários de prazo pela experiência em obras financiadas, por faixa de área da casa (até 50, 70, 100, 150 m² e acima). Para a sua casa: otimista ${fx[1]}, real ${fx[2]} e pessimista ${fx[3]} meses ou mais. As etapas e o caminho crítico são os mesmos; muda o ritmo.</li><li>Não entram: aprovação do projeto, alvará, contrato com a Caixa e espera da primeira medição.</li></ul></div>
        <div class="stack noprint"><button class="btn sec" onclick="print()">Salvar em PDF</button></div>`;
      }
    } else {
      const o = gOrc(m, c);
      if (o.falta.length) {
        body = `<div class="card"><p>Para calcular o custo, o app precisa dos preços da sua cidade. Faltam <b>${o.falta.length}</b>: ${o.falta.slice(0, 4).map(i => i.nome.toLowerCase()).join(', ')}${o.falta.length > 4 ? '…' : ''}.</p><button class="btn" data-go="precos">Colocar os preços</button></div>`;
      } else {
        const cubT = c.m2 * m.A; const dif = o.total / cubT - 1;
        const max = Math.max(...o.etapas.map(e => e.tot));
        const nr = o.deRef.length;
        body = `${aviso}
        ${nr ? `<div class="card amb sm"><b>${nr} de ${QUANT.usados(m).length} preços ainda são referência online.</b> O custo real é o da sua cidade: baixe a lista de materiais, cote em 2 ou 3 lojas pelo WhatsApp e troque os preços no passo 3.<div class="stack noprint" style="margin-top:10px"><button class="btn sec" data-pdf>Baixar a lista de materiais em PDF</button></div></div>` : ''}
        <div class="card navy"><span class="refb">Orçamento de referência · não é o custo real da sua obra</span><div class="eyebrow" style="margin-top:10px">Construção da casa · ${N(m.A)} m² · sem terreno</div>
          <div class="big" data-count="${Math.round(o.total)}">${R(o.total)}</div>
          <p class="mut sm" style="margin:0">Faixa provável: <b style="color:#fff">${R(o.total * 0.9)} a ${R(o.total * 1.15)}</b></p>
          <div class="kpi"><div><small>Por m²</small><b>${R(o.m2)}</b></div><div><small>Material</small><b>${R(o.mat)}</b></div><div><small>Mão de obra</small><b>${R(o.mo)}</b></div><div><small>CUB ${c.casa.nome.match(/\((.*)\)/)[1]} do estado</small><b>${R(c.m2)}/m²</b></div></div></div>
        <div class="note sm"><b>Por que é referência:</b> o custo real da sua obra só sai quando o projeto estiver definido (pé-direito, banheiros, telhado, acabamentos) e com os preços das lojas da sua cidade. Use este número para planejar, não para fechar contrato.</div>
        ${Math.abs(dif) > 0.25 ? `<div class="warn sm"><b>Seu orçamento ficou ${N(Math.abs(dif) * 100)}% ${dif < 0 ? 'abaixo' : 'acima'} do CUB.</b> ${dif < 0 ? 'Pode ser preço bom na sua cidade, mas confira se algum preço ficou baixo demais e as 5 medidas do quantitativo.' : 'Confira se algum preço ficou alto demais ou se a casa tem acabamento acima do padrão.'}</div>` : `<div class="note sm">Seu orçamento está a ${N(Math.abs(dif) * 100)}% do CUB do padrão escolhido: dentro da faixa esperada.</div>`}
        <div class="card"><h2>Custo por etapa</h2>${o.etapas.filter(e => e.tot > 0).map(e => `<div class="etb"><div class="n"><b>${e.id}</b> ${e.nome}<small>material ${R(e.mat)} · mão de obra ${R(e.mo)}</small></div><b>${R(e.tot)}</b><i style="width:${e.tot / max * 100}%"></i></div>`).join('')}</div>
        <div class="card"><h2>Onde está o dinheiro</h2><div class="warn sm" style="margin:6px 0 10px"><b>Estes são os itens que mais custam na construção da sua casa.</b> É aqui que vale todo o esforço na negociação: cote em várias lojas, peça desconto à vista e compre na hora certa. Cada real economizado aqui é dinheiro que deixa de sair do seu bolso.</div><p class="sm mut">Os itens da classe A somam cerca de 80% do custo.</p>${o.abc.filter(x => x.cls === 'A').map(x => `<div class="qrow"><div class="n">${x.nome}<small>${QN(x.q, x.un)} ${x.un} · ${N(x.v / o.total * 100, 1)}% da obra</small></div><b>${R(x.v)}</b><span class="pill">A</span></div>`).join('')}</div>
        <div class="card"><h2>Premissas desta estimativa</h2><ul class="sm prem"><li>Casa térrea retangular, paredes de bloco cerâmico de 14 cm, pé-direito de ${N(+g.pd, 2)} m.</li><li>Estrutura e fundação estimadas pela norma (NBR 6118), sem projeto: podem variar 30% ou mais conforme o solo.</li><li>Concreto feito na obra; aço pela taxa média de mercado, com 10% de perda.</li><li>Elétrica e hidráulica pelos mínimos das normas (NBR 5410, 5626 e 8160).</li><li>Outros materiais (formas, impermeabilização, massa, rodapés, soleiras, peitoris, rufos, pregos, arame e aluguel de equipamentos): 15% dos materiais listados.</li><li>Mão de obra dividida por etapa pela referência das obras do autor.</li><li>Não entram: terreno, projetos, taxas, INSS, muro e custos à parte (estão na viabilidade).</li></ul></div>
        <button class="btn" data-go="cron">Ver o cronograma</button><div class="stack noprint" style="margin-top:10px"><button class="btn sec" onclick="print()">Salvar em PDF</button></div>`;
      }
    }
  }
  view.innerHTML = head + tabs + body;
  view.querySelectorAll('[data-tab],[data-go]').forEach(b => b.onclick = () => { S.g.tab = b.dataset.tab || b.dataset.go; save(); rObra(); scrollTo(0, 0); if (S.g.tab === 'orc') countUp(); });
  view.querySelectorAll('[data-g="tf"],[data-g="tp"]').forEach(x => x.addEventListener('change', () => { const y = scrollY; rObra(); scrollTo(0, y); }));
  view.querySelectorAll('[data-plop]').forEach(b => b.onclick = () => { S.g.plOp = b.dataset.plop; save(); const y = scrollY; rObra(); scrollTo(0, y); });
  view.querySelectorAll('[data-pluse]').forEach(b => b.onclick = () => { S.g.plUse = b.dataset.pluse; S.g.planta = 'nao'; save(); const y = scrollY; rObra(); scrollTo(0, y); });
  const ga = $('#garea'); if (ga) ga.addEventListener('change', () => { const y = scrollY; rObra(); scrollTo(0, y); });
  const pdR = view.querySelector('#pdR'); if (pdR) { pdR.addEventListener('input', () => { const h = +pdR.value; view.querySelector('#pdv').textContent = N(h, 2) + ' m'; view.querySelector('#pdfig').innerHTML = figPD(h); view.querySelector('#pdmsg').innerHTML = pdMsg(h); }); pdR.addEventListener('change', () => { S.g.pd = pdR.value; save(); const y = scrollY; rObra(); scrollTo(0, y); }); }
  view.querySelectorAll('[data-g]').forEach(el => el.addEventListener(el.type === 'radio' || el.type === 'date' ? 'change' : 'input', () => { S.g[el.dataset.g] = el.value; if (el.dataset.g === 'lote') { const [a, b] = el.value.split('x'); S.g.tf = a; S.g.tp = b; } if (el.dataset.g === 'tf' || el.dataset.g === 'tp') S.g.lote = ''; save(); if (el.type === 'radio' || el.type === 'date') { const y = scrollY; rObra(); scrollTo(0, y); } }));
  view.querySelectorAll('[data-p]').forEach(el => el.addEventListener('input', () => {
    S.pr[el.dataset.p] = el.value.trim(); save();
    const us = QUANT.usados(gModelo()); const meus = us.filter(i => numP(S.pr[i.id]) > 0).length;
    $('#falta').innerHTML = meus ? `<b>${meus}</b> de ${us.length} preços são da sua cidade` : 'Todos os preços estão na referência';
  }));
  view.querySelectorAll('[data-pdf]').forEach(b => b.onclick = () => listaPDF(gModelo()));
  const ct = $('#cotar'); if (ct) ct.onclick = async () => { const t = QUANT.listaCotacao(gModelo(), V.cidade); try { if (navigator.share) await navigator.share({ text: t }); else { await navigator.clipboard.writeText(t); ct.textContent = 'Lista copiada: cole no WhatsApp da loja'; } } catch (e) {} };
}
function roadmap() {
  const f = [['viab', 'Viabilidade', 'Quanto de casa cabe no seu dinheiro'], ['orc', 'Quantitativo', 'Quanto material a sua casa leva'], ['orc', 'Orçamento por etapa', 'Quanto custa cada fase, com os preços da sua cidade'], ['cron', 'Cronograma', 'O tempo de cada etapa e quanto sai por mês'], ['med', 'Medições do banco', 'Quando o dinheiro da Caixa entra'], ['gas', 'Gastos real × previsto', 'Controle do que já saiu'], ['dia', 'Diário de obra e fotos', 'A história da sua casa, dia a dia']];
  return `<div class="card"><h2>A ordem da sua obra no app</h2><p class="sm mut">Uma etapa leva à outra, na ordem em que a obra acontece.</p><div class="road">${f.map(([ic, t, d], i) => `<div class="st ${i ? 'lock' : ''}"><span class="ic">${ICO[ic]}</span><div class="n">${t}<small>${d}</small></div>${i ? '<span class="pill lk">🔒 Liberado após 7 dias</span>' : '<span class="pill ok">pronto</span>'}</div>`).join('')}</div></div>`;
}
function hello() {
  const n = primeiroNome();
  return `<div class="hello"><span class="av">${n ? esc(n[0].toUpperCase()) : HOUSE.replace('<svg', '<svg width="24" height="24"')}</span><div><small>Que bom ter você aqui</small><b>${n ? `Bem-vindo, ${esc(n)}!` : 'Bem-vindo ao seu app!'}</b></div></div>`;
}

function rInicio() {
  const feito = S.step >= STEPS.length;
  if (!feito) {
    view.innerHTML = `${hello()}<section class="hero"><span class="house" style="color:var(--amb)">${HOUSE}</span>
      <div class="eyebrow">Viabilidade da sua casa</div>
      <h1>Quanto custa, <em>de verdade</em>, a sua casa?</h1><span class="uline"></span>
      <p class="mut">Em 8 passos você descobre o tamanho da casa que cabe no seu dinheiro, na sua cidade, com todos os custos à parte e quanto sai do seu bolso em cada momento.</p>
      <div class="chips"><span class="chip"><i></i>CUB do seu estado</span><span class="chip"><i></i>Faixa e juros pela renda</span><span class="chip"><i></i>INSS calculado</span></div>
      <a class="btn" href="#/viabilidade">${S.step ? 'Continuar a viabilidade' : 'Começar a viabilidade'}</a></section>
      <div class="note sm"><b>Base de custo:</b> CUB do Sinduscon de cada estado. Referência atual: ${mesRef()}.</div>${roadmap()}
      <p class="foot">Método Construção Financiada · Eng. Elivelton Santos</p>`;
    return;
  }
  const c = calc();
  view.innerHTML = `${hello()}<div class="card navy"><div class="eyebrow">Sua obra em um olhar</div><div class="kpi">
      <div><small>Casa possível</small><b>até ${N(c.areaMax)} m²</b></div>
      <div><small>Construção, sem terreno (${N(c.alvo)} m²)</small><b>${R(c.custoReal)}</b></div>
      <div><small>Sai do seu bolso</small><b>${R(c.bolso)}</b></div>
      <div><small>${c.sobra >= 0 ? 'Sobra' : 'Falta juntar'}</small><b>${R(Math.abs(c.sobra))}</b></div></div>
      <a class="btn" href="#/viabilidade">Ver resultado completo</a></div>
    <a class="btn sec" href="#/obra">Quantitativo e orçamento da sua casa</a><div style="height:16px"></div>${roadmap()}
    <p class="foot">Método Construção Financiada · Eng. Elivelton Santos</p>`;
}

function rAjuda() {
  view.innerHTML = `<div class="stephead"><div class="eyebrow">Suporte</div><h1>Ajuda</h1></div>
  <div class="card"><h3>Instalar no celular</h3><p class="sm"><b>iPhone:</b> abra no Safari, toque em Compartilhar e em "Adicionar à Tela de Início".<br><b>Android:</b> no Chrome, toque nos três pontinhos e em "Instalar app" ou "Adicionar à tela inicial".</p></div>
  <div class="card"><h3>Onde ficam os seus dados</h3><p class="sm">Nesta versão, tudo fica salvo só neste aparelho e neste navegador. Para não perder, faça uma cópia de segurança.</p>
    <div class="stack"><button class="btn sec" id="exp">Baixar cópia de segurança</button>
    <label class="btn sec" style="cursor:pointer">Restaurar cópia<input type="file" id="imp" accept="application/json" hidden></label>
    <button class="btn ghost" id="zerar">Apagar meus dados deste aparelho</button></div></div>
  <div class="card"><h3>De onde vêm os números</h3><p class="sm">Custo do m²: CUB residencial (NBR 12.721) do Sinduscon de cada estado, sem desoneração, ${mesRef()}. Acre e Tocantins não publicam CUB: usamos Rondônia e Goiás. INSS da obra: regra do Sero (IN RFB 2.021/2021, arts. 25 e 26) com o VAU residencial unifamiliar do estado de ${VAU.ref}, alíquota de 36,8%; planejamento tributário = referência de mercado (cerca de 30% do normal). Custos à parte e acabamento: referência das obras do autor. Faixas e juros: Minha Casa Minha Vida vigente em dez/2026 e simulações reais do curso (Módulo 13: Pró-cotista 8,66%, SBPE 11,38%); a simulação na Caixa confirma.</p>
  <p class="sm">PCI, PLS, CNO e CND são feitos pelo responsável técnico da obra. O app ajuda você a entender e acompanhar.</p></div>
  <div class="card amb sm"><b>Quem mais decide o custo da obra é você.</b> Os valores do app são referência; o orçamento final é o do seu construtor.</div>`;
  $('#exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' })); a.download = 'minha-obra-backup.json'; a.click(); };
  $('#imp').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { localStorage.setItem(KEY, JSON.stringify(JSON.parse(t))); location.reload(); } catch (x) { } }); };
  $('#zerar').onclick = () => { if (confirm('Apagar todos os dados deste aparelho?')) { localStorage.removeItem(KEY); location.reload(); } };
}

/* ---------- números que sobem ---------- */
function countUp() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  view.querySelectorAll('.card.navy .big, .scn .m, .kpi b').forEach(el => {
    const txt = el.textContent, m = txt.match(/[\d.]+/); if (!m) return;
    const alvo = +m[0].replace(/\./g, ''); if (!alvo || alvo < 10) return;
    const t0 = performance.now(), dur = 700;
    const fmt = v => txt.replace(m[0], Math.round(v).toLocaleString('pt-BR'));
    const step = t => { const k = Math.min(1, (t - t0) / dur); el.textContent = fmt(alvo * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); else el.textContent = txt; };
    requestAnimationFrame(step);
  });
}

/* ---------- rotas ---------- */
const ROUTES = { inicio: rInicio, viabilidade: rViab, obra: rObra, ajuda: rAjuda };
function route() {
  const t = (location.hash.replace('#/', '') || 'inicio');
  (ROUTES[t] || rInicio)();
  if (!window.__cu || window.__cu !== t + S.step) { window.__cu = t + S.step; countUp(); }
  document.querySelectorAll('.tabs a').forEach(a => a.classList.toggle('on', a.dataset.t === t));
}
addEventListener('hashchange', () => { route(); scrollTo(0, 0); });
route();
if ('serviceWorker' in navigator) {
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !window.__rl) { window.__rl = 1; location.reload(); } });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => r.update()).catch(() => {});
}
