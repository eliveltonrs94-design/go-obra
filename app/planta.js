/* App do Método · ideia de planta gerada pelo app (térrea, dentro do lote)
   É uma IDEIA para ter noção de layout e alimentar o quantitativo. Não é projeto. */
window.PLANTA = (function () {
  const C = 0.9; /* circulação */
  const cor = { sala: '#FFF1D6', coz: '#FDE7C2', serv: '#EAF0F7', qto: '#E6F2EA', ban: '#DDEBF7', circ: '#F7F3EA' };
  const r2 = x => Math.round(x * 100) / 100;
  /* referências de mercado (casas MCMV em lotes 5×25 a 7×25): social integrada na frente, banheiro entre os quartos, um lado na divisa e vaga no recuo da frente */

  /* profundidades nominais (m) de cada faixa */
  function faixas(q, suite) {
    const L = [['sala', 'Sala', 4.0], ['coz', 'Cozinha', 3.0]];
    for (let i = 1; i <= q; i++) {
      L.push(['qto', i === 1 && suite ? 'Suíte' : `Quarto ${i}`, 3.0]);
      if (i === 1 && suite) L.push(['ban', 'Banho suíte', 1.6]);
      if (i === Math.min(2, q)) L.push(['ban', 'Banheiro', 1.8]);
    }
    L.push(['serv', 'Serviço', 1.6]);
    return L;
  }

  const intimas = (q, suite) => { const L = []; for (let i = 1; i <= q; i++) { L.push(['qto', i === 1 && suite ? 'Suíte' : `Quarto ${i}`, 3.0]); if (i === 1 && suite) L.push(['ban', 'Banho suíte', 1.6]); } return L; };
  const put = (rooms, L, x, w, y0, Dt) => { const S = L.reduce((t, f) => t + f[2], 0), k = Dt / S; let y = y0; L.forEach(([t, n, d]) => { rooms.push({ t, n, x, y, w, h: d * k }); y += d * k; }); };
  const medidas = (A, bw, bd, Wmin) => { let W = Math.min(bw, Math.max(Wmin, Math.sqrt(A * 0.75))); let D = A / W; if (D > bd) { D = bd; W = Math.min(bw, A / D); } return { W, D }; };

  /* Opção 1 (lote com 6 m ou mais de casa): social integrada na frente, corredor central, banheiro entre os quartos */
  function central(A, q, suite, bw, bd) {
    const { W, D } = medidas(A, bw, bd, 6);
    const Ds = Math.min(4.4, Math.max(3.6, D * 0.38)), cw = (W - C) / 2, rooms = [];
    rooms.push({ t: 'sala', n: 'Sala e jantar', x: 0, y: 0, w: W * 0.58, h: Ds });
    rooms.push({ t: 'coz', n: 'Cozinha', x: W * 0.58, y: 0, w: W * 0.42, h: Ds, open: true });
    const I = intimas(q, suite), esq = [], dir = [];
    I.forEach((r, i) => (r[1] === 'Banho suíte' || esq.filter(x => x[0] === 'qto').length < Math.ceil(q / 2) && r[0] === 'qto' && !(dir.length === 0 && i > 0 && q === 1) ? esq : dir).push(r));
    const dq = dir.filter(x => x[0] === 'qto');
    if (dq.length) dir.splice(1, 0, ['ban', 'Banheiro', 1.8]); else dir.unshift(['ban', 'Banheiro', 1.8]);
    dir.push(['serv', 'Serviço', 1.8]);
    put(rooms, esq, 0, cw, Ds, D - Ds); put(rooms, dir, cw + C, cw, Ds, D - Ds);
    rooms.push({ t: 'circ', n: 'Corredor', x: cw, y: Ds, w: C, h: D - Ds });
    return fecha(rooms, W, D, 'Sala, jantar e cozinha integrados na frente e corredor central');
  }
  /* Opção 2 (lote largo): social de um lado, quartos do outro */
  function duasFaixas(A, q, suite, bw, bd) {
    const { W, D } = medidas(A, bw, bd, 7);
    const ws = W * 0.46, wi = W - ws - C, rooms = [];
    const social = [['sala', 'Sala e cozinha', 6.4], ['serv', 'Serviço', 1.8]];
    const I = intimas(q, suite); I.splice(Math.min(I.length, suite ? 3 : 1), 0, ['ban', 'Banheiro', 1.8]);
    put(rooms, social, 0, ws, 0, D); put(rooms, I, ws + C, wi, 0, D);
    rooms.push({ t: 'circ', n: 'Circulação', x: ws, y: 0, w: C, h: D });
    return fecha(rooms, W, D, 'Social de um lado e quartos do outro, com circulação no meio');
  }
  /* Lote estreito: casa comprida, social integrada na frente, corredor lateral, banheiro entre os quartos */
  function linear(A, q, suite, bw, bd, inv) {
    const I = intimas(q, suite); I.splice(Math.min(I.length, suite ? 3 : 1), 0, ['ban', 'Banheiro', 1.8]);
    const rooms = [];
    const fr = inv ? [['sala', 'Sala', 3.8]] : [['sala', 'Sala', 3.6], ['coz', 'Cozinha', 3.0]];
    const fu = inv ? [['coz', 'Cozinha', 3.0], ['serv', 'Serviço', 1.6]] : [['serv', 'Serviço', 1.6]];
    const all = [...fr, ...I, ...fu], S = all.reduce((t, f) => t + f[2], 0);
    let W = Math.min(bw, Math.max(3.3, A / S)), D = A / W; if (D > bd) { D = bd; W = Math.min(bw, A / D); }
    const k = D / S;
    let y = 0; const ini = { y: 0 }, fim = { y: 0 };
    all.forEach(([t, n, d], i) => { const h = d * k, cheio = t === 'sala' || t === 'coz' || t === 'serv'; rooms.push({ t, n, x: cheio ? 0 : C, y, w: cheio ? W : W - C, h, open: !inv && t === 'coz' }); if (i === fr.length) ini.y = y; if (i === fr.length + I.length - 1) fim.y = y + h; y += h; });
    rooms.push({ t: 'circ', n: 'Corredor', x: 0, y: ini.y, w: C, h: fim.y - ini.y });
    return fecha(rooms, W, D, inv ? 'Sala na frente, quartos no meio e cozinha nos fundos' : 'Sala e cozinha integradas na frente e corredor lateral');
  }

  function fecha(rooms, W, D, nome) {
    rooms.forEach(r => { r.x = r2(r.x); r.y = r2(r.y); r.w = r2(r.w); r.h = r2(r.h); });
    /* paredes internas: soma das divisas entre cômodos (metade do perímetro interno de cada cômodo) − contorno */
    const perim = rooms.reduce((t, r) => t + 2 * (r.w + r.h), 0);
    const li = Math.max(0, (perim - 2 * (W + D)) / 2);
    /* janelas: 1/6 da área nos quartos e sala, 1/8 na cozinha, 0,36 m² nos banheiros, 1 m² no serviço */
    const jan = rooms.reduce((t, r) => t + (r.t === 'qto' || r.t === 'sala' ? Math.max(1.2, r.w * r.h / 6) : r.t === 'coz' ? Math.max(1.0, r.w * r.h / 8) : r.t === 'ban' ? 0.36 : r.t === 'serv' ? 1.0 : 0), 0);
    return { nome, W: r2(W), D: r2(D), A: r2(W * D), rooms, pe: r2(2 * (W + D)), li: r2(li), jan: r2(jan) };
  }

  function gerar(A, q, suite, bw, bd, opcao) {
    if (bw >= 7.5) return opcao === 2 ? duasFaixas(A, q, suite, bw, bd) : central(A, q, suite, bw, bd);
    if (bw >= 6.5) return opcao === 2 ? linear(A, q, suite, bw, bd, true) : central(A, q, suite, bw, bd);
    return linear(A, q, suite, bw, bd, opcao === 2);
  }

  /* ---- desenho ---- */
  const N = (x, d = 2) => x.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  function movel(r, s, X, Y) {
    const x = X + r.x * s, y = Y + r.y * s, w = r.w * s, h = r.h * s, cx = x + w / 2, cy = y + h / 2;
    const st = 'fill="#fff" stroke="#9AA6B8" stroke-width="1.2"';
    if (r.t === 'qto') { const bw = Math.min(w * 0.55, 1.4 * s), bh = Math.min(h * 0.6, 1.9 * s); const bx = x + 6, by = cy - bh / 2; return `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="3" ${st}/><rect x="${bx + 3}" y="${by + 3}" width="${bw - 6}" height="${Math.min(10, bh / 5)}" rx="3" fill="#E6EDF5"/>`; }
    if (r.t === 'sala') { const sw = Math.min(w * 0.6, 2.2 * s), sh = Math.min(h * 0.18, 0.8 * s); return `<rect x="${cx - sw / 2}" y="${y + h - sh - 8}" width="${sw}" height="${sh}" rx="4" ${st}/><rect x="${cx - sw / 4}" y="${y + h * 0.35}" width="${sw / 2}" height="${sh * 0.7}" rx="3" ${st}/>`; }
    if (r.t === 'coz') { const bh = Math.min(h - 10, 0.6 * s * 4); return `<rect x="${x + 4}" y="${y + 6}" width="${Math.min(0.6 * s, w / 3)}" height="${bh}" ${st}/><circle cx="${cx + w * 0.12}" cy="${cy}" r="${Math.min(w, h) * 0.16}" ${st}/>`; }
    if (r.t === 'ban') { const t = Math.min(0.45 * s, h * 0.35); return `<ellipse cx="${x + w - t - 6}" cy="${cy}" rx="${t * 0.6}" ry="${t * 0.8}" ${st}/><rect x="${x + 6}" y="${y + 5}" width="${t * 1.2}" height="${t * 0.8}" rx="2" ${st}/>`; }
    if (r.t === 'serv') { const t = Math.min(0.6 * s, h * 0.6); return `<rect x="${x + 6}" y="${cy - t / 2}" width="${t}" height="${t}" rx="3" ${st}/><circle cx="${x + 6 + t / 2}" cy="${cy}" r="${t * 0.3}" fill="none" stroke="#9AA6B8"/>`; }
    return '';
  }
  function svg(p, lote) {
    const lw = lote ? lote.tf : p.W + 2, ld = lote ? lote.tp : p.D + 6;
    const s = Math.min(300 / lw, 420 / ld);
    const X = 30, Y = 16, LX = X - 1.5 * s * 0, lotW = lw * s, lotH = ld * s;
    const ox = X + 1.5 * s, oy = Y + lotH - 5 * s - p.D * s; /* casa: 1,5 m da lateral esquerda e 5 m da rua (vaga sedã) */
    const yy = r => (p.D - r.y - r.h); /* sala na frente (perto da rua) */
    const rooms = p.rooms.map(r => `<rect x="${ox + r.x * s}" y="${oy + yy(r) * s}" width="${r.w * s}" height="${r.h * s}" fill="${cor[r.t]}"/>${movel({ ...r, y: yy(r) }, s, ox, oy)}`).join('');
    const walls = p.rooms.map(r => `<rect x="${ox + r.x * s}" y="${oy + yy(r) * s}" width="${r.w * s}" height="${r.h * s}" fill="none" stroke="#14243A" stroke-width="2"/>`).join('');
    const labels = p.rooms.filter(r => r.t !== 'circ').map(r => { const cx = ox + (r.x + r.w / 2) * s, cy = oy + (yy(r) + r.h / 2) * s; const fs = Math.max(8, Math.min(11, r.w * s / 7)); return `<text x="${cx}" y="${cy - 2}" text-anchor="middle" font-family="Inter" font-size="${fs}" font-weight="700" fill="#14243A">${r.n}</text><text x="${cx}" y="${cy + fs}" text-anchor="middle" font-family="Inter" font-size="${fs - 1.5}" fill="#4B5668">${N(r.w)} × ${N(r.h)}</text>`; }).join('');
    const sa = p.rooms.find(r => r.t === 'sala'), co = p.rooms.find(r => r.t === 'coz' && r.open);
    let aberto = '';
    if (sa && co) { const v = Math.abs(sa.x + sa.w - co.x) < 0.02; const x1 = ox + (v ? co.x : co.x) * s, y1 = oy + (v ? yy(co) : Math.max(yy(co), yy(sa))) * s; const d = v ? `M${x1} ${y1 + 2}v${co.h * s - 4}` : `M${x1 + 2} ${v ? y1 : oy + (yy(co)) * s + (yy(co) > yy(sa) ? 0 : co.h * s)}h${co.w * s - 4}`; aberto = `<path d="${d}" stroke="${cor.sala}" stroke-width="4"/><path d="${d}" stroke="#9AA6B8" stroke-width="1.2" stroke-dasharray="4 3"/>`; }
    const fy = oy + p.D * s, recuo = Y + lotH - fy, cw = 1.8 * s, ch = Math.min(4.3 * s, recuo - 10);
    const carro = ch > 20 ? `<g><rect x="${ox + 0.5 * s}" y="${fy + (recuo - ch) / 2}" width="${cw}" height="${ch}" rx="${cw * 0.3}" fill="#fff" stroke="#9AA6B8" stroke-width="1.2"/><rect x="${ox + 0.5 * s + cw * 0.15}" y="${fy + (recuo - ch) / 2 + ch * 0.22}" width="${cw * 0.7}" height="${ch * 0.22}" rx="3" fill="#DDE5EF"/>${X + lotW - (ox + 0.5 * s + cw) > 115 ? `<text x="${ox + 0.5 * s + cw + 8}" y="${fy + recuo / 2 + 4}" font-family="Inter" font-size="10" font-weight="700" fill="#2F9E68">Vaga (recuo 5 m)</text>` : `<text x="${ox + 0.5 * s + cw / 2}" y="${fy + (recuo - ch) / 2 + ch * 0.75}" text-anchor="middle" font-family="Inter" font-size="9" font-weight="700" fill="#2F9E68">Vaga</text>`}</g>` : '';
    const fundo = oy - Y;
    const quintal = fundo > 50 ? `<text x="${X + lotW / 2}" y="${Y + (fundo - 24) / 2 + 4}" text-anchor="middle" font-family="Inter" font-size="11" font-weight="700" fill="#2F9E68">Quintal</text>` : '';
    const H = Y + lotH + 44;
    return `<svg class="planta" viewBox="0 0 ${X * 2 + lotW + 26} ${H}" xmlns="http://www.w3.org/2000/svg">
      <rect x="${X}" y="${Y}" width="${lotW}" height="${lotH}" fill="#EAF6EF" stroke="#2F9E68" stroke-width="1.5" stroke-dasharray="6 4"/>
      <rect x="${ox - 4}" y="${oy - 4}" width="${p.W * s + 8}" height="${p.D * s + 8}" fill="none" stroke="#14243A" stroke-width="5"/>
      ${rooms}${walls}${aberto}${labels}${carro}${quintal}
      <g stroke="#E8A33D" stroke-width="1.4"><path d="M${ox} ${oy - 14}h${p.W * s}M${ox} ${oy - 18}v8M${ox + p.W * s} ${oy - 18}v8"/><path d="M${ox + p.W * s + 14} ${oy}v${p.D * s}M${ox + p.W * s + 10} ${oy}h8M${ox + p.W * s + 10} ${oy + p.D * s}h8"/></g>
      <text x="${ox + p.W * s / 2}" y="${oy - 20}" text-anchor="middle" font-family="Inter" font-size="11" font-weight="700" fill="#8A5A12">${N(p.W)} m</text>
      <text x="${ox + p.W * s + 20}" y="${oy + p.D * s / 2}" font-family="Inter" font-size="11" font-weight="700" fill="#8A5A12" transform="rotate(90 ${ox + p.W * s + 20} ${oy + p.D * s / 2})" text-anchor="middle">${N(p.D)} m</text>
      <text x="${X + lotW / 2}" y="${H - 4}" text-anchor="middle" font-family="Inter" font-size="11" font-weight="700" fill="#2F9E68">RUA · frente ${N(lw, 1)} m</text>
    </svg>`;
  }
  return { gerar, svg };
})();
