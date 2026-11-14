import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadGrotesk } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import legendas from "../public/legendas.json";

// Identidade Akylla Studio (akyllastudio.github.io), versão clara.
const { fontFamily: TITULO } = loadGrotesk("normal", { weights: ["500", "700"], subsets: ["latin"] });
const { fontFamily: TEXTO } = loadInter("normal", { weights: ["500", "600", "700"], subsets: ["latin"] });

const COR = {
  fundo: "#f4f7ff",
  tinta: "#121626",
  suave: "#5b6275",
  branco: "#ffffff",
  roxo: "#8b3dff",
  azul: "#3b6bff",
  ciano: "#12d6ff",
  verde: "#16b26a",
  alerta: "#ef4444",
  sujeira: "#8a6b4a",
  whatsapp: "#25d366",
};
const DEGRADE = `linear-gradient(120deg, ${COR.roxo}, ${COR.azul} 55%, ${COR.ciano})`;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const degradeTexto: React.CSSProperties = { backgroundImage: DEGRADE, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" };
const cartao: React.CSSProperties = {
  background: COR.branco,
  borderRadius: 30,
  boxShadow: "0 24px 60px rgba(30,40,90,0.13)",
  border: "2px solid rgba(59,107,255,0.10)",
};

const useMola = (atraso = 0, config = { damping: 13, stiffness: 170 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - atraso * fps, fps, config });
};
const useSaida = (duracao: number, dur = 0.2) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return interpolate(frame, [(duracao - dur) * fps, duracao * fps], [1, 0], clamp);
};

const titulo: React.CSSProperties = {
  position: "absolute",
  left: 70,
  right: 70,
  margin: 0,
  textAlign: "center",
  fontFamily: TITULO,
  fontWeight: 700,
  color: COR.tinta,
  letterSpacing: "-0.02em",
};

export const Fundo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ backgroundColor: COR.fundo }}>
      <AbsoluteFill
        style={{
          backgroundImage: [
            `radial-gradient(circle at ${25 + 10 * Math.sin(t * 0.35)}% ${15 + 6 * Math.cos(t * 0.3)}%, rgba(139,61,255,0.20) 0%, transparent 40%)`,
            `radial-gradient(circle at ${78 + 8 * Math.cos(t * 0.3)}% ${72 + 8 * Math.sin(t * 0.33)}%, rgba(18,214,255,0.24) 0%, transparent 42%)`,
            "linear-gradient(rgba(59,107,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(59,107,255,0.06) 1px, transparent 1px)",
          ].join(","),
          backgroundSize: "100% 100%, 100% 100%, 60px 60px, 60px 60px",
        }}
      />
    </AbsoluteFill>
  );
};

/** Split de parede desenhado em SVG: `sujo` (0–1) põe manchas; `forca` (0–1) controla o vento; `limpo` deixa o ar ciano. */
const ArCondicionado: React.FC<{ sujo: number; forca: number; limpo?: number; largura?: number }> = ({ sujo, forca, limpo = 0, largura = 760 }) => {
  const frame = useCurrentFrame();
  const corAr = limpo > 0.5 ? COR.ciano : "#9aa6c4";
  return (
    <svg width={largura} height={largura * 0.62} viewBox="0 0 760 470">
      <rect x={20} y={20} width={720} height={200} rx={44} fill={COR.branco} stroke="#d5dcf0" strokeWidth={6} />
      <rect x={60} y={170} width={640} height={26} rx={13} fill="#e6ebf7" />
      <circle cx={680} cy={70} r={10} fill={limpo > 0.5 ? COR.verde : COR.azul} />
      <text x={70} y={82} fontFamily={TITULO} fontWeight={700} fontSize={30} fill="#b7c0da">
        23°C
      </text>
      {Array.from({ length: 14 }).map((_, i) => (
        <circle key={i} cx={90 + random(`s${i}`) * 580} cy={60 + random(`y${i}`) * 140} r={8 + random(`r${i}`) * 16} fill={COR.sujeira} opacity={0.55 * sujo} />
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <path
          key={i}
          d={`M${130 + i * 125} 215 q -30 60 0 120 q 30 60 0 120`}
          fill="none"
          stroke={corAr}
          strokeWidth={10}
          strokeLinecap="round"
          strokeDasharray="40 50"
          strokeDashoffset={-frame * 4 * (0.3 + forca)}
          opacity={0.25 + 0.65 * forca}
        />
      ))}
    </svg>
  );
};

// 1. GANCHO (0–3,35 s)
export const Gancho: React.FC<{ duracao: number }> = ({ duracao }) => {
  const saida = useSaida(duracao);
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <div style={{ position: "absolute", top: 230, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <ArCondicionado sujo={1} forca={0.15} />
      </div>
      {/* Pergunta visível já no quadro 0: é a miniatura. */}
      <h1 style={{ ...titulo, top: 760, fontSize: 96, lineHeight: 1.08 }}>
        Faz quanto tempo que você não limpa o seu <span style={{ ...degradeTexto, whiteSpace: "nowrap" }}>ar-condicionado?</span>
      </h1>
    </AbsoluteFill>
  );
};

// 2. PROMESSA (3,35–6,45 s)
export const Promessa: React.FC<{ duracao: number }> = ({ duracao }) => {
  const saida = useSaida(duracao);
  const tres = useMola(0.1, { damping: 10, stiffness: 160 });
  const frase = useMola(1.2);
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <div style={{ ...titulo, top: 300, fontSize: 400, lineHeight: 1, scale: String(tres), ...degradeTexto }}>3</div>
      <div style={{ ...titulo, top: 720, fontSize: 110, lineHeight: 1 }}>motivos</div>
      <div style={{ ...titulo, top: 860, fontFamily: TEXTO, fontWeight: 600, fontSize: 52, color: COR.suave, opacity: frase, translate: `0 ${(1 - frase) * 30}px` }}>
        pra fazer a manutenção agora
      </div>
      <div style={{ position: "absolute", top: 1000, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 36 }}>
        {[1, 2, 3].map((n, i) => (
          <Bolinha key={n} n={n} em={1.4 + i * 0.25} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Bolinha: React.FC<{ n: number; em: number }> = ({ n, em }) => {
  const m = useMola(em, { damping: 9, stiffness: 220 });
  return (
    <div
      style={{
        width: 110,
        height: 110,
        borderRadius: "50%",
        background: DEGRADE,
        color: COR.branco,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: TITULO,
        fontWeight: 700,
        fontSize: 58,
        scale: String(m),
        boxShadow: "0 14px 34px rgba(59,107,255,0.35)",
      }}
    >
      {n}
    </div>
  );
};

/** Cabeçalho de cada benefício: número + título. */
const Cabecalho: React.FC<{ n: number; children: React.ReactNode }> = ({ n, children }) => {
  const m = useMola(0.1);
  return (
    <div style={{ position: "absolute", top: 200, left: 80, right: 80, display: "flex", alignItems: "center", gap: 30, opacity: m, translate: `${(1 - m) * -80}px 0` }}>
      <div
        style={{
          flex: "none",
          width: 130,
          height: 130,
          borderRadius: 36,
          background: DEGRADE,
          color: COR.branco,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: TITULO,
          fontWeight: 700,
          fontSize: 80,
          boxShadow: "0 18px 40px rgba(59,107,255,0.35)",
        }}
      >
        {n}
      </div>
      <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 82, lineHeight: 1.0, color: COR.tinta, letterSpacing: "-0.02em" }}>{children}</div>
    </div>
  );
};

const Etapa: React.FC<{ em: number; icone: React.ReactNode; texto: string; cor?: string }> = ({ em, icone, texto, cor = COR.tinta }) => {
  const m = useMola(em);
  return (
    <div style={{ ...cartao, display: "flex", alignItems: "center", gap: 28, padding: "26px 34px", opacity: m, translate: `${(1 - m) * 140}px 0` }}>
      <div style={{ flex: "none", width: 92, height: 92, borderRadius: 24, background: "#eef2ff", display: "flex", alignItems: "center", justifyContent: "center" }}>{icone}</div>
      <div style={{ fontFamily: TEXTO, fontWeight: 700, fontSize: 48, color: cor, lineHeight: 1.15 }}>{texto}</div>
    </div>
  );
};

const IconeFiltro = () => (
  <svg width={64} height={64} viewBox="0 0 64 64">
    <rect x={6} y={6} width={52} height={52} rx={10} fill="none" stroke={COR.azul} strokeWidth={5} />
    {[18, 30, 42].map((v) => (
      <g key={v}>
        <line x1={v} y1={10} x2={v} y2={54} stroke={COR.azul} strokeWidth={3} />
        <line x1={10} y1={v} x2={54} y2={v} stroke={COR.azul} strokeWidth={3} />
      </g>
    ))}
    <circle cx={24} cy={24} r={7} fill={COR.sujeira} />
    <circle cx={42} cy={38} r={9} fill={COR.sujeira} />
  </svg>
);
const IconeRaio = ({ cor = COR.alerta }) => (
  <svg width={64} height={64} viewBox="0 0 64 64">
    <path d="M36 4 L12 36 h18 l-4 24 l26 -34 h-18 z" fill={cor} />
  </svg>
);
const IconeContaSobe = () => (
  <svg width={64} height={64} viewBox="0 0 64 64">
    <rect x={10} y={6} width={36} height={52} rx={6} fill="none" stroke={COR.alerta} strokeWidth={5} />
    <line x1={18} y1={20} x2={38} y2={20} stroke={COR.alerta} strokeWidth={4} />
    <line x1={18} y1={30} x2={34} y2={30} stroke={COR.alerta} strokeWidth={4} />
    <path d="M44 44 l10 -12 l10 12 M54 32 v26" fill="none" stroke={COR.alerta} strokeWidth={5} strokeLinecap="round" />
  </svg>
);

// 3. BENEFÍCIO 1 (6,45–13,8 s): economia de energia
export const Beneficio1: React.FC<{ duracao: number }> = ({ duracao }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const saida = useSaida(duracao);
  const fecha = useMola(6.5);
  const forca = interpolate(frame, [4.6 * fps, 5.6 * fps], [0.3, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Cabecalho n={1}>
        Economia de <span style={degradeTexto}>energia</span>
      </Cabecalho>
      <div style={{ position: "absolute", top: 410, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: useMola(0.4) }}>
        <ArCondicionado sujo={0.9} forca={forca} largura={620} />
      </div>
      <div style={{ position: "absolute", top: 820, left: 90, right: 90, display: "flex", flexDirection: "column", gap: 22 }}>
        <Etapa em={2.8} icone={<IconeFiltro />} texto="Filtro e serpentina sujos" />
        <Etapa em={4.6} icone={<IconeRaio />} texto="O aparelho força mais" />
        <Etapa em={5.9} icone={<IconeContaSobe />} texto="A conta de luz sobe" cor={COR.alerta} />
      </div>
      <div
        style={{
          position: "absolute",
          top: 1300,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: TITULO,
          fontWeight: 700,
          fontSize: 50,
          color: COR.verde,
          opacity: fecha,
          scale: String(0.8 + 0.2 * fecha),
        }}
      >
        Manutenção em dia = conta mais leve
      </div>
    </AbsoluteFill>
  );
};

/** Partículas saindo do aparelho (poeira, fungos e bactérias) que somem com a limpeza. */
const Particulas: React.FC<{ limpa: number }> = ({ limpa }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const tipos = [
    { cor: "#9b8a75", nome: "poeira" },
    { cor: "#3fae5a", nome: "fungo" },
    { cor: "#a35cff", nome: "bactéria" },
  ];
  return (
    <svg width={760} height={420} viewBox="0 0 760 420" style={{ overflow: "visible" }}>
      {Array.from({ length: 30 }).map((_, i) => {
        const tipo = tipos[i % 3];
        const x0 = 120 + random(`px${i}`) * 520;
        const vel = 40 + random(`pv${i}`) * 60;
        const y = ((t * vel + random(`py${i}`) * 400) % 400) + 10;
        const x = x0 + Math.sin(t * 2 + i) * 20;
        const r = tipo.nome === "fungo" ? 13 : tipo.nome === "bactéria" ? 10 : 8;
        return (
          <g key={i} opacity={(1 - limpa) * 0.85} transform={`translate(${x} ${y})`}>
            {tipo.nome === "bactéria" ? (
              <rect x={-r} y={-r / 2} width={r * 2.4} height={r} rx={r / 2} fill={tipo.cor} />
            ) : (
              <circle r={r} fill={tipo.cor} />
            )}
          </g>
        );
      })}
      {Array.from({ length: 10 }).map((_, i) => (
        <text key={`b${i}`} x={130 + random(`bx${i}`) * 500} y={40 + random(`by${i}`) * 340} fontSize={44} opacity={limpa * (0.5 + 0.5 * Math.sin(t * 6 + i))} fill={COR.ciano}>
          ✦
        </text>
      ))}
    </svg>
  );
};

const Etiqueta: React.FC<{ em: number; cor: string; children: React.ReactNode; riscada: number }> = ({ em, cor, children, riscada }) => {
  const m = useMola(em);
  return (
    <div
      style={{
        ...cartao,
        borderRadius: 999,
        padding: "14px 30px",
        display: "flex",
        alignItems: "center",
        gap: 14,
        fontFamily: TEXTO,
        fontWeight: 700,
        fontSize: 42,
        color: COR.tinta,
        opacity: m * (1 - 0.6 * riscada),
        scale: String(0.6 + 0.4 * m),
        textDecoration: riscada > 0.5 ? "line-through" : "none",
      }}
    >
      <span style={{ width: 22, height: 22, borderRadius: "50%", background: cor }} />
      {children}
    </div>
  );
};

// 4. BENEFÍCIO 2 (13,8–21,4 s): ar mais saudável
export const Beneficio2: React.FC<{ duracao: number }> = ({ duracao }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const saida = useSaida(duracao);
  const limpa = interpolate(frame, [5.4 * fps, 6.4 * fps], [0, 1], clamp);
  const ok = useMola(6.3);
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Cabecalho n={2}>
        Ar mais <span style={degradeTexto}>saudável</span>
      </Cabecalho>
      <div style={{ position: "absolute", top: 410, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <ArCondicionado sujo={1 - limpa} forca={0.8} limpo={limpa} largura={620} />
      </div>
      <div style={{ position: "absolute", top: 640, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Particulas limpa={limpa} />
      </div>
      <div style={{ position: "absolute", top: 1080, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 18 }}>
        <Etiqueta em={3.4} cor="#9b8a75" riscada={limpa}>
          poeira
        </Etiqueta>
        <Etiqueta em={4.2} cor="#3fae5a" riscada={limpa}>
          fungos
        </Etiqueta>
        <Etiqueta em={4.8} cor="#a35cff" riscada={limpa}>
          bactérias
        </Etiqueta>
      </div>
      <div style={{ ...titulo, top: 1190, fontSize: 54, color: COR.azul, opacity: ok, scale: String(0.8 + 0.2 * ok) }}>✓ Ar limpo no ambiente</div>
    </AbsoluteFill>
  );
};

const Item: React.FC<{ em: number; marca: string; cor: string; texto: string }> = ({ em, marca, cor, texto }) => {
  const m = useMola(em);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 24, opacity: m, translate: `${(1 - m) * 100}px 0` }}>
      <div style={{ flex: "none", width: 70, height: 70, borderRadius: 20, background: cor, color: COR.branco, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: TITULO, fontWeight: 700, fontSize: 42 }}>
        {marca}
      </div>
      <div style={{ fontFamily: TEXTO, fontWeight: 700, fontSize: 46, color: COR.tinta }}>{texto}</div>
    </div>
  );
};

// 5. BENEFÍCIO 3 (21,4–29,1 s): aparelho dura mais
export const Beneficio3: React.FC<{ duracao: number }> = ({ duracao }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const saida = useSaida(duracao);
  const lista = useMola(2.7);
  const vida = interpolate(frame, [1.0 * fps, 2.4 * fps], [35, 95], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Cabecalho n={3}>
        O aparelho <span style={degradeTexto}>dura mais</span>
      </Cabecalho>
      <div style={{ ...cartao, position: "absolute", top: 420, left: 90, right: 90, padding: "34px 40px", opacity: useMola(0.6) }}>
        <div style={{ fontFamily: TEXTO, fontWeight: 700, fontSize: 38, color: COR.suave, marginBottom: 18 }}>Vida útil do aparelho</div>
        <div style={{ height: 46, borderRadius: 23, background: "#e8ecf8", overflow: "hidden" }}>
          <div style={{ width: `${vida}%`, height: "100%", borderRadius: 23, background: DEGRADE }} />
        </div>
      </div>
      <div style={{ ...cartao, position: "absolute", top: 650, left: 90, right: 90, padding: "40px 44px", display: "flex", flexDirection: "column", gap: 30, opacity: lista, scale: String(0.92 + 0.08 * lista) }}>
        <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 46, color: COR.tinta }}>🔧 Na manutenção, o técnico:</div>
        <Item em={3.0} marca="✓" cor={COR.azul} texto="revisa o aparelho" />
        <Item em={4.6} marca="!" cor="#f59e0b" texto="encontra pequenos problemas" />
        <Item em={6.4} marca="✕" cor={COR.alerta} texto="evita o conserto caro" />
      </div>
    </AbsoluteFill>
  );
};

// 6. FECHAMENTO Akylla Studio (29,1 s – fim)
export const Fechamento: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const foto = useMola(0.05, { damping: 12, stiffness: 140 });
  const pergunta = useMola(0.25);
  const botao = useMola(2.6, { damping: 10, stiffness: 200 });
  const pulso = 1 + 0.035 * Math.max(0, Math.sin(((frame / fps - 3.0) * Math.PI * 2) / 1.1));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 200, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 30 }}>
        <div style={{ padding: 7, borderRadius: "50%", background: DEGRADE, scale: String(foto), boxShadow: "0 20px 60px rgba(139,61,255,0.35)" }}>
          <Img src={staticFile("img/foto.jpg")} style={{ width: 230, height: 230, borderRadius: "50%", display: "block", border: `6px solid ${COR.fundo}` }} />
        </div>
      </div>
      <div style={{ position: "absolute", top: 480, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 18, opacity: pergunta }}>
        <Img src={staticFile("img/logo-marca.png")} style={{ width: 80, height: 80 }} />
        <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 64, color: COR.tinta }}>
          Akylla <span style={degradeTexto}>Studio</span>
        </div>
      </div>
      <h2 style={{ ...titulo, top: 620, fontSize: 100, lineHeight: 1.05, opacity: pergunta, translate: `0 ${(1 - pergunta) * 40}px` }}>
        Quer um vídeo assim para a <span style={degradeTexto}>sua empresa?</span>
      </h2>
      <div style={{ position: "absolute", top: 990, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            padding: "26px 52px",
            borderRadius: 999,
            background: COR.whatsapp,
            color: "#06260f",
            fontFamily: TITULO,
            fontWeight: 700,
            fontSize: 52,
            opacity: botao,
            scale: String(botao * pulso),
            boxShadow: "0 20px 60px rgba(37,211,102,0.4)",
          }}
        >
          💬 (62) 99165-7619
        </div>
      </div>
      <div style={{ ...titulo, top: 1140, fontFamily: TEXTO, fontWeight: 600, fontSize: 38, color: COR.azul, opacity: botao }}>akyllastudio.github.io</div>
    </AbsoluteFill>
  );
};

type Fala = { text: string; start: number; end: number };

/** Legendas palavra a palavra, baixas e discretas; a palavra falada acende no degradê. */
export const Legendas: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const grupos = legendas as Fala[][];
  const i = grupos.findIndex((g, k) => {
    const ini = Math.max(0.1, g[0].start - 0.08);
    const prox = k + 1 < grupos.length ? grupos[k + 1][0].start - 0.08 : Infinity;
    const fim = Math.min(Math.max(g[g.length - 1].end + 0.35, ini + 0.6), prox);
    return t >= ini && t < fim;
  });
  if (i < 0) return null;
  const grupo = grupos[i];
  const entrada = interpolate(t, [grupo[0].start - 0.08, grupo[0].start + 0.06], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1400, textAlign: "center" }}>
      <span
        style={{
          display: "inline-block",
          maxWidth: 900,
          padding: "12px 26px",
          borderRadius: 16,
          background: "rgba(18,22,38,0.86)",
          fontFamily: TEXTO,
          fontWeight: 700,
          fontSize: 44,
          lineHeight: 1.25,
          color: COR.branco,
          opacity: entrada,
        }}
      >
        {grupo.map((p, k) => {
          const ativa = t >= p.start && t < Math.max(p.end, p.start + 0.1);
          return (
            <React.Fragment key={k}>
              {k > 0 ? " " : null}
              <span style={{ display: "inline-block", margin: "0 0.06em", color: ativa ? COR.ciano : COR.branco }}>{p.text}</span>
            </React.Fragment>
          );
        })}
      </span>
    </div>
  );
};
