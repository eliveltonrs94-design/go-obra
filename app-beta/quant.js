/* App do Método · quantitativo e orçamento da casa sem projeto (estimativa)
   Método da Planilha GO / skill obra-1 (módulo "estimativa sem projeto") e obra-2.
   Tudo aqui é ESTIMADO: serve para orçar e planejar, nunca para executar. */
window.QUANT = (function () {
  /* ---- preços que a pessoa preenche (da cidade dela) ---- */
  const INSUMOS = [
    { id: 'cim', ref: 38, rt: 'o', g: 'b', nome: 'Cimento', un: 'saco 50 kg', dica: 'CP II, saco de 50 kg' },
    { id: 'are', ref: 135, rt: 'o', g: 'b', nome: 'Areia média', un: 'm³', dica: 'preço do metro entregue na obra' },
    { id: 'bri', ref: 160, rt: 'o', g: 'b', nome: 'Pedra britada', un: 'm³', dica: 'brita 1, entregue na obra' },
    { id: 'blo', ref: 2.39, rt: 'o', g: 'b', nome: 'Bloco cerâmico 14×19×29', un: 'unidade', dica: 'o milheiro dividido por 1.000' },
    { id: 'aco', ref: 9.07, rt: 'o', g: 'b', nome: 'Aço (ferro)', un: 'kg', dica: 'média de 5, 8 e 10 mm; a barra de 12 m dividida pelo peso' },
    { id: 'tel', ref: 2.0, rt: 'o', g: 'b', nome: 'Telha cerâmica', un: 'unidade', dica: 'telha portuguesa, cerca de 18 por m²' },
    { id: 'tfi', ref: 73, rt: 'o', g: 'b', nome: 'Telha de fibrocimento 6 mm (2,44 × 1,10 m)', un: 'unidade', dica: 'telha ondulada' },
    { id: 'tsa', ref: 158.62, rt: 'o', g: 'b', nome: 'Telha sanduíche (termoacústica)', un: 'm²', dica: 'aço com isopor (EPS) de 30 mm' },
    { id: 'mad', ref: 38.82, rt: 'o', g: 'b', nome: 'Estrutura do telhado (madeira)', un: 'm² de telhado', dica: 'tesouras, terças, caibros e ripas' },
    { id: 'cal', ref: 52.30, rt: 'o', g: 'b', nome: 'Calhas e rufos', un: 'metro', dica: 'chapa galvanizada' },
    { id: 'for', ref: 40, rt: 'o', g: 'a', nome: 'Forro de PVC instalado (material)', un: 'm²', dica: 'com perfis e acabamento' },
    { id: 'laj', ref: 77, rt: 'o', g: 'a', nome: 'Laje treliçada (vigotas + lajotas ou EPS)', un: 'm²', dica: 'só o kit, sem o concreto' },
    { id: 'pis', ref: 45, rt: 'e', g: 'a', nome: 'Piso cerâmico', un: 'm²', dica: 'o piso que você vai usar' },
    { id: 'rev', ref: 45, rt: 'e', g: 'a', nome: 'Revestimento de parede', un: 'm²', dica: 'banheiros e cozinha' },
    { id: 'acl', ref: 30, rt: 'o', g: 'a', nome: 'Argamassa colante', un: 'saco 20 kg', dica: 'AC-II ou AC-III' },
    { id: 'tin', ref: 280, rt: 'o', g: 'a', nome: 'Tinta acrílica', un: 'lata 18 L', dica: 'a linha que você vai usar' },
    { id: 'jan', ref: 540, rt: 'o', g: 'a', nome: 'Janelas', un: 'm² de janela', dica: 'alumínio ou aço, com vidro' },
    { id: 'pin', ref: 650, rt: 'e', g: 'a', nome: 'Porta interna completa', un: 'unidade', dica: 'porta, batente, guarnição e fechadura' },
    { id: 'pex', ref: 1100, rt: 'e', g: 'a', nome: 'Porta externa', un: 'unidade', dica: 'entrada e fundos' },
    { id: 'pel', ref: 45, rt: 'o', g: 'i', nome: 'Material elétrico por ponto', un: 'ponto', dica: 'caixa, eletroduto, fio e tomada ou interruptor' },
    { id: 'qdr', ref: 1800, rt: 'e', g: 'i', nome: 'Quadro, disjuntores e padrão de entrada', un: 'conjunto', dica: 'confira o padrão com a concessionária' },
    { id: 'phi', ref: 90, rt: 'e', g: 'i', nome: 'Material hidráulico por ponto', un: 'ponto', dica: 'tubos, conexões e registros de água e esgoto' },
    { id: 'cxa', ref: 550, rt: 'e', g: 'i', nome: 'Caixa d’água', un: 'unidade', dica: '' },
    { id: 'kba', ref: 1200, rt: 'e', g: 'i', nome: 'Louças e metais de um banheiro', un: 'banheiro', dica: 'vaso, pia, chuveiro, torneira e registros' },
    { id: 'kco', ref: 800, rt: 'e', g: 'i', nome: 'Pia da cozinha e tanque com torneiras', un: 'conjunto', dica: '' },
    { id: 'mo', g: 'm', nome: 'Mão de obra (empreita)', un: 'm² de casa', dica: 'o valor por m² que os pedreiros da sua cidade cobram' }
  ];
  const GRUPOS = { b: 'Materiais básicos', a: 'Acabamento', i: 'Instalações, louças e metais', m: 'Mão de obra' };

  /* ---- etapas (EAP da Planilha GO) e % da mão de obra por etapa (REFERÊNCIA) ---- */
  const ETAPAS = [
    ['01', 'Serviços preliminares', 3], ['02', 'Fundação', 10], ['03', 'Estrutura', 12], ['04', 'Alvenaria', 14],
    ['05', 'Cobertura', 8], ['06', 'Portas e janelas', 2], ['07', 'Reboco e revestimentos', 20], ['08', 'Pisos', 10],
    ['09', 'Pintura', 8], ['10', 'Instalações hidráulicas', 5], ['11', 'Instalações elétricas', 5], ['12', 'Louças e metais', 1], ['13', 'Limpeza e entrega', 2]
  ];

  /* ---- consumos por unidade de serviço (PREMISSA, regras práticas de mercado) ---- */
  const CONCRETO = { cim: 7, are: 0.55, bri: 0.75 };        /* por m³, feito na obra, ~fck 25 */
  const ARG = { cim: 4.6, are: 1.1 };                       /* argamassa 1:6 com aditivo, por m³ */
  const CONTRAPISO = { cim: 6.6, are: 1.1 };                /* 1:4, por m³ */
  const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;
  const PADRAO = { quartos: 2, suite: false, pd: 2.8, forro: 'laje', fund: 'broca', cob: 'aparente', telha: 'ceramica' };
  /* limites de quartos e suíte pela área (PREMISSA, regra prática do autor a confirmar) */
  const maxQuartos = (A, compacta) => A < 52 ? 1 : A < (compacta ? 66 : 70) ? 2 : A < 110 ? 3 : 4;
  const SUITE_MIN = { 1: 45, 2: 62, 3: 78, 4: 110 };
  const cabeSuite = (A, q) => A >= SUITE_MIN[q];
  const TELHAS = { ceramica: { nome: 'Telha cerâmica', inc: 0.30 }, fibro: { nome: 'Telha de fibrocimento', inc: 0.15 }, sanduiche: { nome: 'Telha sanduíche', inc: 0.10 } };
  /* mão de obra no CUB (com encargos): Sinduscon-PR, composição do CUB out/2026 */
  const MO_PCT = { 'R1-B': 0.529, 'R1-N': 0.584, 'R1-A': 0.519 };
  const REF_FONTE = 'lojas online (Lar Pontual/Economat, Telhanorte, MadeiraMadeira), São Paulo, out–nov/2026';

  function modelo(p) {
    p = Object.assign({}, PADRAO, p);
    const A = Math.max(30, +p.area || 0), q = Math.min(maxQuartos(A, !!p.compacta), Math.max(1, +p.quartos || 1)), suite = !!p.suite && cabeSuite(A, q), b = 1 + (suite ? 1 : 0) + (A >= 130 ? 1 : 0), h = +p.pd || 2.8;
    const plat = p.cob === 'platibanda'; const tk = plat && p.telha === 'ceramica' ? 'fibro' : (TELHAS[p.telha] ? p.telha : 'ceramica'); const TL = TELHAS[tk];
    const pl = p.planta || {};
    /* casa térrea retangular 1 : 1,4 (PREMISSA) */
    const W = Math.sqrt(A / 1.4), L = 1.4 * W;
    const Pe = +pl.pe > 0 ? +pl.pe : 2 * (W + L);
    const Li = +pl.li > 0 ? +pl.li : 3.5 * Math.sqrt(A) + 2.5 * (q + b - 3);
    const Lw = Pe + Li;
    const esp = 0.14;
    const Au = A - Lw * esp;                                   /* área útil (piso) */
    /* vãos */
    const jan = +pl.jan > 0 ? +pl.jan : q * 1.2 + 1.8 + 1.2 + 1.0 + b * 0.36;          /* m² de janela */
    const pin = q + b, pex = 2;
    const vaosExt = jan + pex * 0.9 * 2.1, vaosInt = pin * 0.8 * 2.1;
    const nVaos = q + b + 3 + pin + pex;
    const memAlv = plat ? ` + platibanda de 1 m` : '';
    /* alvenaria */
    const platH = plat ? 1.0 : 0;
    const alvB = Lw * h + Pe * platH, alv = alvB - vaosExt - vaosInt;
    /* estrutura e fundação (parte E: estimativa por norma) */
    const nPil = Math.ceil(Lw / 3.5) + 4;
    const pil = nPil * 0.14 * 0.30 * h;
    const cinta = Lw * 0.14 * 0.20;
    const verga = (q + b + 3 + pin + pex) * 1.6 * 0.14 * 0.10;
    const bald = Lw * 0.14 * 0.30;
    let fund = 0, fundTxt = '';
    if (p.fund === 'sapata') { fund = nPil * 0.6 * 0.6 * 0.3; fundTxt = `${nPil} sapatas 60×60×30 cm`; }
    else if (p.fund === 'radier') { fund = A * 0.10 + Pe * 0.2 * 0.3; fundTxt = 'radier de 10 cm com viga de borda'; }
    else { fund = nPil * (Math.PI * 0.125 * 0.125 * 3 + 0.064); fundTxt = `${nPil} estacas broca Ø25 cm × 3 m com bloco`; }
    const laje = p.forro === 'laje';
    const lajeConc = laje ? Au * 0.06 : 0;
    const acoKg = (fund * (p.fund === 'broca' ? 37 : 50) + (p.fund === 'radier' ? 0 : bald * 70) + pil * 100 + (cinta + verga) * 90 + (laje ? Au * 3 : 0)) * 1.10;
    const concTot = fund + (p.fund === 'radier' ? 0 : bald) + pil + cinta + verga + lajeConc;
    /* cobertura: beiral 0,60 m, inclinação 30% (telha cerâmica) */
    const proj = plat ? A : (W + 1.2) * (L + 1.2), tel = proj * Math.sqrt(1 + TL.inc * TL.inc);
    const calhaM = plat ? Pe + L : 0;
    /* revestimentos */
    const rebInt = (Pe + 2 * Li) * h - 2 * vaosInt - vaosExt;
    const rebExt = Pe * (h + 0.2 + platH * 2) - vaosExt;
    const cerPar = b * 15 + 1.8 + 1.2;
    const teto = Au;
    const contra = Au, piso = Au;
    const calc = (Pe + 2.4) * 0.6;
    const pintInt = rebInt - cerPar + teto * (laje ? 1 : 0);
    const pintExt = rebExt;
    /* instalações (NBR 5410 / 5626 / 8160, mínimos) */
    const luz = q + b + 4 + 2, tug = q * 3 + 4 + 5 + b + 2 + 1, tue = b + 1;
    const pEle = luz + tug + tue;
    const pAgua = b * 3 + 1 + 2 + 1, pEsg = b * 4 + 1 + 2;
    const pHid = pAgua + pEsg;
    const litros = [500, 750, 1000, 1500, 2000].find(v => v >= q * 2 * 150) || 2000;

    const S = [];
    const add = (et, nome, un, qt, mem, ins) => S.push({ et, nome, un, q: qt, mem, ins: ins || {} });
    const mix = (base, vol) => Object.fromEntries(Object.entries(base).map(([k, v]) => [k, v * vol]));
    add('01', 'Limpeza do terreno e locação da obra', 'm²', A, `área da casa ${r1(A)} m²`);
    add('02', 'Fundação', 'm³', fund, fundTxt, mix(CONCRETO, fund));
    if (p.fund !== 'radier') add('02', 'Viga baldrame 14×30 cm', 'm³', bald, `${r1(Lw)} m de paredes × 0,14 × 0,30`, mix(CONCRETO, bald));
    add('02', 'Impermeabilização do baldrame', 'm²', Lw * 0.74, `${r1(Lw)} m × 0,74 m (topo e laterais)`);
    add('03', 'Pilares 14×30 cm', 'm³', pil, `${nPil} pilares × ${N2(h)} m`, mix(CONCRETO, pil));
    add('03', 'Cinta de amarração, vergas e contravergas', 'm³', cinta + verga, `cinta 14×20 em ${r1(Lw)} m + ${nVaos} vergas`, mix(CONCRETO, cinta + verga));
    if (laje) add('03', 'Laje treliçada com capa de concreto', 'm²', Au, `área útil ${r1(Au)} m², capa de 0,06 m³/m²`, Object.assign(mix(CONCRETO, lajeConc), { laj: Au }));
    add('03', 'Aço (armação de fundação e estrutura)', 'kg', acoKg, 'taxa média de aço por m³ de concreto + 10% de perda', { aco: acoKg });
    add('04', 'Alvenaria de bloco cerâmico 14 cm', 'm²', alv, `${r1(Lw)} m de paredes × ${N2(h)} m${memAlv} − vãos`, Object.assign({ blo: alv * 17.5 }, mix(ARG, alv * 0.014)));
    const telIns = tk === 'ceramica' ? { tel: tel * 17.85 * 1.03, mad: tel } : tk === 'fibro' ? { tfi: tel * 0.44 * 1.10, mad: tel * 0.55 } : { tsa: tel * 1.05, mad: tel * 0.5 };
    add('05', `${TL.nome}${plat ? ' escondida pela platibanda' : ''}`, 'm²', tel, `${plat ? 'área da casa' : 'projeção com beiral de 0,60 m'} ${r1(proj)} m² × inclinação de ${Math.round(TL.inc * 100)}%`, telIns);
    if (plat) add('05', 'Calhas e rufos da platibanda', 'm', calhaM, `perímetro ${r1(Pe)} m + calha ${r1(L)} m`, { cal: calhaM });
    if (!laje) add('05', 'Forro de PVC', 'm²', teto, `área útil ${r1(teto)} m²`, { for: teto * 1.05 });
    add('06', 'Janelas', 'm²', jan, `${q} quartos, sala, cozinha, área de serviço e ${b} banheiro(s)`, { jan });
    add('06', 'Portas internas', 'un', pin, `${q} quartos + ${b} banheiro(s)`, { pin });
    add('06', 'Portas externas', 'un', pex, 'entrada e fundos', { pex });
    add('07', 'Chapisco e reboco interno', 'm²', rebInt, 'faces internas das paredes − vãos', Object.assign({ cim: rebInt * (0.05 + 0.092), are: rebInt * (0.005 + 0.022) }));
    add('07', 'Chapisco e reboco externo', 'm²', rebExt, `perímetro ${r1(Pe)} m × ${N2(h + 0.2)} m − vãos`, { cim: rebExt * (0.05 + 0.115), are: rebExt * (0.005 + 0.0275) });
    add('07', 'Revestimento cerâmico de parede', 'm²', cerPar, `${b} banheiro(s) × 15 m² + faixa da pia e do tanque`, { rev: cerPar * 1.10, acl: cerPar * 0.25 });
    add('08', 'Contrapiso 4 cm', 'm²', contra, `área útil ${r1(contra)} m²`, mix(CONTRAPISO, contra * 0.04));
    add('08', 'Piso cerâmico', 'm²', piso, `área útil ${r1(piso)} m² + 10% de perda na compra`, { pis: piso * 1.10, acl: piso * 0.25 });
    add('08', 'Calçada em volta da casa', 'm²', calc, '0,60 m de largura no perímetro', mix(CONCRETO, calc * 0.06));
    add('09', 'Pintura interna (2 demãos)', 'm²', pintInt, 'paredes sem cerâmica' + (laje ? ' + teto' : ''), { tin: pintInt * 0.18 / 18 });
    add('09', 'Pintura externa (2 demãos)', 'm²', pintExt, 'fachadas', { tin: pintExt * 0.20 / 18 });
    add('10', 'Pontos de água e esgoto', 'pontos', pHid, `${pAgua} de água + ${pEsg} de esgoto`, { phi: pHid });
    add('10', `Caixa d’água de ${litros} L`, 'un', 1, `${q * 2} pessoas × 150 L por dia`, { cxa: 1 });
    add('11', 'Pontos elétricos', 'pontos', pEle, `${luz} de luz + ${tug} tomadas + ${tue} de uso específico`, { pel: pEle });
    add('11', 'Quadro, disjuntores e padrão de entrada', 'cj', 1, 'DR e DPS no quadro', { qdr: 1 });
    add('12', 'Louças e metais dos banheiros', 'un', b, `${b} banheiro(s)`, { kba: b });
    add('12', 'Pia da cozinha e tanque', 'cj', 1, '', { kco: 1 });
    add('13', 'Limpeza final', 'm²', A, '');

    const ins = {};
    S.forEach(s => Object.entries(s.ins).forEach(([k, v]) => { ins[k] = (ins[k] || 0) + v; }));
    ins.mo = A;
    const medidas = [
      ['Área construída', `${r1(A)} m²`], ['Perímetro das paredes externas', `${r1(Pe)} m`],
      ['Alvenaria (já sem os vãos)', `${r1(alv)} m²`], ['Telhado (área inclinada)', `${r1(tel)} m²`],
      ['Concreto e aço', `${r1(concTot)} m³ e ${Math.round(acoKg)} kg`]
    ];
    const indices = { concreto: concTot / A, aco: acoKg / A, alvenaria: alv / A, telhado: tel / proj };
    return { p, A, Au, Pe, Li, q, b, suite, tk, plat, servicos: S, ins, medidas, indices, litros };
  }
  function N2(x) { return x.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

  /* insumos que a casa usa (sem forro ou sem laje conforme a escolha) */
  function usados(m) { return INSUMOS.filter(i => (m.ins[i.id] || 0) > 0); }

  function orcar(m, precos, moRef) {
    const ref = id => id === 'mo' ? (moRef || 0) : ((INSUMOS.find(i => i.id === id) || {}).ref || 0);
    const pr = id => (+precos[id] > 0 ? +precos[id] : ref(id));
    const falta = usados(m).filter(i => !(pr(i.id) > 0));
    const deRef = usados(m).filter(i => !(+precos[i.id] > 0));
    const moTot = m.A * pr('mo');
    const etapas = ETAPAS.map(([id, nome, pm]) => {
      const sv = m.servicos.filter(s => s.et === id);
      const mat = sv.reduce((t, s) => t + Object.entries(s.ins).reduce((u, [k, v]) => u + v * pr(k), 0), 0);
      return { id, nome, mat, mo: moTot * pm / 100, sv };
    });
    const mat = etapas.reduce((t, e) => t + e.mat, 0);
    const miudos = mat * 0.15;                                  /* pregos, arame, ferramentas, perdas não listadas (PREMISSA) */
    etapas.forEach(e => { e.mat += mat ? e.mat / mat * miudos : 0; e.tot = e.mat + e.mo; });
    const total = mat + miudos + moTot;
    const abc = usados(m).map(i => ({ ...i, q: m.ins[i.id], v: m.ins[i.id] * pr(i.id) })).sort((a, b) => b.v - a.v);
    let ac = 0; abc.forEach(x => { ac += x.v; x.acum = total ? ac / total : 0; x.cls = x.acum <= 0.8 ? 'A' : x.acum <= 0.95 ? 'B' : 'C'; });
    return { falta, deRef, pr, etapas, mat: mat + miudos, miudos, mo: moTot, total, m2: total / m.A, abc };
  }


  /* ---- cronograma (obra-3, simplificado): dias úteis para 1 equipe (2 pedreiros + 2 serventes) numa casa de 70 m² ---- */
  const CRON = { '01': [5, null, 0], '02': [15, '01', 1], '03': [20, '02', 1], '04': [22, '02', 0.4], '05': [15, '04', 1],
    '10': [12, '04', 0.6], '11': [12, '04', 0.6], '07': [30, '05', 1], '06': [6, '07', 0.6], '08': [20, '07', 0.9],
    '09': [16, '08', 0.5], '12': [5, '08', 1], '13': [4, '09', 1] };
  function cronograma(m, o, inicio, alvoMeses) {
    const f = Math.pow(m.A / 70, 0.8);
    const t = {};
    const ordem = ['01', '02', '03', '04', '05', '10', '11', '07', '06', '08', '09', '12', '13'];
    ordem.forEach(id => { const [d, pre, lag] = CRON[id]; const dur = Math.max(2, Math.round(d * f)); const ini = pre ? t[pre].ini + Math.round(t[pre].dur * lag) : 0; t[id] = { ini, dur, fim: ini + dur }; });
    const DM = 21;
    if (alvoMeses) { const f0 = Math.max(...Object.values(t).map(x => x.fim)), k = alvoMeses * DM / f0; Object.values(t).forEach(x => { x.ini = Math.round(x.ini * k); x.dur = Math.max(2, Math.round(x.dur * k)); x.fim = x.ini + x.dur; }); const f1 = Math.max(...Object.values(t).map(x => x.fim)), lim = alvoMeses * DM; if (f1 > lim) Object.values(t).forEach(x => { if (x.fim > lim) { x.dur -= x.fim - lim; x.fim = lim; } }); }
    const fim = Math.max(...Object.values(t).map(x => x.fim));
    const meses = Math.ceil(fim / DM);
    const mes = Array(meses).fill(0);
    const et0 = o.etapas.map(e => { const c = t[e.id]; for (let d = c.ini; d < c.fim; d++) mes[Math.floor(d / DM)] += e.tot / c.dur; return { ...e, ...c }; });
    const d0 = inicio ? new Date(inicio + 'T12:00:00') : new Date();
    const nomeMes = i => { const d = new Date(d0.getFullYear(), d0.getMonth() + i, 1); return d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', ''); };
    const crit = new Set(); let cur = ordem.reduce((a, id) => t[id].fim > t[a].fim ? id : a, ordem[0]);
    while (cur) { crit.add(cur); cur = CRON[cur][1]; }
    const pico = Math.max(...mes);
    const et = et0.map(e => ({ ...e, crit: crit.has(e.id) }));
    return { etapas: et.sort((a, b) => a.ini - b.ini || a.id.localeCompare(b.id)), fim, meses, DM, mes: mes.map((v, i) => ({ v, nome: nomeMes(i) })), pico, fator: f };
  }

  /* lista para pedir cotação na loja */
  function listaCotacao(m, cidade) {
    const fmt = (i) => {
      const q = m.ins[i.id];
      if (i.id === 'mo') return null;
      const n = i.un === 'unidade' || /saco|lata|ponto|banheiro|conjunto/.test(i.un) ? Math.ceil(q) : Math.round(q * 10) / 10;
      return `• ${i.nome}: ${n.toLocaleString('pt-BR')} ${i.un}`;
    };
    return `Olá! Pode me passar o preço destes materiais${cidade ? ' em ' + cidade : ''}?\n` + usados(m).map(fmt).filter(Boolean).join('\n') + '\nObrigado!';
  }
  return { INSUMOS, GRUPOS, ETAPAS, MO_PCT, REF_FONTE, TELHAS, maxQuartos, cabeSuite, SUITE_MIN, modelo, orcar, usados, listaCotacao, cronograma };
})();
