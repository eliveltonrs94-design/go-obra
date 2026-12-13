/* App do Método · biblioteca de projetos MCMV da ESANTOS (plantas reais, aprovadas em prefeitura)
   f = frente do lote, d = fundo, A = área da casa (corpo da casa), q = quartos, b = banheiros, s = suíte */
window.PROJETOS = [
  { n: '01', f: 6, d: 30, A: 69.04, q: 2, b: 2, s: false },
  { n: '02', f: 6, d: 33.7, A: 57.81, q: 2, b: 1, s: false },
  { n: '04', f: 6, d: 38.5, A: 52.46, q: 1, b: 1, s: false },
  { n: '05', f: 6, d: 30, A: 54.77, q: 2, b: 1, s: false },
  { n: '06', f: 5, d: 25, A: 48.25, q: 1, b: 1, s: false },
  { n: '07', f: 5.7, d: 26.4, A: 57.97, q: 2, b: 1, s: false },
  { n: '08', f: 8, d: 20, A: 52.04, q: 1, b: 1, s: false },
  { n: '09', f: 7, d: 30, A: 49.99, q: 1, b: 1, s: false },
  { n: '10', f: 6, d: 30, A: 64.65, q: 2, b: 1, s: false },
  { n: '11', f: 5, d: 39.7, A: 53.6, q: 2, b: 1, s: false },
  { n: '12', f: 5, d: 25.1, A: 42.5, q: 1, b: 1, s: false },
  { n: '13', f: 8, d: 20, A: 60.52, q: 2, b: 2, s: true },
  { n: '14', f: 7, d: 25, A: 84.65, q: 3, b: 3, s: true },
  { n: '15', f: 6.25, d: 20, A: 43.87, q: 1, b: 1, s: false },
  { n: '16', f: 8, d: 20, A: 50.39, q: 1, b: 1, s: false },
  { n: '17', f: 8, d: 18.6, A: 51.79, q: 1, b: 2, s: true },
  { n: '18', f: 8, d: 20, A: 75.1, q: 2, b: 2, s: false },
  { n: '19', f: 7, d: 30, A: 57.57, q: 2, b: 2, s: true },
  { n: '20', f: 6.25, d: 20, A: 69.19, q: 2, b: 1, s: false }
];
/* só projetos feitos para o MESMO tamanho de lote (frente e fundo), do mais parecido com o pedido para o menos */
window.PROJETOS.cabem = function (tf, tp, A, q, suite) {
  return window.PROJETOS.filter(p => Math.abs(p.f - tf) <= 0.25 && Math.abs(p.d - tp) <= 1 && p.q === q)
    .map(p => ({ p, k: Math.abs(p.A - A) + (p.s !== suite ? 8 : 0) })).sort((a, b) => a.k - b.k).map(x => x.p);
};
