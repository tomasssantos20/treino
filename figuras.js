// Figuras animadas e dicas de cada exercício, pelo id do plano.
// Articulações: c cabeça, o ombro, q anca, j joelho, p tornozelo, t ponta do pé, k cotovelo, m mão.
const FIGURAS = (() => {
  const pe = { c: [100, 40], o: [98, 57], q: [97, 94], j: [99, 120], p: [98, 146], t: [110, 148] };
  const chao = '<path d="M20 152H180"/>';
  const banco = '<path d="M40 100H132M54 100V151M120 100V151"/>';
  const F = {
    supino: { fundo: chao + banco, peso: 'disco', f: [
      { c: [48, 86], o: [66, 90], q: [106, 91], j: [136, 96], p: [140, 146], t: [153, 148], k: [84, 101], m: [73, 78] },
      { c: [48, 86], o: [66, 90], q: [106, 91], j: [136, 96], p: [140, 146], t: [153, 148], k: [68, 68], m: [70, 46] }] },
    remada: { fundo: chao, peso: 'disco', f: [
      { c: [131, 66], o: [115, 74], q: [76, 90], j: [96, 118], p: [86, 146], t: [99, 148], k: [116, 97], m: [114, 119] },
      { c: [131, 66], o: [115, 74], q: [76, 90], j: [96, 118], p: [86, 146], t: [99, 148], k: [92, 70], m: [98, 93] }] },
    ombros: { fundo: chao, peso: 'halter', f: [{ ...pe, k: [108, 75], m: [114, 55] }, { ...pe, k: [106, 37], m: [104, 16] }] },
    puxada: { fundo: chao + '<path d="M68 116H104M86 116V151M102 6H112"/><circle cx="109" cy="97" r="5"/>', peso: 'cabo', f: [
      { c: [90, 53], o: [86, 71], q: [86, 107], j: [114, 109], p: [114, 146], t: [127, 148], k: [97, 53], m: [105, 33] },
      { c: [88, 53], o: [82, 71], q: [86, 107], j: [114, 109], p: [114, 146], t: [127, 148], k: [90, 91], m: [105, 75] }] },
    legcurl: { fundo: chao + banco, peso: 'rolo', em: 'p', f: [
      { c: [40, 84], o: [58, 91], q: [97, 91], j: [126, 92], p: [154, 95], t: [160, 105], k: [48, 108], m: [38, 118] },
      { c: [40, 84], o: [58, 91], q: [97, 91], j: [126, 92], p: [124, 64], t: [113, 60], k: [48, 108], m: [38, 118] }] },
    prancha: { fundo: chao, f: [
      { c: [47, 109], o: [63, 119], q: [103, 139], j: [131, 142], p: [159, 145], t: [166, 136], k: [63, 142], m: [42, 145] },
      { c: [46, 104], o: [63, 114], q: [103, 126], j: [131, 135], p: [159, 144], t: [166, 135], k: [63, 142], m: [42, 145] }] },
    saltos: { fundo: chao + '<path d="M118 151V118H172V151"/>', f: [
      { c: [92, 70], o: [82, 86], q: [62, 117], j: [87, 126], p: [70, 146], t: [83, 148], k: [64, 95], m: [46, 104] },
      { c: [104, 23], o: [98, 40], q: [88, 76], j: [110, 88], p: [96, 109], t: [108, 113], k: [114, 27], m: [128, 14] },
      { c: [156, 34], o: [146, 50], q: [130, 84], j: [153, 93], p: [138, 112], t: [151, 114], k: [160, 66], m: [176, 56] }] },
    agach: { fundo: chao, peso: 'disco', f: [{ ...pe, k: [88, 77], m: [92, 57] },
      { c: [115, 74], o: [107, 90], q: [86, 121], j: [114, 125], p: [98, 146], t: [110, 148], k: [94, 108], m: [101, 89] }] },
    romeno: { fundo: chao, peso: 'disco', f: [{ ...pe, k: [101, 79], m: [103, 101] },
      { c: [131, 82], o: [114, 89], q: [78, 100], j: [95, 122], p: [98, 146], t: [110, 148], k: [114, 111], m: [112, 133] }] },
    inclinado: { fundo: chao + '<path d="M60 80L104 126H130M82 103V151M122 126V151"/>', peso: 'disco', f: [
      { c: [73, 73], o: [85, 88], q: [110, 116], j: [138, 118], p: [140, 146], t: [153, 148], k: [104, 95], m: [96, 74] },
      { c: [73, 73], o: [85, 88], q: [110, 116], j: [138, 118], p: [140, 146], t: [153, 148], k: [90, 66], m: [94, 44] }] },
    elev: { fundo: '<path d="M62 14H138M66 4V14M134 4V14"/>', f: [
      { c: [108, 43], o: [98, 58], q: [97, 95], j: [102, 121], p: [90, 144], t: [84, 153], k: [99, 37], m: [100, 15] },
      { c: [107, 24], o: [97, 40], q: [95, 77], j: [102, 103], p: [88, 125], t: [82, 134], k: [81, 29], m: [100, 15] }] },
    copen: { fundo: chao + '<path d="M126 118H178M134 118V151M170 118V151"/>', f: [
      { c: [47, 109], o: [63, 119], q: [102, 136], j: [130, 124], p: [158, 111], t: [165, 102], k: [63, 142], m: [42, 145] },
      { c: [46, 104], o: [63, 114], q: [102, 114], j: [130, 112], p: [158, 110], t: [165, 101], k: [63, 142], m: [42, 145] }] },
    gemeos: { fundo: chao + '<path d="M98 151V141H140V151"/>', peso: 'halter', f: [
      { c: [97, 42], o: [95, 59], q: [94, 95], j: [95, 119], p: [94, 144], t: [108, 138], k: [98, 80], m: [100, 101] },
      { c: [99, 28], o: [97, 45], q: [96, 81], j: [97, 105], p: [98, 130], t: [108, 138], k: [100, 66], m: [102, 87] }] }
  };
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // Desenha a figura; com anima=false mostra só a posição final.
  return (id, anima) => {
    const x = F[id]; if (!x) return '';
    const mexe = anima && !quieto, f = x.f, fim = f[f.length - 1];
    const seq = [f[0], ...f, ...[...f].reverse()], dur = f.length > 2 ? 3.2 : 2.8;
    const an = (a, fn) => mexe ? `<animate attributeName="${a}" dur="${dur}s" repeatCount="indefinite" calcMode="spline" keySplines="${Array(seq.length - 1).fill('.45 0 .55 1').join(';')}" values="${seq.map(fn).join(';')}"/>` : '';
    const linha = js => { const d = s => 'M' + js.map(j => s[j].join(' ')).join('L'); return `<path d="${d(fim)}">${an('d', d)}</path>`; };
    const bola = (j, r, cl) => `<circle class="${cl}" r="${r}" cx="${fim[j][0]}" cy="${fim[j][1]}">${an('cx', s => s[j][0])}${an('cy', s => s[j][1])}</circle>`;
    const em = x.em || 'm', topo = anima ? { supino: 28, remada: 44, legcurl: 48, prancha: 84, copen: 84, inclinado: 24 }[id] || 0 : 0;
    const cabo = x.peso === 'cabo' ? (() => { const c = s => `M107 6L${s.m[0]} ${s.m[1]}`, b = s => `M${s.m[0] - 9} ${s.m[1] + 3}H${s.m[0] + 9}`; return `<g class="f-fundo"><path d="${c(fim)}">${an('d', c)}</path></g><g class="f-barra"><path d="${b(fim)}">${an('d', b)}</path></g>`; })() : '';
    const peso = x.peso === 'disco' ? bola(em, 14, 'f-disco') + bola(em, 3.5, 'f-eixo') : x.peso === 'halter' ? bola(em, 8, 'f-disco') : x.peso === 'rolo' ? bola(em, 7, 'f-disco') : '';
    return `<svg class="fig" viewBox="10 ${topo} 180 ${158 - topo}" aria-hidden="true"><g class="f-fundo">${x.fundo}</g>${cabo}<g class="f-corpo">${linha(['o', 'q', 'j', 'p', 't'])}${bola('c', 9.5, 'f-cab')}</g>${em === 'm' ? '' : peso}<g class="f-braco">${linha(['o', 'k', 'm'])}</g>${em === 'm' ? peso : ''}</svg>`;
  };
})();

const TECNICA = {
  supino: ['Peito, ombros e tríceps', ['Omoplatas juntas e pés firmes no chão.', 'Desce a barra com controlo até ao peito.', 'Empurra sem levantar a anca do banco.']],
  remada: ['Costas e bíceps', ['Tronco inclinado, costas direitas e barriga firme.', 'Puxa em direção ao umbigo, com os cotovelos para trás.', 'Desce devagar, sem balançar o tronco.']],
  ombros: ['Ombros e tríceps', ['Começa com os halteres à altura das orelhas.', 'Aperta glúteos e barriga para não arquear as costas.', 'Sobe até esticar os braços e desce com controlo.']],
  puxada: ['Costas e bíceps', ['Peito aberto e coxas presas debaixo do apoio.', 'Puxa a barra até ao cimo do peito.', 'Volta a subir devagar, até esticar os braços.']],
  legcurl: ['Posteriores da coxa', ['Anca encostada ao banco durante todo o movimento.', 'Puxa os calcanhares em direção aos glúteos.', 'Demora cerca de 3 segundos a descer.']],
  prancha: ['Barriga e lado do tronco', ['Cotovelo mesmo por baixo do ombro.', 'Sobe a anca até o corpo ficar em linha reta.', 'Respira normalmente e não deixes a anca cair.']],
  saltos: ['Potência das pernas', ['Dobra os joelhos e usa os braços para ganhar impulso.', 'Aterra em cima da caixa com os dois pés, sem barulho.', 'Desce a andar, não a saltar.']],
  agach: ['Coxas e glúteos', ['Pés à largura dos ombros e barriga firme.', 'Desce com os joelhos na direção das pontas dos pés.', 'Calcanhares sempre no chão, costas direitas.']],
  romeno: ['Posteriores da coxa e glúteos', ['Joelhos só ligeiramente dobrados.', 'Leva a anca para trás, com a barra junto às pernas.', 'Para quando sentires os posteriores esticar, sem arredondar as costas.']],
  inclinado: ['Parte de cima do peito e ombros', ['Banco inclinado entre 30 e 45 graus.', 'Desce o peso até à parte de cima do peito.', 'Omoplatas juntas do princípio ao fim.']],
  elev: ['Costas e bíceps', ['Começa pendurado, com os braços esticados.', 'Puxa o peito em direção à barra.', 'Desce devagar, sem dar balanço.']],
  copen: ['Adutores e barriga', ['Apoia a perna de cima no banco, cotovelo por baixo do ombro.', 'Sobe a anca até o corpo ficar em linha.', 'Se custar demasiado, apoia o joelho em vez do pé.']],
  gemeos: ['Gémeos', ['Ponta do pé no degrau, calcanhar de fora.', 'Sobe o máximo que conseguires e para 1 segundo.', 'Desce devagar até sentires esticar.']]
};
