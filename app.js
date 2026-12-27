const $ = s => document.querySelector(s);
const ler = (k, p) => { try { return JSON.parse(localStorage.getItem(k)) ?? p; } catch { return p; } };
const salvar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

const DICAS = [
  ['Mira', 'Ajuste a sensibilidade aos poucos', 'Mude um controle por vez e teste no modo de treino.'],
  ['Mira', 'Mire na altura da cabeça', 'Antes de avançar, já deixe a mira na altura do inimigo.'],
  ['Armas', 'Leve dois alcances', 'Combine uma arma de curta distância com uma de média ou longa.'],
  ['Mapas', 'Planeje a queda', 'Áreas movimentadas treinam combate; áreas afastadas dão tempo para equipar.'],
  ['Mapas', 'Antecipe a zona', 'Comece a se mover cedo e procure cobertura no caminho.'],
  ['Áudio', 'Use fones', 'Fones estéreo ajudam a perceber esquerda e direita.']
];
const SENSI = { Samsung: [180,185,170,155,90], Motorola: [185,190,175,160,95], Xiaomi: [175,180,165,150,85], iPhone: [165,175,160,145,80] };
const CAMPOS = ['Geral', 'Ponto vermelho', 'Mira 2x', 'Mira 4x', 'AWM'];
const ARMAS = ['MP40', 'UMP', 'M1887', 'M1014', 'AK', 'SCAR', 'Woodpecker', 'AWM'];
const TIERS = ['—', 'S', 'A', 'B', 'C'];

const cartao = d => `<div class="card"><small class="v">${d[0]}</small><br><b>${d[1]}</b><p>${d[2]}</p></div>`;
const semAcento = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const telas = {
  inicio() {
    return `<h1>Dicas FF</h1>
    <a class="card" href="#busca">🔎 Buscar dicas</a>
    <div class="grid">
      <a class="card" href="#dicas">Dicas</a><a class="card" href="#sensi">Sensibilidade e DPI</a>
      <a class="card" href="#armas">Meta de armas</a><a class="card" href="#audio">Passos e tiros</a>
    </div><h2>Dica em destaque</h2>${cartao(DICAS[0])}`;
  },
  busca() { return `<h1>Busca</h1><input id="q" type="search" aria-label="Buscar" placeholder="Arma, mapa, mira..."><h2>Resultados</h2><div id="res"></div>`; },
  dicas() { return `<h1>Dicas</h1>${DICAS.map(cartao).join('')}`; },
  sensi() {
    const m = ler('marca', 'Samsung');
    return `<h1>Sensibilidade e DPI</h1>
    <select id="marca" aria-label="Marca do celular">${Object.keys(SENSI).map(n => `<option ${n===m?'selected':''}>${n}</option>`).join('')}</select>
    <h2>Ponto de partida</h2><div class="card">${CAMPOS.map((c,i) => `<div class="linha">${c}<b class="v">${SENSI[m][i]}</b></div>`).join('')}</div>
    <div class="card"><b>DPI</b><p>${m === 'iPhone' ? 'O iPhone não permite mudar o DPI: ajuste só no jogo.' : 'Em Opções do desenvolvedor, anote a “Largura mínima” original e aumente aos poucos.'}</p></div>
    <p>Valores de exemplo, não oficiais. Teste no modo de treino.</p>`;
  },
  armas() {
    const t = ler('tiers', {}), data = ler('data', 'nunca');
    const ordem = a => TIERS.indexOf(t[a]) > 0 ? TIERS.indexOf(t[a]) : 9;
    return `<h1>Meta de armas</h1><p>Classifique após cada atualização do jogo. Última edição: ${data}.</p>` +
      [...ARMAS].sort((a,b) => ordem(a) - ordem(b)).map(a => `<div class="card linha"><b>${a}</b>
      <select data-arma="${a}" aria-label="Nível de ${a}">${TIERS.map(x => `<option ${x===(t[a]||'—')?'selected':''}>${x}</option>`).join('')}</select></div>`).join('');
  },
  audio() {
    return `<h1>Passos e tiros</h1><p>Use fones. Sons sintéticos para treinar a direção.</p>
    <div class="grid"><button data-som="passo">Treinar passos</button><button data-som="tiro">Treinar tiros</button></div>
    <div class="card" id="radar">Toque para ouvir</div>
    <div class="grid"><button data-lado="-1">⬅ Esquerda</button><button data-lado="1">Direita ➡</button></div>`;
  }
};

// Áudio: ruído filtrado; o panorama indica o lado e o volume indica a distância.
let ctx, alvo = null;
function tocar(tipo, lado, perto) {
  ctx ??= new (window.AudioContext || window.webkitAudioContext)();
  ctx.resume();
  const dur = tipo === 'tiro' ? 0.18 : 0.09;
  const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
  for (let n = 0; n < 3; n++) {
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner();
    src.buffer = buf; f.type = 'lowpass';
    f.frequency.value = tipo === 'tiro' ? (perto ? 6000 : 1200) : 500;
    g.gain.value = perto ? 0.9 : 0.25; p.pan.value = lado;
    src.connect(f).connect(g).connect(p).connect(ctx.destination);
    src.start(ctx.currentTime + n * (tipo === 'tiro' ? 0.22 : 0.4));
  }
}

function filtrar() {
  const q = semAcento($('#q').value);
  $('#res').innerHTML = DICAS.filter(d => semAcento(d.join(' ')).includes(q)).map(cartao).join('') || '<p>Nada encontrado.</p>';
}
function mostrar() {
  const id = telas[location.hash.slice(1)] ? location.hash.slice(1) : 'inicio';
  $('#tela').innerHTML = telas[id]();
  alvo = null;
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.hash === '#' + id));
  if (id === 'busca') filtrar();
  scrollTo(0, 0);
}

addEventListener('hashchange', mostrar);
addEventListener('input', e => { if (e.target.id === 'q') filtrar(); });
addEventListener('change', e => {
  if (e.target.id === 'marca') { salvar('marca', e.target.value); mostrar(); }
  const a = e.target.dataset.arma;
  if (a) { salvar('tiers', { ...ler('tiers', {}), [a]: e.target.value }); salvar('data', new Date().toLocaleDateString('pt-BR')); mostrar(); }
});
addEventListener('click', e => {
  const { som, lado } = e.target.dataset;
  if (som) {
    alvo = { lado: Math.random() < 0.5 ? -1 : 1, perto: Math.random() < 0.5 };
    $('#radar').textContent = 'De que lado veio?';
    tocar(som, alvo.lado, alvo.perto);
  }
  if (lado && alvo) {
    $('#radar').textContent = `${+lado === alvo.lado ? '✅ Acertou' : '❌ Errou'}: ${alvo.lado < 0 ? '⬅ esquerda' : 'direita ➡'}, ${alvo.perto ? 'perto' : 'longe'}`;
    alvo = null;
  }
});
mostrar();
