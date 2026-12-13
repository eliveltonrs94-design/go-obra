/* App do Método · ideia de planta gerada pelo app (térrea, dentro do lote)
   É uma IDEIA para ter noção de layout e alimentar o quantitativo. Não é projeto. */
window.PLANTA = (function () {
  const C = 0.9; /* circulação */
  const cor = { sala: '#FFF1D6', coz: '#FDE7C2', serv: '#EAF0F7', qto: '#E6F2EA', ban: '#DDEBF7', circ: '#F7F3EA' };
  const r2 = x => Math.round(x * 100) / 100;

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

  /* Opção A: linear (frente → fundo), corredor numa lateral */
  function linear(A, q, suite, bw, bd) {
    const F = faixas(q, suite), S = F.reduce((t, f) => t + f[2], 0);
    let W = Math.min(bw, Math.max(5, Math.sqrt(A * 7.5 / S) * 1.0));
    W = Math.min(bw, Math.max(W, 5));
    let D = A / W; if (D > bd) { D = bd; }
    const k = D / S; const rooms = [];
    let y = 0;
    F.forEach(([t, n, d], i) => {
      const h = d * k;
      if (t === 'sala' || t === 'coz' || t === 'serv') rooms.push({ t, n, x: 0, y, w: W, h });
      else rooms.push({ t, n, x: 0, y, w: W - C, h });
      y += h;
    });
    const zi = rooms.find(r => r.t !== 'sala' && r.t !== 'coz');
    const ze = rooms.filter(r => r.t !== 'serv').slice(-1)[0];
    if (zi && ze) rooms.push({ t: 'circ', n: 'Corredor', x: W - C, y: zi.y, w: C, h: ze.y + ze.h - zi.y });
    return fecha(rooms, W, D, 'Linear: corredor na lateral');
  }

  /* Opção B: duas faixas (social de um lado, quartos do outro) */
  function duasFaixas(A, q, suite, bw, bd) {
    let W = Math.min(bw, Math.max(7, Math.sqrt(A * 1.1)));
    if (W < 7) return linearInv(A, q, suite, bw, bd);
    let D = A / W; if (D > bd) D = bd;
    const ws = W * 0.46, wi = W - ws - C;
    const social = [['sala', 'Sala', 4.2], ['coz', 'Cozinha', 3.2], ['serv', 'Serviço', 1.8]];
    const intima = []; for (let i = 1; i <= q; i++) { intima.push(['qto', i === 1 && suite ? 'Suíte' : `Quarto ${i}`, 3.0]); if (i === 1 && suite) intima.push(['ban', 'Banho suíte', 1.6]); if (i === Math.min(2, q)) intima.push(['ban', 'Banheiro', 1.8]); }
    const rooms = [];
    const put = (L, x, w) => { const S = L.reduce((t, f) => t + f[2], 0), k = D / S; let y = 0; L.forEach(([t, n, d]) => { rooms.push({ t, n, x, y, w, h: d * k }); y += d * k; }); };
    put(social, 0, ws); put(intima, ws + C, wi);
    rooms.push({ t: 'circ', n: 'Circulação', x: ws, y: D * 0.3, w: C, h: D * 0.7 });
    /* frente da circulação vira parte da sala */
    rooms[0].w = ws + C; rooms[0].h = Math.max(rooms[0].h, D * 0.3);
    return fecha(rooms, W, D, 'Duas faixas: social e quartos lado a lado');
  }
  /* lote estreito: variação da linear com sala e cozinha integradas e corredor do outro lado */
  function linearInv(A, q, suite, bw, bd) {
    const p = linear(A, q, suite, bw, bd);
    p.rooms.forEach(r => { r.x = p.W - r.x - r.w; });
    const s = p.rooms.find(r => r.t === 'sala'), c = p.rooms.find(r => r.t === 'coz');
    if (s && c) { s.n = 'Sala e cozinha'; s.h += c.h; p.rooms.splice(p.rooms.indexOf(c), 1); }
    p.nome = 'Linear: sala e cozinha integradas';
    return fecha(p.rooms, p.W, p.D, p.nome);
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

  function espelho(p, nome) {
    p.rooms.forEach(r => { r.x = p.W - r.x - r.w; });
    const s = p.rooms.find(r => r.t === 'sala'), c = p.rooms.find(r => r.t === 'coz');
    if (s && c && (Math.abs(s.x - c.x) < 0.01 || Math.abs((s.x + s.w) - (c.x + c.w)) < 0.01)) { s.n = 'Sala e cozinha'; s.h = r2(s.h + c.h); s.w = Math.max(s.w, c.w); s.x = Math.min(s.x, c.x); p.rooms.splice(p.rooms.indexOf(c), 1); }
    return fecha(p.rooms, p.W, p.D, nome);
  }
  function gerar(A, q, suite, bw, bd, opcao) {
    if (bw >= 7.5) return opcao === 2 ? espelho(duasFaixas(A, q, suite, bw, bd), 'Duas faixas: sala e cozinha integradas') : duasFaixas(A, q, suite, bw, bd);
    return opcao === 2 ? linearInv(A, q, suite, bw, bd) : linear(A, q, suite, bw, bd);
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
    const H = Y + lotH + 44;
    return `<svg class="planta" viewBox="0 0 ${X * 2 + lotW + 26} ${H}" xmlns="http://www.w3.org/2000/svg">
      <rect x="${X}" y="${Y}" width="${lotW}" height="${lotH}" fill="#EAF6EF" stroke="#2F9E68" stroke-width="1.5" stroke-dasharray="6 4"/>
      <rect x="${ox - 4}" y="${oy - 4}" width="${p.W * s + 8}" height="${p.D * s + 8}" fill="none" stroke="#14243A" stroke-width="5"/>
      ${rooms}${walls}${labels}
      <g stroke="#E8A33D" stroke-width="1.4"><path d="M${ox} ${oy + p.D * s + 14}h${p.W * s}M${ox} ${oy + p.D * s + 10}v8M${ox + p.W * s} ${oy + p.D * s + 10}v8"/><path d="M${ox + p.W * s + 14} ${oy}v${p.D * s}M${ox + p.W * s + 10} ${oy}h8M${ox + p.W * s + 10} ${oy + p.D * s}h8"/></g>
      <text x="${ox + p.W * s / 2}" y="${oy + p.D * s + 27}" text-anchor="middle" font-family="Inter" font-size="11" font-weight="700" fill="#8A5A12">${N(p.W)} m</text>
      <text x="${ox + p.W * s + 20}" y="${oy + p.D * s / 2}" font-family="Inter" font-size="11" font-weight="700" fill="#8A5A12" transform="rotate(90 ${ox + p.W * s + 20} ${oy + p.D * s / 2})" text-anchor="middle">${N(p.D)} m</text>
      <text x="${X + lotW / 2}" y="${H - 4}" text-anchor="middle" font-family="Inter" font-size="11" font-weight="700" fill="#2F9E68">RUA · frente ${N(lw, 1)} m</text>
    </svg>`;
  }
  return { gerar, svg };
})();
