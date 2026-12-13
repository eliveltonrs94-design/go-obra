/* App do Método · fachada modelo desenhada a partir da planta (vetor, sem custo)
   Ideia visual, não é projeto. Dois estilos: econômica e premium. */
window.FACHADA = (function () {
  const N = (x, d = 2) => x.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  /* p = planta (W em metros), o = { estilo, cob, telha, pd } */
  function svg(p, o) {
    const prem = o.estilo === 'premium';
    const plat = prem || o.cob === 'platibanda';
    const W = p.W, pd = +o.pd || 2.8, Wt = W + 3.2;
    const s = Math.min(340 / Wt, 52), VW = 380, gx = (VW - W * s) / 2;
    const roofH = plat ? 1.0 : Math.max(0.9, (W / 2) * (o.telha === 'ceramica' ? 0.3 : o.telha === 'fibro' ? 0.15 : 0.1) + 0.25);
    const top = 40, base = top + (roofH + pd + 0.2) * s, VH = base + 70;
    const wallY = base - pd * s, X = gx, R = gx + W * s;
    const wall = prem ? '#F4F1EA' : '#FBF3E2', frame = prem ? '#22262B' : '#FFFFFF', frameS = prem ? '#22262B' : '#9AA6B8';
    const glass = 'url(#vidro)';
    let g = '';
    /* céu e chão */
    g += `<defs><linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFE3F5"/><stop offset="1" stop-color="#F3F7FB"/></linearGradient>
      <linearGradient id="vidro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9CC3E6"/><stop offset=".55" stop-color="#5E89B3"/><stop offset="1" stop-color="#3D6187"/></linearGradient>
      <linearGradient id="madeira" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#A9713F"/><stop offset=".5" stop-color="#C08A55"/><stop offset="1" stop-color="#9A6435"/></linearGradient>
      <pattern id="pedra" width="22" height="12" patternUnits="userSpaceOnUse"><rect width="22" height="12" fill="#8E8A82"/><path d="M0 6h22M11 0v6M4 6v6M17 6v6" stroke="#77736C" stroke-width="1"/></pattern>
      <pattern id="ripa" width="7" height="10" patternUnits="userSpaceOnUse"><rect width="7" height="10" fill="url(#madeira)"/><path d="M6 0v10" stroke="#7A4E28" stroke-width="1.2"/></pattern></defs>
      <rect width="${VW}" height="${VH}" fill="url(#ceu)"/>
      <rect y="${base}" width="${VW}" height="${VH - base}" fill="#8CC08A"/><rect y="${base}" width="${VW}" height="8" fill="#BDB5A6"/>`;
    /* corpo */
    g += `<rect x="${X}" y="${wallY}" width="${W * s}" height="${pd * s}" fill="${wall}" stroke="#14243A" stroke-width="1.5"/>`;
    /* sombra embaixo do beiral */
    if (!plat) g += `<rect x="${X}" y="${wallY}" width="${W * s}" height="7" fill="#000" opacity=".08"/>`;
    /* revestimento premium: painel de ripas + filete de pedra */
    const pw = W * 0.34 * s;
    if (prem) {
      g += `<rect x="${R - pw}" y="${wallY - 1.0 * s}" width="${pw}" height="${(pd + 1.0) * s}" fill="url(#ripa)"/>`;
      g += `<rect x="${X}" y="${wallY + pd * s * 0.62}" width="${W * s * 0.18}" height="${pd * s * 0.38}" fill="url(#pedra)"/>`;
    }
    /* cobertura */
    if (plat) {
      g += `<rect x="${X}" y="${wallY - 1.0 * s}" width="${W * s - (prem ? pw : 0)}" height="${1.0 * s}" fill="${prem ? '#E9E4DA' : wall}" stroke="#14243A" stroke-width="1.5"/>`;
      g += `<rect x="${X - 3}" y="${wallY - 1.0 * s - 4}" width="${W * s + 6}" height="5" fill="${prem ? '#3B3F45' : '#D8D2C4'}"/>`;
      if (prem) g += `<rect x="${X}" y="${wallY}" width="${W * s - pw}" height="5" fill="#FFF7D6" opacity=".9"/>`;
    } else {
      const ov = 0.6 * s, rh = roofH * s, tc = o.telha === 'ceramica' ? '#B5532F' : o.telha === 'fibro' ? '#9BA3AB' : '#6E7780';
      g += `<path d="M${X - ov} ${wallY} L${X + W * s * 0.28} ${wallY - rh} L${R - W * s * 0.28} ${wallY - rh} L${R + ov} ${wallY} Z" fill="${tc}" stroke="#14243A" stroke-width="1.5"/>`;
      if (o.telha === 'ceramica') for (let i = 1; i < 6; i++) { const yy = wallY - rh * i / 6; const t = i / 6; g += `<path d="M${X - ov + (W * s * 0.28 + ov) * t} ${yy}H${R + ov - (W * s * 0.28 + ov) * t}" stroke="#8E3E20" stroke-width="1" opacity=".6"/>`; }
      g += `<rect x="${X - ov}" y="${wallY - 2}" width="${W * s + 2 * ov}" height="5" fill="#F2EEE6" stroke="#14243A" stroke-width="1"/>`;
    }
    /* porta e janelas (frente = sala) */
    const dw = (prem ? 1.0 : 0.85) * s, dh = 2.15 * s, dx = prem ? R - pw - dw - 0.5 * s : X + W * s * 0.62;
    g += `<rect x="${dx}" y="${base - dh}" width="${dw}" height="${dh}" fill="${prem ? '#2E2A26' : '#B98A55'}" stroke="${frameS}" stroke-width="2"/>`;
    g += prem ? `<rect x="${dx + dw - 8}" y="${base - dh * 0.6}" width="3" height="${dh * 0.3}" fill="#C9B27C"/>` : `<circle cx="${dx + dw - 7}" cy="${base - dh * 0.48}" r="2.5" fill="#E8C66A"/>`;
    const jw = (prem ? 2.0 : 1.5) * s, jh = (prem ? 1.5 : 1.2) * s, jx = X + (prem ? W * s * 0.2 : W * s * 0.12), jy = base - (prem ? 2.25 : 2.2) * s;
    if (jx + jw < dx - 6) {
      g += `<rect x="${jx}" y="${jy}" width="${jw}" height="${jh}" fill="${glass}" stroke="${frame}" stroke-width="4"/><path d="M${jx + jw / 2} ${jy}v${jh}" stroke="${frame}" stroke-width="3"/>`;
      g += `<rect x="${jx}" y="${jy}" width="${jw}" height="${jh}" fill="none" stroke="${frameS}" stroke-width="1"/>`;
      if (!prem) g += `<rect x="${jx - 4}" y="${jy + jh}" width="${jw + 8}" height="4" fill="#E4DED2" stroke="#9AA6B8" stroke-width=".8"/>`;
    }
    if (prem) g += `<rect x="${R - pw + 0.35 * s}" y="${wallY + 0.35 * s}" width="${pw - 0.7 * s}" height="${0.55 * s}" fill="${glass}" stroke="${frame}" stroke-width="3"/>`;
    /* calçada, muro baixo, plantas */
    g += `<rect x="${X - 0.4 * s}" y="${base}" width="${W * s + 0.8 * s}" height="6" fill="#D8D2C4"/>`;
    const bush = (cx, r, c) => `<circle cx="${cx}" cy="${base - r * 0.6}" r="${r}" fill="${c}"/><circle cx="${cx + r * 0.8}" cy="${base - r * 0.45}" r="${r * 0.8}" fill="${c}" opacity=".9"/>`;
    g += bush(X - 0.6 * s, 0.55 * s, '#4E9A55') + bush(R + 0.5 * s, 0.6 * s, '#3F8A4A');
    if (prem) {
      g += `<path d="M${X + W * s * 0.04} ${base} v${-1.9 * s}" stroke="#4A6B3A" stroke-width="2"/><ellipse cx="${X + W * s * 0.04}" cy="${base - 2.05 * s}" rx="${0.35 * s}" ry="${0.5 * s}" fill="#2F7A44"/>`;
      g += `<circle cx="${X + W * s * 0.5}" cy="${wallY + 8}" r="3" fill="#FFE9A8"/><circle cx="${X + W * s * 0.15}" cy="${wallY + 8}" r="3" fill="#FFE9A8"/>`;
    }
    /* cota */
    g += `<g stroke="#E8A33D" stroke-width="1.4"><path d="M${X} ${base + 26}h${W * s}M${X} ${base + 22}v8M${R} ${base + 22}v8"/></g><text x="${(X + R) / 2}" y="${base + 42}" text-anchor="middle" font-family="Inter" font-size="11" font-weight="700" fill="#8A5A12">frente da casa ${N(W)} m</text>`;
    g += `<text x="${VW / 2}" y="${VH - 8}" text-anchor="middle" font-family="Inter" font-size="10" fill="#14243A" opacity=".75">${prem ? 'Premium: platibanda, ripado, pedra e esquadria preta' : `Econômica: ${plat ? 'platibanda' : 'telhado aparente'}, pintura clara e esquadria branca`}</text>`;
    return `<svg class="fachada" viewBox="0 0 ${VW} ${VH}" xmlns="http://www.w3.org/2000/svg">${g}</svg>`;
  }
  return { svg };
})();
