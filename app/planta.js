/* App do Método · ideia de planta gerada pelo app (térrea, dentro do lote)
   Plantas montadas com cômodos de medidas reais (não esticados), no padrão das casas
   Minha Casa Minha Vida em lotes de 5 a 12 m de frente: social na frente, cozinha integrada,
   banheiro entre os quartos, suíte nos fundos, área de serviço ligada à cozinha.
   É uma IDEIA para ter noção do espaço e alimentar o quantitativo. Não é projeto. */
window.PLANTA = (function () {
  const C = 0.9; /* largura do corredor */
  const cor = { sala: '#C9C5BE', coz: '#C9C5BE', serv: '#E9E6E0', desp: '#E9E6E0', qto: '#9A6A41', ban: '#E9E6E0', circ: '#C9C5BE' };
  const piso = { sala: 'url(#pPorc)', coz: 'url(#pPorc)', circ: 'url(#pPorc)', qto: 'url(#pMad)', ban: 'url(#pCer)', serv: 'url(#pCer)', desp: 'url(#pCer)' };
  const r2 = x => Math.round(x * 100) / 100;

  /* medidas de referência (m): espaçosa × compacta */
  const M = c => c ? { sala: 3.4, coz: 2.8, qC: 3.0, qS: 2.8, ban: 3.6, serv: 1.7 } : { sala: 3.9, coz: 3.1, qC: 3.4, qS: 3.0, ban: 4.0, serv: 1.9 };
  const lista = (q, suite) => { const L = []; for (let i = q; i >= 1; i--) L.push(i === 1 && suite ? 'Suíte' : `Quarto ${i}`); return L; }; /* do fundo para a frente: suíte/quarto 1 no fundo */

  /* A · lote estreito: casa comprida, corredor numa lateral, banheiro entre os quartos */
  function linear(W, q, suite, m, f, cozFundos) {
    const R = [], wq = W - C; let y = 0;
    const add = (t, n, x, w, h, extra) => { R.push({ t, n, x, y, w, h, ...extra }); y += h; };
    add('sala', cozFundos ? 'Sala de estar e jantar' : 'Sala', 0, W, m.sala * f + (cozFundos ? 0.6 : 0), { porta: 'frente' });
    if (!cozFundos) add('coz', 'Cozinha', 0, W, m.coz * f, { aberto: true });
    const y0 = y, qs = lista(q, suite); /* quarto 1 / suíte por último (fundo) */
    qs.forEach((n, i) => {
      const suiteAqui = suite && n === 'Suíte';
      if (i === 1 || (q === 1 && i === 0 && !suite)) { /* banheiro social entre os quartos */
        if (!(q === 1 && i === 0)) add('ban', 'Banheiro', C, wq, Math.max(1.5, m.ban / wq), { porta: 'corr' });
      }
      add('qto', n, C, wq, (suiteAqui || n === 'Quarto 1' ? m.qC : m.qS) * f, { porta: 'corr' });
      if (suiteAqui) add('ban', 'Banho suíte', C, wq, Math.max(1.4, 3.2 / wq), { porta: 'antes' });
    });
    if (q === 1 && !suite) add('ban', 'Banheiro', C, wq, Math.max(1.5, m.ban / wq), { porta: 'corr' });
    if (q === 1 && suite) { /* suíte única: ainda precisa do banheiro social */ R.splice(R.findIndex(r => r.n === 'Suíte'), 0); }
    const y1 = y;
    R.push({ t: 'circ', n: 'Corredor', x: 0, y: y0, w: C, h: y1 - y0 });
    if (cozFundos) add('coz', 'Cozinha', 0, W, m.coz * f + 0.3, { porta: 'corrfim' });
    add('serv', 'Área de serviço', 0, W, m.serv, { porta: cozFundos ? 'antes' : 'corrfim' });
    return fecha(R, W, cozFundos ? 'Sala na frente, quartos no meio e cozinha nos fundos' : 'Sala e cozinha integradas na frente, corredor lateral');
  }

  /* B/C · lote médio e largo: social integrada na frente, corredor, quartos dos dois lados */
  function blocos(W, q, suite, m, f) {
    const R = [], Ds = Math.max(m.sala, m.coz) * f;
    const ws = r2(W * (W >= 7.5 ? 0.58 : 0.55));
    R.push({ t: 'sala', n: W >= 7 ? 'Sala de estar e jantar' : 'Sala', x: 0, y: 0, w: ws, h: Ds, porta: 'frente' });
    R.push({ t: 'coz', n: 'Cozinha', x: ws, y: 0, w: W - ws, h: Ds, aberto: true });
    const Lq = W >= 6.8 ? (W - C) / 2 : Math.min(3.2, W - C - 1.6), Rw = W - C - Lq, xr = Lq + C;
    const qs = lista(q, suite); /* [suíte/quarto 1 (fundo), ..., quarto q] */
    const dir = Rw >= 2.5, esq = [], dirL = [];
    /* lado esquerdo: suíte/quarto 1 e quartos ímpares; lado direito: banheiro, quartos pares, serviço */
    qs.forEach((n, i) => (dir && i % 2 === 1 ? dirL : esq).push(n));
    let y = Ds;
    esq.forEach(n => { const s = suite && n === 'Suíte'; R.push({ t: 'qto', n, x: 0, y, w: Lq, h: (s || n === 'Quarto 1' ? m.qC : m.qS) * f, porta: 'corrD' }); y += R[R.length - 1].h; if (s) { R.push({ t: 'ban', n: 'Banho suíte', x: 0, y, w: Lq, h: Math.max(1.4, 3.2 / Lq), porta: 'antes' }); y += R[R.length - 1].h; } });
    const yE = y; y = Ds;
    R.push({ t: 'ban', n: 'Banheiro', x: xr, y, w: Rw, h: Math.max(1.5, m.ban / Rw), porta: 'corrE' }); y += R[R.length - 1].h;
    dirL.forEach(n => { R.push({ t: 'qto', n, x: xr, y, w: Rw, h: m.qS * f, porta: 'corrE' }); y += R[R.length - 1].h; });
    R.push({ t: 'serv', n: 'Área de serviço', x: xr, y, w: Rw, h: Math.max(m.serv, 3.4 / Rw), porta: 'corrE' }); y += R[R.length - 1].h;
    const yD = y, yC = Math.max(yE, yD);
    R.push({ t: 'circ', n: 'Corredor', x: Lq, y: Ds, w: C, h: Math.min(Math.max(yE, yD), Math.max(yE, yD)) - Ds });
    return fecha(R, W, W >= 6.8 ? 'Social integrada na frente e corredor central' : 'Social na frente, quartos de um lado e banheiro do outro');
  }

  /* B/C · referência do autor: quartos de um lado (frente → fundo), corredor, social do outro com garagem na frente */
  function lateral(W, q, suite, m, f) {
    const R = [], Lq = Math.min(3.4, Math.max(2.8, (W - C) * 0.5)), Ls = W - C - Lq, xs = Lq + C;
    let y = 0;
    const L = []; const qs = lista(q, suite); /* [suíte/quarto 1, ..., quarto q] do fundo para a frente */
    const frente = qs; /* da frente para o fundo: suíte/quarto 1 no fundo */
    frente.forEach((n, i) => { L.push(['qto', n]); if (i === 0 && (q > 1 || !suite)) L.push(['ban', 'Banheiro']); if (suite && n === 'Suíte') { L.splice(L.length - 1, 0, ['ban', 'B. suíte']); } });
    if (q === 1 && suite) L.unshift(['ban', 'Banheiro']);
    L.forEach(([t, n]) => { const h = t === 'ban' ? Math.max(1.5, (n === 'B. suíte' ? 3.2 : m.ban) / Lq) : (n === 'Suíte' || n === 'Quarto 1' ? m.qC : m.qS) * f; R.push({ t, n, x: 0, y, w: Lq, h, porta: n === 'B. suíte' ? 'depois' : 'corrE' }); y += h; });
    const yQ = y; y = 0;
    const Ds = Math.max(4.2, m.sala * f + 1.0), Dc = (m.coz + 0.5) * f;
    R.push({ t: 'sala', n: W >= 7 ? 'Sala de estar e jantar' : 'Sala', x: xs, y, w: Ls, h: Ds, porta: 'frente' }); y += Ds;
    R.push({ t: 'coz', n: 'Cozinha', x: xs, y, w: Ls, h: Dc, aberto: true }); y += Dc;
    const hs = Math.max(1.6, Math.min(2.0, yQ - y));
    if (Ls >= 2.6) { const a = r2(Ls * 0.55); R.push({ t: 'serv', n: 'A. serviço', x: xs, y, w: a, h: hs, porta: 'antes' }); R.push({ t: 'desp', n: 'Despensa', x: xs + a, y, w: Ls - a, h: hs, porta: 'antes' }); }
    else R.push({ t: 'serv', n: 'A. serviço', x: xs, y, w: Ls, h: hs, porta: 'antes' });
    y += hs;
    R.push({ t: 'circ', n: 'Corredor', x: Lq, y: 0.0, w: C, h: Math.max(yQ, y) - Ds * 0 - (yQ < y ? 0 : 0), aberto: true });
    return fecha(R, W, 'Quartos de um lado, sala e cozinha do outro, garagem na frente da sala');
  }

  function fecha(rooms, W, nome) {
    rooms.forEach(r => { r.x = r2(r.x); r.y = r2(r.y); r.w = r2(r.w); r.h = r2(r.h); });
    const D = r2(Math.max(...rooms.map(r => r.y + r.h)));
    const A = r2(rooms.reduce((t, r) => t + r.w * r.h, 0));
    /* contorno: soma das arestas que não encostam em outro cômodo */
    let pe = 0, tot = 0;
    rooms.forEach(r => { tot += 2 * (r.w + r.h); });
    const eps = 0.02, segs = [];
    rooms.forEach(r => { segs.push(['h', r.y, r.x, r.x + r.w], ['h', r.y + r.h, r.x, r.x + r.w], ['v', r.x, r.y, r.y + r.h], ['v', r.x + r.w, r.y, r.y + r.h]); });
    segs.forEach(([o, c, a, b], i) => { let cov = 0; segs.forEach(([o2, c2, a2, b2], j) => { if (i !== j && o === o2 && Math.abs(c - c2) < eps) cov += Math.max(0, Math.min(b, b2) - Math.max(a, a2)); }); pe += Math.max(0, (b - a) - cov); });
    const li = Math.max(0, (tot - pe) / 2);
    const jan = rooms.reduce((t, r) => t + (r.t === 'qto' ? 1.2 * 1.0 * 1.5 : r.t === 'sala' ? 2.0 * 1.2 : r.t === 'coz' ? 1.5 * 1.0 : r.t === 'ban' ? 0.6 * 0.6 : r.t === 'serv' ? 1.0 : 0), 0);
    return { nome, W: r2(W), D, A, rooms, pe: r2(pe), li: r2(li), jan: r2(jan) };
  }

  function gerar(A, q, suite, bw, bd, opcao, compacta) {
    const m = M(compacta);
    const W = bw < 5 ? Math.min(bw, 4.3) : Math.min(bw, bw >= 6.8 ? 8.0 : 6.6);
    const make = f => {
      if (W < 5) return linear(W, q, suite, m, f, opcao === 2);
      if (W >= 6) return opcao === 2 ? blocos(W, q, suite, m, f) : lateral(W, q, suite, m, f);
      return opcao === 2 ? linear(Math.min(W, 4.6), q, suite, m, f, true) : blocos(W, q, suite, m, f);
    };
    /* ajusta o tamanho dos cômodos para chegar perto da área pedida, sem esticar demais */
    let f = 1, p = make(f);
    for (let i = 0; i < 6; i++) { const nf = Math.max(0.9, Math.min(1.25, f * Math.sqrt(A / p.A))); if (Math.abs(nf - f) < 0.01) break; f = nf; p = make(f); }
    while (p.D > bd && f > 0.86) { f -= 0.03; p = make(f); }
    p.cabe = p.D <= bd + 0.01;
    return p;
  }

  /* ---- desenho ---- */
  const N = (x, d = 2) => x.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  function movel(r, s, X, Y) {
    const x = X + r.x * s, y = Y + r.y * s, w = r.w * s, h = r.h * s, cx = x + w / 2, cy = y + h / 2;
    const st = 'fill="#fff" stroke="#9AA6B8" stroke-width="1"';
    if (r.t === 'qto') { const casal = r.n === 'Suíte' || r.n === 'Quarto 1'; const bw = Math.min(w * 0.6, (casal ? 1.45 : 0.95) * s), bh = Math.min(h * 0.5, 1.95 * s); const bx = cx - bw / 2, by = y + 5; return `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="3" ${st}/><rect x="${bx + 3}" y="${by + 3}" width="${bw - 6}" height="${Math.min(10, bh / 5)}" rx="3" fill="#E6EDF5"/><rect x="${bx}" y="${by + bh * 0.45}" width="${bw}" height="${bh * 0.55}" rx="2" fill="#F4F6F9" stroke="#9AA6B8" stroke-width=".8"/><rect x="${x + 3}" y="${y + h * 0.5}" width="${Math.min(0.55 * s, w * 0.14)}" height="${Math.min(1.5 * s, h * 0.46)}" fill="#E9DCC6" stroke="#B9A27C" stroke-width=".8"/>`; }
    if (r.t === 'sala') { const sw = Math.min(w * 0.6, 2.0 * s), sh = Math.min(h * 0.2, 0.85 * s); return `<rect x="${x + 0.3 * s}" y="${cy - sw / 2}" width="${sh}" height="${sw}" rx="4" ${st}/><rect x="${x + w - 0.35 * s - 6}" y="${cy - sw * 0.35}" width="6" height="${sw * 0.7}" fill="#5B6472"/><rect x="${cx - 0.3 * s}" y="${cy - 0.4 * s}" width="${0.6 * s}" height="${0.8 * s}" rx="3" ${st}/>`; }
    if (r.t === 'coz') { const bc = Math.min(0.6 * s, w / 3); return `<rect x="${x + w - bc - 3}" y="${y + 6}" width="${bc}" height="${Math.max(10, h - 12)}" fill="#EEF1F5" stroke="#9AA6B8"/><circle cx="${x + w - bc / 2 - 3}" cy="${y + h * 0.3}" r="${bc * 0.28}" fill="none" stroke="#9AA6B8"/><rect x="${x + w * 0.22}" y="${cy - 0.45 * s}" width="${Math.min(0.9 * s, w * 0.35)}" height="${0.9 * s}" rx="3" ${st}/>`; }
    if (r.t === 'ban') { const t = Math.min(0.42 * s, h * 0.3); return `<ellipse cx="${x + t + 6}" cy="${y + h - t - 4}" rx="${t * 0.6}" ry="${t * 0.8}" ${st}/><rect x="${x + w - t * 1.5 - 5}" y="${y + 4}" width="${t * 1.5}" height="${t * 1.1}" rx="2" ${st}/><path d="M${x + w - Math.min(0.9 * s, w * 0.4)} ${y + h - 2}v${-Math.min(0.9 * s, h * 0.55)}" stroke="#9CC3E6" stroke-width="1.5"/>`; }
    if (r.t === 'serv') { const t = Math.min(0.6 * s, h * 0.55); return `<rect x="${x + 5}" y="${cy - t / 2}" width="${t}" height="${t}" rx="3" ${st}/><circle cx="${x + 5 + t / 2}" cy="${cy}" r="${t * 0.3}" fill="none" stroke="#9AA6B8"/><rect x="${x + 10 + t}" y="${cy - t / 2}" width="${t * 0.9}" height="${t}" rx="2" ${st}/>`; }
    return '';
  }
  /* portas e janelas em coordenadas da casa (y = 0 na frente) */
  function aberturas(p) {
    const P = [], J = [], rooms = p.rooms, cr = rooms.find(r => r.t === 'circ');
    rooms.forEach(r => {
      if (r.t === 'circ') return;
      if (r.porta === 'frente') P.push({ o: 'h', c: r.y, a: r.x + r.w * 0.66, l: 0.9, ext: 1 });
      else if (r.porta === 'antes') P.push({ o: 'h', c: r.y, a: r.x + r.w * 0.2, l: 0.7 });
      else if (r.porta === 'depois') P.push({ o: 'h', c: r.y + r.h, a: r.x + r.w * 0.2, l: 0.7 });
      else if (cr && (r.porta === 'corr' || r.porta === 'corrD' || r.porta === 'corrE')) {
        const xs = Math.abs(r.x - (cr.x + cr.w)) < 0.05 ? r.x : Math.abs(r.x + r.w - cr.x) < 0.05 ? r.x + r.w : null;
        if (xs !== null) P.push({ o: 'v', c: xs, a: r.y + 0.15, l: r.t === 'ban' ? 0.7 : 0.8 });
        else P.push({ o: 'h', c: r.y, a: r.x + 0.2, l: 0.8 });
      } else if (r.porta === 'corrfim') P.push({ o: 'h', c: r.y, a: (cr ? cr.x : r.x) + 0.05, l: 0.8 });
      /* janela na parede de fora mais longa */
      if (r.t === 'qto' || r.t === 'sala' || r.t === 'coz' || r.t === 'ban' || r.t === 'serv') {
        const lw = r.t === 'ban' ? 0.6 : r.t === 'sala' ? 1.5 : r.t === 'serv' ? 1.0 : 1.2;
        if (r.x < 0.02) J.push({ o: 'v', c: 0, a: r.y + r.h / 2 - lw / 2, l: Math.min(lw, r.h - 0.4) });
        else if (Math.abs(r.x + r.w - p.W) < 0.02) J.push({ o: 'v', c: p.W, a: r.y + r.h / 2 - lw / 2, l: Math.min(lw, r.h - 0.4) });
        else if (r.y < 0.02) J.push({ o: 'h', c: 0, a: r.x + 0.3, l: Math.min(lw, r.w - 0.6) });
        else if (Math.abs(r.y + r.h - p.D) < 0.02) J.push({ o: 'h', c: p.D, a: r.x + r.w / 2 - lw / 2, l: Math.min(lw, r.w - 0.4) });
      }
    });
    if (p.rooms[0] && p.rooms[0].t === 'sala' && p.rooms[0].y < 0.02) J.push({ o: 'h', c: 0, a: p.rooms[0].x + 0.4, l: Math.min(1.5, p.rooms[0].w * 0.4) });
    return { P, J };
  }
  function svg(p, lote) {
    const lw = lote ? lote.tf : p.W + 2, ld = lote ? lote.tp : p.D + 6;
    const s = Math.min(270 / lw, 470 / ld);
    const X = 44, Y = 70, lotW = lw * s, lotH = ld * s, VW = lotW + X * 2, H = Y + lotH + 56;
    const ox = X + 1.5 * s, oy = Y + lotH - 5 * s - p.D * s; /* casa: 1,5 m de uma lateral e 5 m da rua */
    const tx = x => ox + x * s, ty = y => oy + (p.D - y) * s; /* frente da casa embaixo, perto da rua */
    const R = p.rooms.map(r => ({ ...r, sx: tx(r.x), sy: ty(r.y + r.h), sw: r.w * s, sh: r.h * s }));
    const defs = `<defs>
      <pattern id="pGrama" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#6F9A4E"/><path d="M2 3l1 3M8 1l1 3M5 9l1 3M11 8l1 3" stroke="#5E8740" stroke-width="1"/><circle cx="12" cy="12" r=".8" fill="#86B060"/></pattern>
      <pattern id="pMad" width="${Math.max(6, 0.18 * s)}" height="${2.4 * s}" patternUnits="userSpaceOnUse"><rect width="40" height="400" fill="#9A6A41"/><path d="M0 0v${2.4 * s}" stroke="#7E5330" stroke-width="1.2"/><path d="M${Math.max(6, 0.18 * s) / 2} ${0.9 * s}v1" stroke="#7E5330"/><rect x="1" width="${Math.max(6, 0.18 * s) - 2}" height="${2.4 * s}" fill="#A8774B" opacity=".35"/></pattern>
      <pattern id="pPorc" width="${0.9 * s}" height="${0.9 * s}" patternUnits="userSpaceOnUse"><rect width="${0.9 * s}" height="${0.9 * s}" fill="#C4C0B9"/><path d="M0 0H${0.9 * s}M0 0V${0.9 * s}" stroke="#AFAAA2" stroke-width=".8"/></pattern>
      <pattern id="pCer" width="${0.45 * s}" height="${0.45 * s}" patternUnits="userSpaceOnUse"><rect width="${0.45 * s}" height="${0.45 * s}" fill="#ECE9E3"/><path d="M0 0H${0.45 * s}M0 0V${0.45 * s}" stroke="#D2CEC6" stroke-width=".7"/></pattern>
      <pattern id="pPav" width="${0.6 * s}" height="${0.3 * s}" patternUnits="userSpaceOnUse"><rect width="${0.6 * s}" height="${0.3 * s}" fill="#9A9893"/><path d="M0 0H${0.6 * s}M0 0V${0.3 * s}" stroke="#86847F" stroke-width=".8"/></pattern>
      <filter id="sombra" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#000" flood-opacity=".45"/></filter></defs>`;
    const parede = R.map(r => `<rect x="${r.sx}" y="${r.sy}" width="${r.sw}" height="${r.sh}" fill="#151617" stroke="#151617" stroke-width="8"/>`).join('');
    const pisos = R.map(r => `<rect x="${r.sx}" y="${r.sy}" width="${r.sw}" height="${r.sh}" fill="${piso[r.t] || cor[r.t]}"/>`).join('');
    const internas = R.map(r => `<rect x="${r.sx}" y="${r.sy}" width="${r.sw}" height="${r.sh}" fill="none" stroke="#151617" stroke-width="3"/>`).join('');
    const moveis = R.map(r => movel({ ...r, x: (r.sx - ox) / s, y: (r.sy - oy) / s }, s, ox, oy)).join('');
    /* ambientes abertos: tira a parede e deixa só uma linha leve */
    let aberto = '';
    const sa = R.find(r => r.t === 'sala');
    R.filter(r => r.aberto && sa).forEach(co => {
      let d = null;
      if (Math.abs(sa.sx + sa.sw - co.sx) < 1.5) d = `M${co.sx} ${Math.max(co.sy, sa.sy) + 5}V${Math.min(co.sy + co.sh, sa.sy + sa.sh) - 5}`;
      else if (Math.abs(co.sx + co.sw - sa.sx) < 1.5) d = `M${sa.sx} ${Math.max(co.sy, sa.sy) + 5}V${Math.min(co.sy + co.sh, sa.sy + sa.sh) - 5}`;
      else if (Math.abs(co.sy + co.sh - sa.sy) < 1.5) d = `M${Math.max(co.sx, sa.sx) + 5} ${sa.sy}H${Math.min(co.sx + co.sw, sa.sx + sa.sw) - 5}`;
      if (d) aberto += `<path d="${d}" stroke="#C4C0B9" stroke-width="9"/><path d="${d}" stroke="#8F8A82" stroke-width="1" stroke-dasharray="3 3"/>`;
    });
    const { P, J } = aberturas(p);
    const portas = P.map(d => { const L = d.l * s; if (d.o === 'v') { const x = tx(d.c), y1 = ty(d.a), y2 = ty(d.a + d.l), dir = d.c > p.W / 2 ? -1 : 1; return `<path d="M${x} ${y1}V${y2}" stroke="#C4C0B9" stroke-width="9"/><path d="M${x} ${y1}L${x + dir * L} ${y1}" stroke="#151617" stroke-width="1.6"/><path d="M${x + dir * L} ${y1}A${L} ${L} 0 0 ${dir > 0 ? 1 : 0} ${x} ${y2}" fill="none" stroke="#151617" stroke-width=".8"/>`; } const y = ty(d.c), x1 = tx(d.a), x2 = tx(d.a + d.l); return `<path d="M${x1} ${y}H${x2}" stroke="${d.ext ? '#C4C0B9' : '#E9E6E0'}" stroke-width="9"/><path d="M${x1} ${y}L${x1} ${y - L}" stroke="#151617" stroke-width="1.6"/><path d="M${x1} ${y - L}A${L} ${L} 0 0 1 ${x2} ${y}" fill="none" stroke="#151617" stroke-width=".8"/>`; }).join('');
    const janelas = J.filter(j => j.l > 0.3).map(j => j.o === 'v' ? `<path d="M${tx(j.c)} ${ty(j.a)}V${ty(j.a + j.l)}" stroke="#F4F6F8" stroke-width="7"/><path d="M${tx(j.c)} ${ty(j.a)}V${ty(j.a + j.l)}" stroke="#151617" stroke-width="1"/>` : `<path d="M${tx(j.a)} ${ty(j.c)}H${tx(j.a + j.l)}" stroke="#F4F6F8" stroke-width="7"/><path d="M${tx(j.a)} ${ty(j.c)}H${tx(j.a + j.l)}" stroke="#151617" stroke-width="1"/>`).join('');
    const CURTO = { 'A. serviço': 'Serv.', 'Despensa': 'Desp.', 'Banho suíte': 'B. suíte', 'Banheiro': 'WC' };
    const labels = R.filter(r => r.t !== 'circ').map(r => { if ((r.sw - 6) / (r.n.length * 0.68) < 6.5 && CURTO[r.n]) r = { ...r, n: CURTO[r.n] }; const curta = r.sw < 46; const cx = r.sx + r.sw / 2, cy = r.t === 'qto' ? r.sy + r.sh * 0.66 : r.sy + r.sh / 2; const fs = Math.max(6.5, Math.min(10, (r.sw - 6) / (r.n.length * 0.68), r.sh / 2.4)); const escuro = r.t === 'qto'; return `<text x="${cx}" y="${cy - 1}" text-anchor="middle" font-family="Inter" font-size="${fs}" font-weight="800" letter-spacing=".4" fill="${escuro ? '#fff' : '#1B1C1E'}">${r.n.toUpperCase()}</text><text x="${cx}" y="${cy + fs + 1}" text-anchor="middle" font-family="Inter" font-size="${fs - 1.5}" font-weight="600" fill="${escuro ? '#F3E6D6' : '#3A3C40'}">${curta ? '' : `${N(r.w)} × ${N(r.h)}`}</text>${(() => { const pis = { qto: 'piso de madeira', sala: 'porcelanato 60×60', coz: 'porcelanato 60×60', ban: 'cerâmico 45×45', serv: 'cerâmico 45×45', desp: 'cerâmico 45×45' }[r.t]; const f2 = pis ? Math.min(fs - 2.5, (r.sw - 4) / (pis.length * 0.5)) : 0; const ya = Math.max(cy + fs * 2 + 3, Math.min(r.sy + r.sh - 5, cy + fs * 2 + 14)); return pis && ya < r.sy + r.sh - 4 && f2 >= 4.5 ? `<text x="${cx}" y="${ya}" text-anchor="middle" font-family="Inter" font-size="${f2}" font-style="italic" fill="${escuro ? '#E9D8C2' : '#55585E'}" opacity=".9">${pis}</text>` : ''; })()}`; }).join('');
    /* garagem na frente da sala, jardim na frente dos quartos */
    const fy = oy + p.D * s, recuo = Y + lotH - fy;
    const sR = R.find(r => r.t === 'sala');
    const gx0 = sR ? sR.sx - (R.find(r => r.t === 'circ') && sR.sx > ox + 2 ? 0.9 * s : 0) : ox, gx1 = sR ? sR.sx + sR.sw : ox + 3 * s;
    const gw = Math.max(2.6 * s, gx1 - gx0), gxa = Math.min(gx0, X + lotW - gw);
    const garagem = `<rect x="${gxa}" y="${fy + 4}" width="${gw}" height="${recuo - 4}" fill="url(#pPav)"/><text x="${gxa + gw / 2}" y="${fy + recuo / 2 + 4}" text-anchor="middle" font-family="Inter" font-size="10" font-weight="800" letter-spacing="1" fill="#1B1C1E">GARAGEM</text>`;
    const jx = X, jw = Math.max(0, gxa - X);
    const planta1 = (cx, cy, r) => `<g><circle cx="${cx}" cy="${cy}" r="${r}" fill="#3F6B2E"/>${[0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="${cx + Math.cos(a * Math.PI / 180) * r * 0.6}" cy="${cy + Math.sin(a * Math.PI / 180) * r * 0.6}" rx="${r * 0.55}" ry="${r * 0.22}" transform="rotate(${a} ${cx + Math.cos(a * Math.PI / 180) * r * 0.6} ${cy + Math.sin(a * Math.PI / 180) * r * 0.6})" fill="#5D8F42"/>`).join('')}</g>`;
    const jardim = jw > 30 ? `${planta1(jx + jw * 0.3, fy + recuo * 0.45, Math.min(14, jw * 0.18))}${planta1(jx + jw * 0.72, fy + recuo * 0.62, Math.min(11, jw * 0.14))}<text x="${jx + jw / 2}" y="${fy + recuo - 10}" text-anchor="middle" font-family="Inter" font-size="9" font-weight="800" letter-spacing="1" fill="#1E2A16">JARDIM</text>` : '';
    const cotaTxt = (x, y, t, rot) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Inter" font-size="11" font-weight="700" fill="#E9E6E0"${rot ? ` transform="rotate(-90 ${x} ${y})"` : ''}>${t}</text>`;
    return `<svg class="planta hq" viewBox="0 0 ${VW} ${H}" xmlns="http://www.w3.org/2000/svg">${defs}
      <rect width="${VW}" height="${H}" fill="#2A2D31"/>
      <text x="${VW / 2}" y="24" text-anchor="middle" font-family="Space Grotesk, Inter" font-size="${Math.min(15, VW / 23)}" font-weight="700" letter-spacing="1" fill="#fff">MÉTODO CONSTRUÇÃO FINANCIADA</text>
      <text x="${VW / 2}" y="42" text-anchor="middle" font-family="Inter" font-size="${Math.min(9.5, VW / 30)}" font-weight="600" letter-spacing="2" fill="#E8A33D">— IDEIA DE PLANTA —</text>
      <rect x="${X}" y="${Y}" width="${lotW}" height="${lotH}" fill="url(#pGrama)"/>
      <rect x="${X}" y="${Y}" width="${lotW}" height="${lotH}" fill="none" stroke="#DADDE0" stroke-width="1.2"/>
      ${garagem}${jardim}
      <g filter="url(#sombra)">${parede}</g>${pisos}${internas}${aberto}${moveis}${janelas}${portas}${labels}
      <g stroke="#E9E6E0" stroke-width="1"><path d="M${X} ${Y - 10}H${X + lotW}M${X} ${Y - 14}v8M${X + lotW} ${Y - 14}v8"/><path d="M${X - 12} ${Y}V${Y + lotH}M${X - 16} ${Y}h8M${X - 16} ${Y + lotH}h8"/><path d="M${X + lotW + 12} ${oy}V${oy + p.D * s}M${X + lotW + 8} ${oy}h8M${X + lotW + 8} ${oy + p.D * s}h8"/><path d="M${ox} ${Y + lotH + 12}H${ox + p.W * s}M${ox} ${Y + lotH + 8}v8M${ox + p.W * s} ${Y + lotH + 8}v8"/></g>
      ${cotaTxt(X + lotW / 2, Y - 15, N(lw))}${cotaTxt(X - 17, Y + lotH / 2, N(ld), true)}${cotaTxt(X + lotW + 22, oy + p.D * s / 2, `casa ${N(p.D)}`, true)}${cotaTxt(ox + p.W * s / 2, Y + lotH + 26, `casa ${N(p.W)}`)}
      <text x="${VW / 2}" y="${H - 10}" text-anchor="middle" font-family="Inter" font-size="9" fill="#AEB3B9">RUA · frente ${N(lw, 1)} m · imagem ilustrativa</text>
    </svg>`;
  }
  /* painel ao lado da planta: áreas, revestimentos, legenda e dados */
  function painel(p, lote, extra) {
    const a = t => p.rooms.filter(r => t.includes(r.t)).reduce((s2, r) => s2 + r.w * r.h, 0);
    const q = p.rooms.filter(r => r.t === 'qto').length, su = p.rooms.some(r => r.n === 'Suíte');
    return `<div class="ppanel">
      <div class="pp-b"><small>ÁREAS & MATERIAIS</small><div class="pp-at">Área total<b>${N(p.A)} m²</b></div></div>
      <div class="pp-b"><small>REVESTIMENTOS</small>
        <div class="pp-r"><i class="sw mad"></i><span>Piso laminado madeira<em>Quartos · ${N(a(['qto']), 1)} m²</em></span></div>
        <div class="pp-r"><i class="sw porc"></i><span>Porcelanato 60×60<em>Sala, cozinha e corredor · ${N(a(['sala', 'coz', 'circ']), 1)} m²</em></span></div>
        <div class="pp-r"><i class="sw cer"></i><span>Cerâmico 45×45<em>Banheiros e serviço · ${N(a(['ban', 'serv', 'desp']), 1)} m²</em></span></div></div>
      <div class="pp-b"><small>LEGENDA</small><div class="pp-l"><i class="lg1"></i>Parede externa</div><div class="pp-l"><i class="lg2"></i>Parede interna</div><div class="pp-l"><i class="lg3"></i>Porta</div><div class="pp-l"><i class="lg4"></i>Janela</div></div>
      <div class="pp-b"><small>DADOS DA IDEIA</small><dl><dt>Terreno</dt><dd>${lote ? `${N(lote.tf, lote.tf % 1 ? 2 : 0)} × ${N(lote.tp, lote.tp % 1 ? 2 : 0)} m` : '—'}</dd><dt>Tipologia</dt><dd>${q} quarto${q > 1 ? 's' : ''}${su ? ' (1 suíte)' : ''}</dd><dt>Casa</dt><dd>${N(p.W)} × ${N(p.D)} m · térrea</dd><dt>Escala</dt><dd>ilustrativa</dd></dl>${extra || ''}</div>
    </div>`;
  }
  return { gerar, svg, painel };
})();
