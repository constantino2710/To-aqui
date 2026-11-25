/**
 * Cenário de fundo do tema VC: céu de entardecer (violeta → magenta → pêssego),
 * sol baixo, prédios ao longe e silhuetas de palmeiras nas laterais. Puramente
 * decorativo, fica atrás de todo o conteúdo e não recebe cliques.
 *
 * As palmeiras são geradas aqui (tronco curvo afinando + folhas serrilhadas
 * caídas), então o desenho é nosso e escala sem perder nitidez.
 */

type Ponto = [number, number];

const fmt = (n: number) => n.toFixed(1);

/** Ponto numa curva quadrática de Bézier. */
function bezier(a: Ponto, c: Ponto, b: Ponto, t: number): Ponto {
  const u = 1 - t;
  return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
}

function poligono(pontos: Ponto[]) {
  return `M${pontos.map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join('L')}Z`;
}

/** Faixa ao longo de uma curva, com largura variando por `largura(t)`. */
function faixa(a: Ponto, c: Ponto, b: Ponto, largura: (t: number) => number, passos: number, serrilha = 0) {
  const esq: Ponto[] = [];
  const dir: Ponto[] = [];
  for (let i = 0; i <= passos; i++) {
    const t = i / passos;
    const p = bezier(a, c, b, t);
    const q = bezier(a, c, b, Math.min(t + 0.01, 1));
    const r = bezier(a, c, b, Math.max(t - 0.01, 0));
    const dx = q[0] - r[0];
    const dy = q[1] - r[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    // Serrilha: folíolos alternando comprimento dão o aspecto de folha de coqueiro.
    const w = largura(t) * (serrilha && i % 2 === 1 ? 1 + serrilha : 1);
    // Na serrilha, a ponta do folíolo cai um pouco para trás (para a base).
    const atras = serrilha && i % 2 === 1 ? 4 : 0;
    esq.push([p[0] + nx * w - (dx / len) * atras, p[1] + ny * w - (dy / len) * atras]);
    dir.push([p[0] - nx * w - (dx / len) * atras, p[1] - ny * w - (dy / len) * atras]);
  }
  return poligono([...esq, ...dir.reverse()]);
}

type Palmeira = {
  /** Base do tronco. */
  x: number;
  y: number;
  altura: number;
  /** Deslocamento horizontal do topo (inclinação). */
  inclina: number;
  /** Escala das folhas. */
  copa?: number;
};

function palmeiraPaths({ x, y, altura, inclina, copa = 1 }: Palmeira): string[] {
  const base: Ponto = [x, y];
  const topo: Ponto = [x + inclina, y - altura];
  const ctrl: Ponto = [x + inclina * 0.15, y - altura * 0.55];
  const tronco = faixa(base, ctrl, topo, (t) => 9 - t * 5, 24);

  // Folhas: ângulo de saída (graus, 0 = direita, -90 = para cima) e comprimento.
  const folhas: [number, number][] = [
    [-172, 1.0],
    [-146, 1.1],
    [-118, 0.9],
    [-92, 0.75],
    [-64, 0.95],
    [-34, 1.1],
    [-8, 1.0],
    [160, 0.7],
    [22, 0.7],
  ];
  const paths = [tronco];
  for (const [graus, fator] of folhas) {
    const L = 150 * copa * fator;
    const rad = (graus * Math.PI) / 180;
    const dx = Math.cos(rad);
    const dy = Math.sin(rad);
    // A folha sobe um pouco e cai com o peso: a ponta desce mais quanto mais horizontal.
    const queda = L * (0.45 + 0.6 * Math.abs(dx));
    const fim: Ponto = [topo[0] + dx * L, topo[1] + dy * L * 0.55 + queda];
    const meio: Ponto = [topo[0] + dx * L * 0.55, topo[1] + dy * L * 0.75 - L * 0.08];
    paths.push(faixa(topo, meio, fim, (t) => Math.sin(Math.PI * Math.min(t * 1.1, 1)) * 9 * copa, 34, 0.55));
  }
  // Cocos no encontro das folhas.
  return paths;
}

function Palmeiras({ itens, cor, opacidade }: { itens: Palmeira[]; cor: string; opacidade: number }) {
  return (
    <g fill={cor} opacity={opacidade}>
      {itens.map((p, i) => (
        <g key={i}>
          {palmeiraPaths(p).map((d, j) => (
            <path key={j} d={d} />
          ))}
          <circle cx={p.x + p.inclina - 4} cy={p.y - p.altura + 8} r={7} />
          <circle cx={p.x + p.inclina + 6} cy={p.y - p.altura + 10} r={6} />
        </g>
      ))}
    </g>
  );
}

/** Prédios ao longe, com janelas em faixas horizontais. */
function Predios() {
  const blocos: [number, number, number][] = [
    [520, 120, 230],
    [650, 90, 150],
    [760, 70, 280],
    [850, 110, 190],
    [980, 80, 240],
  ];
  return (
    <g className="cenario-predios">
      {blocos.map(([x, w, h], i) => (
        <g key={i}>
          <rect x={x} y={900 - h} width={w} height={h} rx={6} className="cenario-predio" />
          {Array.from({ length: Math.floor((h - 30) / 22) }, (_, k) => (
            <rect key={k} x={x + 12} y={900 - h + 20 + k * 22} width={w - 24} height={7} rx={3.5} className="cenario-janela" />
          ))}
        </g>
      ))}
    </g>
  );
}

const ESQUERDA_FUNDO: Palmeira[] = [
  { x: 210, y: 900, altura: 430, inclina: 60, copa: 0.75 },
  { x: 40, y: 900, altura: 360, inclina: -20, copa: 0.7 },
];
const ESQUERDA_FRENTE: Palmeira[] = [
  { x: 90, y: 920, altura: 640, inclina: 120, copa: 1.15 },
  { x: 300, y: 920, altura: 520, inclina: 40, copa: 1 },
];
const DIREITA_FUNDO: Palmeira[] = [
  { x: 1230, y: 900, altura: 420, inclina: -50, copa: 0.75 },
  { x: 1410, y: 900, altura: 380, inclina: 30, copa: 0.7 },
];
const DIREITA_FRENTE: Palmeira[] = [
  { x: 1350, y: 920, altura: 660, inclina: -130, copa: 1.15 },
  { x: 1150, y: 920, altura: 500, inclina: -30, copa: 0.95 },
];

export function CenarioPalmeiras() {
  return (
    <div aria-hidden className="cenario pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="cenario-ceu absolute inset-0" />
      <div className="cenario-sol absolute left-1/2 -translate-x-1/2" />
      <svg
        className="absolute inset-x-0 bottom-0 h-[78vh] w-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMax slice">
        <Predios />
      </svg>
      {/* Laterais ancoradas nas bordas: no celular as palmeiras continuam aparecendo. */}
      <svg className="absolute bottom-0 left-0 h-[82vh] w-auto max-w-none -translate-x-[18%]" viewBox="0 0 520 900" preserveAspectRatio="xMinYMax meet">
        <Palmeiras itens={ESQUERDA_FUNDO} cor="var(--palmeira-fundo)" opacidade={1} />
        <Palmeiras itens={ESQUERDA_FRENTE} cor="var(--palmeira)" opacidade={1} />
      </svg>
      <svg className="absolute bottom-0 right-0 h-[82vh] w-auto max-w-none translate-x-[18%]" viewBox="920 0 520 900" preserveAspectRatio="xMaxYMax meet">
        <Palmeiras itens={DIREITA_FUNDO} cor="var(--palmeira-fundo)" opacidade={1} />
        <Palmeiras itens={DIREITA_FRENTE} cor="var(--palmeira)" opacidade={1} />
      </svg>
      <div className="cenario-chao absolute inset-x-0 bottom-0 h-[10vh]" />
    </div>
  );
}
