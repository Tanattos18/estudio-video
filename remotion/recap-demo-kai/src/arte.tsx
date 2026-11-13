import React from "react";
import { random } from "remotion";

// Arte original da demo (personagens, cenários e efeitos desenhados aqui em SVG).
// Nada foi copiado de outra obra: Kai, Garon e o mestre são personagens próprios.

export type Olhos = "normal" | "bravo" | "fechado" | "arregalado" | "brilho" | "triste";
export type Boca = "neutro" | "triste" | "sorriso" | "riso" | "desdem" | "sangue" | "grito";
export type Quem = "kai" | "garon" | "mestre" | "colega";

const PALETA: Record<Quem, { pele: string; sombra: string; cabelo: string; cabeloSombra: string; iris: string; roupa: string; roupaSombra: string; detalhe: string }> = {
  kai: { pele: "#f2c9a5", sombra: "#d39b78", cabelo: "#1b1d2b", cabeloSombra: "#0d0e16", iris: "#5b3a23", roupa: "#4a5a7a", roupaSombra: "#36425c", detalhe: "#c8283a" },
  garon: { pele: "#f4d6bf", sombra: "#d9ac90", cabelo: "#ecebf5", cabeloSombra: "#b4afd0", iris: "#8b4dff", roupa: "#4b2a7a", roupaSombra: "#341c57", detalhe: "#e2b04a" },
  mestre: { pele: "#bff6ff", sombra: "#7fdcef", cabelo: "#f2feff", cabeloSombra: "#a8eefc", iris: "#ffffff", roupa: "#5fc8e6", roupaSombra: "#3fa6c6", detalhe: "#e9fdff" },
  colega: { pele: "#e8bd98", sombra: "#c99474", cabelo: "#3a2a22", cabeloSombra: "#241a15", iris: "#3a2a22", roupa: "#6b7a5a", roupaSombra: "#505c43", detalhe: "#9aa77f" },
};

const Olho: React.FC<{ cx: number; cy: number; tipo: Olhos; iris: string; lado: 1 | -1 }> = ({ cx, cy, tipo, iris, lado }) => {
  if (tipo === "fechado") return <path d={`M${cx - 24} ${cy} Q${cx} ${cy + 10} ${cx + 24} ${cy}`} stroke="#111" strokeWidth={5} fill="none" strokeLinecap="round" />;
  const amendoa = `M${cx - 26} ${cy} C${cx - 14} ${cy - 15} ${cx + 14} ${cy - 15} ${cx + 26} ${cy} C${cx + 14} ${cy + 10} ${cx - 14} ${cy + 10} ${cx - 26} ${cy} Z`;
  const r = tipo === "arregalado" ? 6 : 10;
  const corIris = tipo === "brilho" ? "#ffd23f" : iris;
  const id = `o${cx}${cy}${tipo}`;
  return (
    <g>
      <clipPath id={id}>
        <path d={amendoa} />
      </clipPath>
      <path d={amendoa} fill={tipo === "brilho" ? "#fff6c9" : "#fff"} />
      <g clipPath={`url(#${id})`}>
        <circle cx={cx + 2 * lado} cy={cy - 1} r={r + 3} fill={corIris} />
        {tipo === "brilho" ? <circle cx={cx + 2 * lado} cy={cy - 1} r={r - 2} fill="#fff4b0" /> : <circle cx={cx + 2 * lado} cy={cy - 1} r={r - 5} fill="#111" />}
        <circle cx={cx + 6 * lado} cy={cy - 6} r={3} fill="#fff" />
      </g>
      <path d={`M${cx - 28} ${cy + 1} C${cx - 14} ${cy - 17} ${cx + 14} ${cy - 17} ${cx + 28} ${cy - 2}`} stroke="#111" strokeWidth={5} fill="none" strokeLinecap="round" />
      {tipo === "brilho" ? <circle cx={cx} cy={cy} r={34} fill="#ffd23f" opacity={0.25} /> : null}
    </g>
  );
};

const Sobrancelha: React.FC<{ cx: number; cy: number; tipo: Olhos; lado: 1 | -1; cor: string }> = ({ cx, cy, tipo, lado, cor }) => {
  const y = cy - 30;
  // lado = 1 para o olho esquerdo (na tela). Bravo: ponta de dentro desce.
  const dentro = tipo === "bravo" || tipo === "brilho" ? 10 : tipo === "triste" ? -10 : tipo === "arregalado" ? -8 : 0;
  const xi = cx + 24 * lado;
  const xe = cx - 26 * lado;
  return <path d={`M${xe} ${y - 2} Q${cx} ${y - 10 + (tipo === "arregalado" ? -6 : 0)} ${xi} ${y + dentro}`} stroke={cor} strokeWidth={9} fill="none" strokeLinecap="round" />;
};

const BocaDesenho: React.FC<{ tipo: Boca }> = ({ tipo }) => {
  const traco = { stroke: "#5a2a22", strokeWidth: 4.5, fill: "none", strokeLinecap: "round" } as const;
  switch (tipo) {
    case "triste":
      return <path d="M184 268 Q200 258 216 268" {...traco} />;
    case "sorriso":
      return <path d="M180 260 Q200 276 220 258" {...traco} />;
    case "desdem":
      return <path d="M182 266 Q206 268 224 252" {...traco} />;
    case "riso":
      return <path d="M176 256 Q200 256 224 256 Q218 290 200 290 Q182 290 176 256 Z" fill="#6b1d1d" stroke="#3a0f0f" strokeWidth={3} />;
    case "grito":
      return <ellipse cx={200} cy={268} rx={14} ry={18} fill="#6b1d1d" stroke="#3a0f0f" strokeWidth={3} />;
    case "sangue":
      return (
        <g>
          <path d="M184 266 Q200 260 216 266" {...traco} />
          <path d="M215 266 C218 280 214 292 218 306" stroke="#b3121f" strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      );
    default:
      return <path d="M188 264 L212 264" {...traco} />;
  }
};

/** Busto em 3/4 frente. Caixa local 400 x 520, centro em x=200. */
export const Busto: React.FC<{ quem: Quem; olhos?: Olhos; boca?: Boca; x: number; y: number; s?: number; flip?: boolean; pingente?: boolean; ferido?: boolean }> = ({
  quem,
  olhos = "normal",
  boca = "neutro",
  x,
  y,
  s = 1,
  flip,
  pingente,
  ferido,
}) => {
  const p = PALETA[quem];
  const rosto = "M120 170 C120 92 280 92 280 170 C280 245 242 298 200 306 C158 298 120 245 120 170 Z";
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) translate(-200 0)`}>
      {quem === "garon" ? <path d="M108 170 C88 260 76 380 64 520 L336 520 C324 380 312 260 292 170 Z" fill={p.cabeloSombra} /> : null}
      {/* roupa */}
      <path d="M30 520 C45 405 125 352 200 346 C275 352 355 405 370 520 Z" fill={p.roupa} />
      <path d="M30 520 C45 405 125 352 200 346 L170 520 Z" fill={p.roupaSombra} />
      <path d="M200 346 L156 354 L206 470 Z" fill={p.detalhe} opacity={quem === "kai" ? 0.35 : 0.9} />
      <path d="M200 346 L244 354 L194 470 Z" fill={p.detalhe} opacity={quem === "kai" ? 0.25 : 0.7} />
      {/* pescoço */}
      <path d="M172 270 L228 270 L232 352 Q200 368 168 352 Z" fill={p.sombra} />
      {pingente ? (
        <g>
          <path d="M175 352 Q200 400 225 352" stroke="#3a2a1a" strokeWidth={3} fill="none" />
          <path d="M200 396 C214 410 214 430 200 444 C186 430 186 410 200 396 Z" fill="#3fd1b0" stroke="#1d7f6a" strokeWidth={3} />
          <rect x={194} y={390} width={12} height={8} rx={2} fill="#e2b04a" />
        </g>
      ) : null}
      {/* orelhas e rosto */}
      <ellipse cx={120} cy={192} rx={12} ry={20} fill={p.sombra} />
      <ellipse cx={280} cy={192} rx={12} ry={20} fill={p.sombra} />
      <path d={rosto} fill={p.pele} />
      <path d="M150 268 C170 296 230 296 250 268 C240 290 220 304 200 306 C180 304 160 290 150 268 Z" fill={p.sombra} opacity={0.6} />
      <path d="M120 165 C150 190 250 190 280 165 L280 150 L120 150 Z" fill={p.sombra} opacity={0.75} />
      {/* olhos, sobrancelhas, nariz, boca */}
      <Olho cx={162} cy={200} tipo={olhos} iris={p.iris} lado={1} />
      <Olho cx={238} cy={200} tipo={olhos} iris={p.iris} lado={-1} />
      <Sobrancelha cx={162} cy={200} tipo={olhos} lado={1} cor={quem === "mestre" ? "#f2feff" : quem === "garon" ? "#b4afd0" : "#111"} />
      <Sobrancelha cx={238} cy={200} tipo={olhos} lado={-1} cor={quem === "mestre" ? "#f2feff" : quem === "garon" ? "#b4afd0" : "#111"} />
      <path d="M201 210 L194 238 L206 240" stroke={p.sombra} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <BocaDesenho tipo={boca} />
      {ferido ? (
        <g>
          <ellipse cx={252} cy={236} rx={20} ry={13} fill="#8a4a6a" opacity={0.45} />
          <path d="M140 140 L158 160" stroke="#b3121f" strokeWidth={4} strokeLinecap="round" />
          <path d="M240 128 L250 150 L244 172" stroke="#b3121f" strokeWidth={4} fill="none" strokeLinecap="round" />
        </g>
      ) : null}
      {/* cabelo */}
      {quem === "kai" ? (
        <g>
          <path
            d="M110 182 C96 120 108 70 150 48 L134 14 L180 40 L200 0 L224 38 L268 12 L254 50 C296 70 306 122 290 182 L276 140 L264 168 L248 118 L232 152 L214 110 L196 152 L178 116 L162 160 L148 126 L130 172 Z"
            fill={p.cabelo}
          />
          <path d="M214 110 L224 38 L244 46 L232 152 Z" fill="#e8ecf5" />
          <path d="M116 150 C160 128 240 128 284 150 L284 170 C240 150 160 150 116 170 Z" fill={p.detalhe} />
          <path d="M282 152 L346 176 L336 196 L280 170 Z" fill="#9c1d2c" />
        </g>
      ) : null}
      {quem === "garon" ? (
        <g>
          <path d="M110 186 C100 112 148 58 200 56 C252 58 300 112 290 186 L270 128 L252 164 L232 108 L206 150 L180 106 L160 160 L138 124 Z" fill={p.cabelo} />
          <path d="M150 64 L200 56 L170 112 Z" fill="#fff" opacity={0.6} />
          <circle cx={200} cy={92} r={10} fill={p.detalhe} />
        </g>
      ) : null}
      {quem === "colega" ? <path d="M114 176 C104 104 160 62 202 64 C250 66 300 110 286 178 L270 130 C230 112 170 112 130 132 Z" fill={p.cabelo} /> : null}
      {quem === "mestre" ? (
        <g>
          <circle cx={200} cy={62} r={30} fill={p.cabelo} />
          <rect x={186} y={40} width={28} height={8} fill={p.detalhe} />
          <path d="M132 232 C140 330 176 430 200 500 C224 430 260 330 268 232 C246 268 154 268 132 232 Z" fill={p.cabelo} />
          <path d="M132 168 C116 196 108 230 112 260" stroke={p.cabelo} strokeWidth={10} fill="none" strokeLinecap="round" />
          <path d="M268 168 C284 196 292 230 288 260" stroke={p.cabelo} strokeWidth={10} fill="none" strokeLinecap="round" />
        </g>
      ) : null}
    </g>
  );
};

/** Corpo inteiro em silhueta com volume (caixa local 200 x 300, chão em y=300). */
export type Pose = { cabeca: [number, number]; ombro: [number, number]; quadril: [number, number]; bracos: [number, number][][]; pernas: [number, number][][] };
export const POSES: Record<string, Pose> = {
  guarda: { cabeca: [100, 40], ombro: [100, 72], quadril: [100, 158], bracos: [[[100, 80], [70, 112], [92, 96]], [[100, 80], [134, 108], [118, 84]]], pernas: [[[100, 158], [72, 226], [56, 298]], [[100, 158], [128, 226], [146, 298]]] },
  soco: { cabeca: [112, 44], ombro: [106, 76], quadril: [96, 160], bracos: [[[106, 80], [152, 84], [198, 78]], [[102, 82], [80, 112], [96, 122]]], pernas: [[[96, 160], [60, 222], [40, 298]], [[96, 160], [132, 226], [152, 298]]] },
  voando: { cabeca: [100, 46], ombro: [100, 78], quadril: [100, 160], bracos: [[[100, 84], [68, 52], [44, 24]], [[100, 84], [136, 56], [162, 34]]], pernas: [[[100, 160], [80, 228], [96, 290]], [[100, 160], [126, 222], [154, 270]]] },
  riso: { cabeca: [100, 44], ombro: [100, 76], quadril: [100, 160], bracos: [[[100, 82], [74, 118], [96, 140]], [[100, 82], [128, 116], [106, 140]]], pernas: [[[100, 160], [84, 230], [80, 298]], [[100, 160], [116, 230], [120, 298]]] },
  parado: { cabeca: [100, 40], ombro: [100, 72], quadril: [100, 158], bracos: [[[100, 80], [82, 120], [78, 160]], [[100, 80], [118, 120], [122, 160]]], pernas: [[[100, 158], [90, 228], [86, 298]], [[100, 158], [110, 228], [114, 298]]] },
};

export const Corpo: React.FC<{ pose: Pose; cor: string; corRoupa?: string; x: number; y: number; s?: number; rot?: number; flip?: boolean; detalhe?: string; cabelo?: string }> = ({
  pose,
  cor,
  corRoupa,
  x,
  y,
  s = 1,
  rot = 0,
  flip,
  detalhe,
  cabelo,
}) => {
  const linha = (pts: [number, number][]) => pts.map((q, i) => `${i ? "L" : "M"}${q[0]} ${q[1]}`).join(" ");
  const [ox, oy] = pose.ombro;
  const [qx, qy] = pose.quadril;
  const roupa = corRoupa ?? cor;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s}) translate(-100 -150)`}>
      {pose.pernas.map((p, i) => (
        <path key={`p${i}`} d={linha(p)} stroke={cor} strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      ))}
      <path d={`M${ox - 26} ${oy} L${ox + 26} ${oy} L${qx + 40} ${qy + 46} L${qx - 40} ${qy + 46} Z`} fill={roupa} />
      {detalhe ? <rect x={qx - 30} y={qy - 12} width={60} height={12} fill={detalhe} /> : null}
      {pose.bracos.map((p, i) => (
        <path key={`b${i}`} d={linha(p)} stroke={roupa} strokeWidth={20} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      ))}
      <circle cx={pose.cabeca[0]} cy={pose.cabeca[1]} r={23} fill={cor} />
      {cabelo ? <path d={`M${pose.cabeca[0] - 26} ${pose.cabeca[1] - 2} L${pose.cabeca[0] - 18} ${pose.cabeca[1] - 30} L${pose.cabeca[0]} ${pose.cabeca[1] - 22} L${pose.cabeca[0] + 14} ${pose.cabeca[1] - 34} L${pose.cabeca[0] + 26} ${pose.cabeca[1] - 4} Z`} fill={cabelo} /> : null}
    </g>
  );
};

/** Montanha com templo ao amanhecer. Caixa 1800 x 860. */
export const Templo: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <defs>
      <linearGradient id="ceuTemplo" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1f2c5c" />
        <stop offset="0.55" stopColor="#7a5aa0" />
        <stop offset="1" stopColor="#f2a65a" />
      </linearGradient>
    </defs>
    <rect width={1800} height={860} fill="url(#ceuTemplo)" />
    <circle cx={1350} cy={560} r={120} fill="#ffd9a0" opacity={0.8} />
    <path d={`M0 640 L220 420 L420 600 L640 360 L900 620 L1150 400 L1400 610 L1600 450 L1800 600 L1800 860 L0 860 Z`} fill="#3a2f5e" transform={`translate(${-t * 8} 0)`} />
    <path d="M-50 860 L300 560 L620 720 L1000 300 L1220 700 L1400 600 L1850 860 Z" fill="#251d3d" />
    {/* templo no pico */}
    <g transform="translate(1000 300)">
      <rect x={-70} y={-120} width={140} height={120} fill="#5a1620" />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${-130 + i * 30} ${-120 - i * 70} Q0 ${-160 - i * 70} ${130 - i * 30} ${-120 - i * 70} L${100 - i * 26} ${-95 - i * 70} L${-100 + i * 26} ${-95 - i * 70} Z`} fill="#141020" />
      ))}
      <rect x={-50} y={-270} width={100} height={150} fill="#6d1d28" />
      <circle cx={0} cy={-60} r={14} fill="#ffcf6b" />
    </g>
    {Array.from({ length: 18 }, (_, i) => (
      <circle key={i} cx={(random(`n${i}`) * 1800 + t * 30 * (0.5 + random(`v${i}`))) % 1800} cy={120 + random(`y${i}`) * 400} r={2 + random(`r${i}`) * 3} fill="#fff" opacity={0.5} />
    ))}
  </g>
);

/** Arena de pedra com plateia. Caixa 1800 x 860. */
export const Arena: React.FC<{ t: number; agito?: number; escura?: boolean }> = ({ t, agito = 0, escura }) => (
  <g>
    <rect width={1800} height={860} fill={escura ? "#141019" : "#3d4f7a"} />
    {[0, 1, 2].map((fila) =>
      Array.from({ length: 34 }, (_, i) => {
        const x = i * 56 + (fila % 2) * 28 - 20;
        const y = 120 + fila * 80;
        const pulo = agito * Math.max(0, Math.sin(t * 9 + i * 1.7 + fila)) * 16;
        return (
          <g key={`${fila}-${i}`} transform={`translate(${x} ${y - pulo})`}>
            <circle cx={0} cy={0} r={18} fill={escura ? "#22182b" : ["#1a2240", "#232c4f", "#151b33"][fila]} />
            <path d="M-26 60 Q0 10 26 60 Z" fill={escura ? "#22182b" : ["#1a2240", "#232c4f", "#151b33"][fila]} />
          </g>
        );
      }),
    )}
    <rect y={330} width={1800} height={40} fill={escura ? "#2a1f2f" : "#7a2430"} />
    {Array.from({ length: 9 }, (_, i) => (
      <path key={i} d={`M${100 + i * 200} 330 l40 0 l0 90 l-20 -16 l-20 16 Z`} fill="#e2b04a" opacity={escura ? 0.3 : 1} />
    ))}
    <ellipse cx={900} cy={860} rx={1200} ry={470} fill={escura ? "#2e2a33" : "#9a948a"} />
    <ellipse cx={900} cy={860} rx={1000} ry={380} fill={escura ? "#26222b" : "#b5afa3"} />
    <ellipse cx={900} cy={860} rx={520} ry={190} fill="none" stroke={escura ? "#3a3440" : "#8e877b"} strokeWidth={8} />
  </g>
);

/** Linhas de velocidade em volta de um centro (anime/manhwa). */
export const Linhas: React.FC<{ cx: number; cy: number; t: number; cor?: string; n?: number; raioMin?: number; opacidade?: number }> = ({ cx, cy, t, cor = "#fff", n = 60, raioMin = 260, opacidade = 0.8 }) => (
  <g opacity={opacidade}>
    {Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + random(`a${i}`) * 0.05;
      const r1 = raioMin + random(`r${i}${Math.floor(t * 12)}`) * 160;
      const r2 = 1600;
      const lw = 2 + random(`w${i}`) * 6;
      return <line key={i} x1={cx + Math.cos(a) * r1} y1={cy + Math.sin(a) * r1} x2={cx + Math.cos(a) * r2} y2={cy + Math.sin(a) * r2} stroke={cor} strokeWidth={lw} />;
    })}
  </g>
);

/** Estrela de impacto serrilhada. */
export const Explosao: React.FC<{ cx: number; cy: number; r: number; cor: string; pontas?: number; giro?: number }> = ({ cx, cy, r, cor, pontas = 16, giro = 0 }) => {
  const pts = Array.from({ length: pontas * 2 }, (_, i) => {
    const a = (i / (pontas * 2)) * Math.PI * 2 + giro;
    const rr = i % 2 === 0 ? r : r * (0.5 + random(`e${i}`) * 0.15);
    return `${cx + Math.cos(a) * rr},${cy + Math.sin(a) * rr}`;
  });
  return <polygon points={pts.join(" ")} fill={cor} />;
};

/** Partículas subindo (energia). */
export const Particulas: React.FC<{ t: number; cor: string; n?: number; largura?: number; altura?: number; x0?: number }> = ({ t, cor, n = 50, largura = 1800, altura = 860, x0 = 0 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const v = 60 + random(`pv${i}`) * 140;
      const y = altura - ((random(`py${i}`) * altura + t * v) % altura);
      const x = x0 + random(`px${i}`) * largura + Math.sin(t * 2 + i) * 14;
      return <circle key={i} cx={x} cy={y} r={2 + random(`pr${i}`) * 5} fill={cor} opacity={0.4 + random(`po${i}`) * 0.5} />;
    })}
  </g>
);
