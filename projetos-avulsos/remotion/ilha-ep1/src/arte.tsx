import React from "react";

// Personagens e cenários originais em estilo vetorial 2D plano (cabeça preta, olhos brancos, contorno creme).
// Teo (pai), Bia (filha) e Rui (chefe) foram criados para esta demo.

export const COR = {
  creme: "#f4e9d0",
  contorno: "#f8eedb",
  tinta: "#141414",
  salvia: "#9fb59a",
  salviaEsc: "#7f9a7b",
  mostarda: "#d9a441",
  azul: "#7d97ad",
  azulEsc: "#5f7890",
  coral: "#e8735c",
  lilas: "#8e8399",
  madeira: "#b98a5e",
  madeiraEsc: "#9a6f47",
  navy: "#1f2b45",
};

export type Expressao = "normal" | "feliz" | "triste" | "surpreso" | "cansado" | "determinado";
export type Quem = "teo" | "bia" | "rui" | "voce" | "hana" | "davi" | "bento";
type Braco = [number, number]; // [ombro, cotovelo] em graus; 0 = para baixo, positivo = para fora

const ESTILO: Record<Quem, { roupa: string; meia: string; vestido?: boolean; largo?: number }> = {
  voce: { roupa: "#5fa39b", meia: "#e8d9b5" },
  hana: { roupa: "#b4a2d4", meia: "#ffffff" },
  davi: { roupa: "#e0883a", meia: "#e8d9b5", largo: 1.35 },
  bento: { roupa: "#7d8a5a", meia: "#d8d2c4" },
  teo: { roupa: "#5b84a8", meia: "#e8d9b5" },
  bia: { roupa: COR.coral, meia: "#ffffff", vestido: true },
  rui: { roupa: COR.mostarda, meia: "#d8d2c4" },
};

const linhaContorno = (d: string, cor: string, w: number, key?: string) => (
  <g key={key}>
    <path d={d} stroke={COR.contorno} strokeWidth={w + 5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} stroke={cor} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

/** Boneco com os pés em (x, y) e altura h (px). */
export const Boneco: React.FC<{
  quem: Quem;
  x: number;
  y: number;
  h: number;
  expr?: Expressao;
  piscar?: number; // 0..1 (1 = olho fechado)
  bracoE?: Braco;
  bracoD?: Braco;
  passo?: number; // fase da caminhada em radianos (undefined = parado)
  olhar?: number; // deslocamento dos olhos -1..1
  calcaLonga?: number; // 0..1: calça sobrando no chão
  celular?: "E" | "D";
  t?: number; // segundos: liga respiração e troca de peso quando parado
  fase?: number; // defasagem por personagem, para não respirarem juntos
  abre?: number; // 0..1: boca aberta (fala sincronizada, ver anima.ts)
  flip?: boolean;
}> = ({ quem, x, y, h, expr = "normal", piscar = 0, bracoE = [12, 6], bracoD = [12, 6], passo, olhar = 0, calcaLonga = 0, celular, flip, t, fase = 0, abre = 0 }) => {
  const u = h / 100;
  // Boneco 2.0: respiração (sobe/desce), troca de peso (quadril) e cabeça inclinando, só quando parado.
  const vivo = t !== undefined && passo === undefined;
  const tv = t ?? 0;
  const sobeY = vivo ? Math.sin(tv * 1.6 + fase) * 0.9 * u : 0;
  const balX = vivo ? Math.sin(tv * 0.45 + fase * 2) * 1.6 * u : 0;
  const incl = vivo ? Math.sin(tv * 0.7 + fase * 3) * 3 : 0;
  const st = ESTILO[quem];
  const ombroY = -62 * u;
  const quadrilY = st.vestido ? -30 * u : -34 * u;
  const p = passo === undefined ? 0 : Math.sin(passo);
  const perna = (lado: 1 | -1) => {
    const ang = passo === undefined ? 0 : p * 24 * lado;
    const a = (ang * Math.PI) / 180;
    const x0 = lado * 6 * u + balX * 0.6;
    const comp = -quadrilY;
    const x1 = x0 + Math.sin(a) * comp;
    const y1 = quadrilY + Math.cos(a) * comp;
    const xm = x0 + Math.sin(a) * comp * 0.72;
    const ym = quadrilY + Math.cos(a) * comp * 0.72;
    return { x0, x1, y1, xm, ym };
  };
  const braco = (lado: 1 | -1, [o, c]: Braco) => {
    const sx = lado * 14 * (st.largo ?? 1) * u;
    const a1 = (o * Math.PI) / 180;
    const a2 = ((o + c) * Math.PI) / 180;
    const l = 16 * u;
    const ex = sx + lado * Math.sin(a1) * l;
    const ey = ombroY + Math.cos(a1) * l;
    const hx = ex + lado * Math.sin(a2) * l;
    const hy = ey + Math.cos(a2) * l;
    return { sx, ex, ey, hx, hy };
  };
  const pe = [perna(-1), perna(1)];
  const br = [braco(-1, bracoE), braco(1, bracoD)];
  const cabY = -83 * u;
  const r = 17 * u;
  const ol = olhar * 4 * u;
  const altOlho = expr === "surpreso" ? 7 * u : expr === "cansado" ? 2.2 * u : 5 * u;
  const olhoH = Math.max(0.6 * u, altOlho * (1 - piscar));
  const boca = {
    normal: `M${-4 * u} ${-75 * u} L${4 * u} ${-75 * u}`,
    feliz: `M${-5 * u} ${-76.5 * u} Q0 ${-71 * u} ${5 * u} ${-76.5 * u}`,
    triste: `M${-5 * u} ${-73 * u} Q0 ${-77 * u} ${5 * u} ${-73 * u}`,
    cansado: `M${-3 * u} ${-75 * u} L${3 * u} ${-75 * u}`,
    determinado: `M${-5 * u} ${-75.5 * u} Q0 ${-73.5 * u} ${5 * u} ${-75.5 * u}`,
    surpreso: "",
  }[expr];
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <ellipse cx={0} cy={0} rx={22 * u} ry={3.5 * u} fill="#000" opacity={0.12} />
      {/* pernas */}
      {pe.map((q, i) => (
        <g key={i}>
          {linhaContorno(`M${q.x0} ${quadrilY} L${q.x1} ${q.y1}`, COR.tinta, 4.5 * u)}
          <path d={`M${q.xm} ${q.ym} L${q.x1} ${q.y1}`} stroke={st.meia} strokeWidth={5 * u} strokeLinecap="round" />
          <ellipse cx={q.x1 + (i ? 2 : -2) * u} cy={q.y1} rx={5 * u} ry={2.6 * u} fill={COR.tinta} stroke={COR.contorno} strokeWidth={2} />
        </g>
      ))}
      {calcaLonga > 0 ? (
        <g opacity={calcaLonga}>
          {pe.map((q, i) => (
            <path key={i} d={`M${q.x0} ${quadrilY} L${q.x1} ${q.y1 - 1 * u}`} stroke="#6b6f7a" strokeWidth={9 * u} strokeLinecap="round" />
          ))}
          <ellipse cx={-9 * u} cy={-1 * u} rx={10 * u} ry={3.4 * u} fill="#6b6f7a" />
          <ellipse cx={9 * u} cy={-1 * u} rx={10 * u} ry={3.4 * u} fill="#6b6f7a" />
        </g>
      ) : null}
      <g transform={`translate(${balX} ${sobeY})`}>
      {/* tronco */}
      {st.vestido ? (
        <path d={`M${-12 * u} ${-66 * u} L${12 * u} ${-66 * u} L${19 * u} ${-28 * u} L${-19 * u} ${-28 * u} Z`} fill={st.roupa} stroke={COR.contorno} strokeWidth={2.5} strokeLinejoin="round" />
      ) : (
        <rect x={-15 * (st.largo ?? 1) * u} y={-66 * u} width={30 * (st.largo ?? 1) * u} height={33 * u} rx={8 * u} fill={st.roupa} stroke={COR.contorno} strokeWidth={2.5} />
      )}
      {quem === "teo" ? <path d={`M${-5 * u} ${-66 * u} L0 ${-60 * u} L${5 * u} ${-66 * u}`} stroke={COR.contorno} strokeWidth={2} fill="none" /> : null}
      {quem === "rui" ? <path d={`M0 ${-65 * u} L${-3 * u} ${-60 * u} L0 ${-44 * u} L${3 * u} ${-60 * u} Z`} fill={COR.navy} /> : null}
      {/* braços */}
      {br.map((b, i) => (
        <g key={i}>
          {linhaContorno(`M${b.sx} ${ombroY} L${b.ex} ${b.ey} L${b.hx} ${b.hy}`, st.roupa, 6.5 * u)}
          <circle cx={b.hx} cy={b.hy} r={3.8 * u} fill={COR.tinta} stroke={COR.contorno} strokeWidth={2} />
          {celular === (i ? "D" : "E") ? <rect x={b.hx - 4 * u} y={b.hy - 9 * u} width={8 * u} height={13 * u} rx={1.5 * u} fill="#2a2f3a" stroke={COR.contorno} strokeWidth={2} /> : null}
        </g>
      ))}
      <g transform={`rotate(${incl} 0 ${-66 * u})`}>
      {/* cabeça */}
      {quem === "bia" ? (
        <g>
          <circle cx={-14 * u} cy={cabY - 13 * u} r={7 * u} fill={COR.tinta} stroke={COR.contorno} strokeWidth={2.5} />
          <circle cx={14 * u} cy={cabY - 13 * u} r={7 * u} fill={COR.tinta} stroke={COR.contorno} strokeWidth={2.5} />
          <rect x={-18 * u} y={cabY - 9 * u} width={8 * u} height={2.6 * u} rx={1 * u} fill={COR.coral} />
          <rect x={10 * u} y={cabY - 9 * u} width={8 * u} height={2.6 * u} rx={1 * u} fill={COR.coral} />
        </g>
      ) : null}
      {quem === "hana" ? <path d={`M${10 * u} ${cabY - 10 * u} Q${30 * u} ${cabY - 6 * u} ${26 * u} ${cabY + 22 * u} Q${22 * u} ${cabY + 8 * u} ${12 * u} ${cabY + 2 * u} Z`} fill="#3b2a20" stroke={COR.contorno} strokeWidth={2.5} /> : null}
      <circle cx={0} cy={cabY} r={r} fill={COR.tinta} stroke={COR.contorno} strokeWidth={2.5} />
      {quem === "voce" ? <path d={`M${-15 * u} ${cabY - 6 * u} Q${-14 * u} ${cabY - 22 * u} ${-2 * u} ${cabY - 19 * u} L${-6 * u} ${cabY - 26 * u} L${4 * u} ${cabY - 20 * u} L${6 * u} ${cabY - 27 * u} L${12 * u} ${cabY - 17 * u} Q${17 * u} ${cabY - 12 * u} ${15 * u} ${cabY - 5 * u} Q${4 * u} ${cabY - 14 * u} ${-15 * u} ${cabY - 6 * u} Z`} fill="#5a3a22" stroke={COR.contorno} strokeWidth={2} /> : null}
      {quem === "hana" ? <path d={`M${-16 * u} ${cabY - 2 * u} Q${-14 * u} ${cabY - 20 * u} ${2 * u} ${cabY - 18 * u} Q${16 * u} ${cabY - 17 * u} ${16 * u} ${cabY - 4 * u} Q${4 * u} ${cabY - 12 * u} ${-6 * u} ${cabY - 9 * u} Q${-12 * u} ${cabY - 7 * u} ${-16 * u} ${cabY - 2 * u} Z`} fill="#3b2a20" stroke={COR.contorno} strokeWidth={2} /> : null}
      {quem === "davi" ? (
        <g>
          <path d={`M${-16 * u} ${cabY - 5 * u} Q${-15 * u} ${cabY - 20 * u} 0 ${cabY - 20 * u} Q${15 * u} ${cabY - 20 * u} ${16 * u} ${cabY - 5 * u} Z`} fill="#c8453b" stroke={COR.contorno} strokeWidth={2} />
          <rect x={-24 * u} y={cabY - 7 * u} width={14 * u} height={3.5 * u} rx={1.5 * u} fill="#c8453b" stroke={COR.contorno} strokeWidth={1.5} />
        </g>
      ) : null}
      {quem === "bento" ? (
        <g>
          <path d={`M${-12 * u} ${cabY + 6 * u} Q${-10 * u} ${cabY + 26 * u} 0 ${cabY + 30 * u} Q${10 * u} ${cabY + 26 * u} ${12 * u} ${cabY + 6 * u} Q0 ${cabY + 12 * u} ${-12 * u} ${cabY + 6 * u} Z`} fill="#ece6d6" stroke={COR.contorno} strokeWidth={2} />
          <ellipse cx={0} cy={cabY - 13 * u} rx={30 * u} ry={5 * u} fill="#d9b45c" stroke={COR.contorno} strokeWidth={2} />
          <path d={`M${-14 * u} ${cabY - 14 * u} Q${-12 * u} ${cabY - 30 * u} 0 ${cabY - 30 * u} Q${12 * u} ${cabY - 30 * u} ${14 * u} ${cabY - 14 * u} Z`} fill="#d9b45c" stroke={COR.contorno} strokeWidth={2} />
          <rect x={-14 * u} y={cabY - 19 * u} width={28 * u} height={4 * u} fill="#8a5a3a" />
        </g>
      ) : null}
      {quem === "teo" ? <path d={`M${-12 * u} ${cabY - 11 * u} Q${-8 * u} ${cabY - 24 * u} ${-1 * u} ${cabY - 18 * u} Q${4 * u} ${cabY - 27 * u} ${10 * u} ${cabY - 17 * u} Q${15 * u} ${cabY - 16 * u} ${13 * u} ${cabY - 9 * u} Q0 ${cabY - 15 * u} ${-12 * u} ${cabY - 11 * u} Z`} fill="#b8743e" stroke={COR.contorno} strokeWidth={2} /> : null}
      {quem === "rui" ? (
        <g>
          <path d={`M${-16 * u} ${cabY - 2 * u} Q${-15 * u} ${cabY - 12 * u} ${-9 * u} ${cabY - 13 * u}`} stroke="#c9c2b4" strokeWidth={4 * u} fill="none" strokeLinecap="round" />
          <path d={`M${16 * u} ${cabY - 2 * u} Q${15 * u} ${cabY - 12 * u} ${9 * u} ${cabY - 13 * u}`} stroke="#c9c2b4" strokeWidth={4 * u} fill="none" strokeLinecap="round" />
          <rect x={-11 * u + ol} y={cabY - 5 * u} width={9 * u} height={7.5 * u} rx={2 * u} fill="none" stroke={COR.creme} strokeWidth={1.4 * u} />
          <rect x={2 * u + ol} y={cabY - 5 * u} width={9 * u} height={7.5 * u} rx={2 * u} fill="none" stroke={COR.creme} strokeWidth={1.4 * u} />
        </g>
      ) : null}
      {/* olhos */}
      {expr === "feliz" && piscar < 0.5 ? (
        <g stroke={COR.creme} strokeWidth={1.6 * u} fill="none" strokeLinecap="round">
          <path d={`M${-8 * u + ol} ${cabY} Q${-6 * u + ol} ${cabY - 4 * u} ${-4 * u + ol} ${cabY}`} />
          <path d={`M${4 * u + ol} ${cabY} Q${6 * u + ol} ${cabY - 4 * u} ${8 * u + ol} ${cabY}`} />
        </g>
      ) : (
        <g fill={COR.creme}>
          <rect x={-7.6 * u + ol} y={cabY - olhoH / 2 - 1 * u} width={3.2 * u} height={olhoH} rx={1.2 * u} />
          <rect x={4.4 * u + ol} y={cabY - olhoH / 2 - 1 * u} width={3.2 * u} height={olhoH} rx={1.2 * u} />
        </g>
      )}
      {expr === "triste" || expr === "determinado" ? (
        <g stroke={COR.creme} strokeWidth={1.3 * u} strokeLinecap="round">
          <path d={expr === "triste" ? `M${-9 * u} ${cabY - 6 * u} L${-4 * u} ${cabY - 8 * u}` : `M${-9 * u} ${cabY - 8 * u} L${-4 * u} ${cabY - 6 * u}`} />
          <path d={expr === "triste" ? `M${9 * u} ${cabY - 6 * u} L${4 * u} ${cabY - 8 * u}` : `M${9 * u} ${cabY - 8 * u} L${4 * u} ${cabY - 6 * u}`} />
        </g>
      ) : null}
      {abre > 0.06 ? (
        <ellipse cx={0} cy={-74.5 * u} rx={(3.2 + 1.2 * abre) * u} ry={(0.8 + 3.2 * abre) * u} fill={COR.creme} />
      ) : expr === "surpreso" ? (
        <ellipse cx={0} cy={-74 * u} rx={2.4 * u} ry={3 * u} fill={COR.creme} />
      ) : (
        <path d={boca} stroke={COR.creme} strokeWidth={1.4 * u} fill="none" strokeLinecap="round" />
      )}
      </g>
      </g>
    </g>
  );
};

// ---------- cenários (1920 x 1080) ----------

export const Quarto: React.FC<{ manha?: number }> = ({ manha = 1 }) => (
  <g>
    <rect width={1920} height={1080} fill="#d9c7a6" />
    <rect y={760} width={1920} height={320} fill={COR.madeira} />
    <rect x={1240} y={170} width={420} height={330} rx={10} fill={manha ? "#f7d9a0" : "#2c3a5a"} stroke={COR.creme} strokeWidth={14} />
    <line x1={1450} y1={170} x2={1450} y2={500} stroke={COR.creme} strokeWidth={10} />
    <circle cx={1560} cy={260} r={40} fill={manha ? "#fbefc9" : "#e8e2c8"} />
    {/* cama */}
    <rect x={220} y={600} width={760} height={190} rx={30} fill={COR.azul} />
    <rect x={200} y={480} width={60} height={320} rx={20} fill={COR.madeiraEsc} />
    <rect x={260} y={560} width={200} height={80} rx={36} fill={COR.creme} />
    <rect x={430} y={600} width={550} height={120} rx={30} fill={COR.azulEsc} />
    {/* criado-mudo com despertador */}
    <rect x={1020} y={640} width={170} height={150} rx={12} fill={COR.madeiraEsc} />
    <circle cx={1105} cy={600} r={42} fill={COR.coral} stroke={COR.creme} strokeWidth={8} />
    <text x={1105} y={612} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={30} fill={COR.creme}>
      7:58
    </text>
  </g>
);

export const Banheiro: React.FC = () => (
  <g>
    <rect width={1920} height={1080} fill="#a9c2c4" />
    {Array.from({ length: 12 }, (_, i) => (
      <line key={i} x1={i * 170} y1={0} x2={i * 170} y2={760} stroke="#98b2b4" strokeWidth={4} />
    ))}
    <rect y={760} width={1920} height={320} fill="#d8d2c4" />
    {/* espelho */}
    <rect x={980} y={120} width={560} height={640} rx={30} fill="#cfe1e3" stroke={COR.creme} strokeWidth={16} />
    <path d="M1060 200 L1160 160 M1080 260 L1240 190" stroke="#fff" strokeWidth={12} opacity={0.5} strokeLinecap="round" />
    {/* batente com marcas de altura */}
    <rect x={260} y={80} width={60} height={680} fill={COR.madeira} />
    {Array.from({ length: 9 }, (_, i) => (
      <line key={i} x1={262} y1={180 + i * 34} x2={300} y2={180 + i * 34} stroke={COR.madeiraEsc} strokeWidth={4} />
    ))}
  </g>
);

export const Cozinha: React.FC = () => (
  <g>
    <rect width={1920} height={1080} fill={COR.salvia} />
    <rect y={760} width={1920} height={320} fill="#cdb894" />
    <rect x={120} y={430} width={700} height={330} fill={COR.creme} />
    <rect x={120} y={420} width={700} height={30} fill={COR.madeiraEsc} />
    {/* calendário */}
    <g transform="translate(1300 200)">
      <rect width={300} height={340} rx={16} fill="#fff" stroke={COR.creme} strokeWidth={10} />
      <rect width={300} height={90} rx={16} fill={COR.coral} />
      <text x={150} y={62} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={44} fill="#fff">
        SEGUNDA
      </text>
      <text x={150} y={260} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={150} fill={COR.navy}>
        8
      </text>
    </g>
  </g>
);

export const Sala: React.FC<{ noite?: boolean }> = ({ noite }) => (
  <g>
    <rect width={1920} height={1080} fill={noite ? "#5d5a73" : "#e3d3b0"} />
    <rect y={780} width={1920} height={300} fill={noite ? "#4a4258" : COR.madeira} />
    <rect x={160} y={160} width={300} height={220} rx={8} fill={noite ? "#28304a" : "#bcd4dd"} stroke={COR.creme} strokeWidth={12} />
    {noite ? <circle cx={380} cy={230} r={30} fill="#f3ecd2" /> : null}
    {/* sofá */}
    <rect x={620} y={520} width={760} height={200} rx={40} fill={noite ? "#6f8a6c" : COR.salvia} />
    <rect x={580} y={480} width={110} height={260} rx={40} fill={noite ? "#5f795c" : COR.salviaEsc} />
    <rect x={1310} y={480} width={110} height={260} rx={40} fill={noite ? "#5f795c" : COR.salviaEsc} />
    <rect x={660} y={720} width={20} height={60} fill={COR.madeiraEsc} />
    <rect x={1320} y={720} width={20} height={60} fill={COR.madeiraEsc} />
    {/* abajur */}
    <rect x={1560} y={360} width={16} height={420} fill={COR.madeiraEsc} />
    <path d="M1490 360 L1646 360 L1610 270 L1526 270 Z" fill={COR.mostarda} />
    {noite ? <path d="M1500 360 L1636 360 L1760 780 L1376 780 Z" fill="#f6d78c" opacity={0.12} /> : null}
  </g>
);

export const Escritorio: React.FC = () => (
  <g>
    <rect width={1920} height={1080} fill={COR.lilas} />
    <rect y={780} width={1920} height={300} fill="#b6aec0" />
    {[200, 700, 1200].map((x) => (
      <rect key={x} x={x} y={150} width={380} height={240} rx={8} fill="#c9d6dd" stroke={COR.creme} strokeWidth={10} />
    ))}
  </g>
);

export const Mesa: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={0} y={0} width={620} height={40} rx={8} fill={COR.madeira} stroke={COR.creme} strokeWidth={4} />
    <rect x={20} y={40} width={30} height={250} fill={COR.madeiraEsc} />
    <rect x={570} y={40} width={30} height={250} fill={COR.madeiraEsc} />
    <rect x={180} y={-190} width={260} height={170} rx={10} fill="#2a2f3a" stroke={COR.creme} strokeWidth={6} />
    <rect x={290} y={-20} width={40} height={20} fill="#2a2f3a" />
    <rect x={460} y={-60} width={80} height={60} fill="#f2ead4" />
  </g>
);

export const Auditorio: React.FC<{ memoria?: boolean }> = ({ memoria }) => {
  const f = memoria ? "#8c8070" : COR.coral;
  return (
    <g>
      <rect width={1920} height={1080} fill={memoria ? "#6d6457" : "#3d3550"} />
      <rect x={260} y={120} width={1400} height={480} fill={memoria ? "#857a6a" : "#5a4f73"} />
      <path d="M260 120 L560 120 Q480 360 520 600 L260 600 Z" fill={f} />
      <path d="M1660 120 L1360 120 Q1440 360 1400 600 L1660 600 Z" fill={f} />
      <rect x={200} y={600} width={1520} height={70} fill={memoria ? "#9a8d79" : COR.madeira} />
      <rect y={670} width={1920} height={410} fill={memoria ? "#5a5248" : "#2c2638"} />
    </g>
  );
};

/** Fileira de cadeiras do auditório; `vazia` destaca uma cadeira. */
export const Cadeiras: React.FC<{ y: number; vazia?: number; memoria?: boolean; destaque?: number }> = ({ y, vazia, memoria, destaque = 0 }) => (
  <g>
    {Array.from({ length: 9 }, (_, i) => {
      const x = 180 + i * 200;
      const cor = memoria ? "#7a6f60" : "#7d3b4a";
      return (
        <g key={i} transform={`translate(${x} ${y})`}>
          {i === vazia && destaque > 0 ? <ellipse cx={60} cy={-60} rx={120} ry={170} fill="#fff4cf" opacity={0.35 * destaque} /> : null}
          <rect x={0} y={-150} width={120} height={110} rx={18} fill={cor} stroke={COR.creme} strokeWidth={4} />
          <rect x={-6} y={-50} width={132} height={40} rx={12} fill={cor} stroke={COR.creme} strokeWidth={4} />
        </g>
      );
    })}
  </g>
);

export const Rua: React.FC<{ desloc: number }> = ({ desloc }) => (
  <g>
    <rect width={1920} height={1080} fill="#f0c99a" />
    <g transform={`translate(${-(desloc % 960)} 0)`}>
      {Array.from({ length: 6 }, (_, i) => {
        const cores = [COR.azul, COR.coral, COR.mostarda, COR.lilas, COR.salvia, COR.azulEsc];
        const hgt = 360 + ((i * 97) % 220);
        return (
          <g key={i} transform={`translate(${i * 480} 0)`}>
            <rect x={20} y={760 - hgt} width={400} height={hgt} fill={cores[i % 6]} />
            {Array.from({ length: 4 }, (_, k) => (
              <rect key={k} x={60 + (k % 2) * 180} y={800 - hgt + Math.floor(k / 2) * 130} width={130} height={80} fill={COR.creme} opacity={0.7} />
            ))}
          </g>
        );
      })}
    </g>
    <rect y={760} width={1920} height={140} fill="#c9bfae" />
    <rect y={900} width={1920} height={180} fill="#6b6f7a" />
    <g transform={`translate(${-((desloc * 1.6) % 240)} 0)`}>
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x={i * 240} y={980} width={120} height={14} fill={COR.creme} />
      ))}
    </g>
  </g>
);
