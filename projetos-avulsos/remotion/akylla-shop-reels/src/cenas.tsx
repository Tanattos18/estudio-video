import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadSora } from "@remotion/google-fonts/Sora";
import { loadFont as loadDMSans } from "@remotion/google-fonts/DMSans";
import legendas from "../public/legendas.json";

// Identidade Akylla Shop (variáveis CSS de akyllashop.com), versão clara.
const { fontFamily: TITULO } = loadSora("normal", { weights: ["600", "800"], subsets: ["latin"] });
const { fontFamily: TEXTO } = loadDMSans("normal", { weights: ["500", "700"], subsets: ["latin"] });

export const COR = {
  papel: "#f4f5ef",
  papel2: "#e9ece1",
  tinta: "#111726",
  suave: "#5f6878",
  laranja: "#ff8a00",
  laranjaForte: "#ff6a00",
  laranjaClaro: "#ffb347",
  branco: "#ffffff",
  alerta: "#e5383b",
};
const DEGRADE = `linear-gradient(120deg, ${COR.laranjaClaro}, ${COR.laranja} 45%, ${COR.laranjaForte})`;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const destaque: React.CSSProperties = { backgroundImage: DEGRADE, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" };
const cartao: React.CSSProperties = {
  background: COR.branco,
  borderRadius: 32,
  boxShadow: "0 24px 60px rgba(8,12,22,0.14)",
  border: "2px solid rgba(9,14,26,0.06)",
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
  fontWeight: 800,
  color: COR.tinta,
  letterSpacing: "-0.03em",
};

export const Fundo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ backgroundColor: COR.papel }}>
      <AbsoluteFill
        style={{
          backgroundImage: [
            `radial-gradient(circle at ${70 + 10 * Math.sin(t * 0.4)}% ${18 + 6 * Math.cos(t * 0.35)}%, rgba(255,138,0,0.28) 0%, transparent 40%)`,
            `radial-gradient(circle at ${22 + 8 * Math.cos(t * 0.3)}% ${78 + 6 * Math.sin(t * 0.4)}%, rgba(255,179,71,0.22) 0%, transparent 42%)`,
            "radial-gradient(rgba(17,23,38,0.07) 2px, transparent 2.5px)",
          ].join(","),
          backgroundSize: "100% 100%, 100% 100%, 44px 44px",
        }}
      />
    </AbsoluteFill>
  );
};

// 1. GANCHO (0–2,75 s): bateria acabando
export const Gancho: React.FC<{ duracao: number }> = ({ duracao }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const saida = useSaida(duracao);
  const nivel = interpolate(frame, [0, 1.9 * fps], [34, 3], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const critico = nivel < 12;
  const treme = critico ? Math.sin(frame * 2.2) * 5 : 0;
  const cor = critico ? COR.alerta : nivel < 22 ? COR.laranja : "#2bb24c";
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <div style={{ position: "absolute", top: 260, left: 0, right: 0, display: "flex", justifyContent: "center", translate: `${treme}px 0` }}>
        <svg width={420} height={220} viewBox="0 0 420 220">
          <rect x={10} y={10} width={370} height={200} rx={40} fill={COR.branco} stroke={COR.tinta} strokeWidth={14} />
          <rect x={386} y={70} width={26} height={80} rx={10} fill={COR.tinta} />
          <rect x={34} y={34} width={(322 * nivel) / 100} height={152} rx={22} fill={cor} />
          <text x={195} y={135} textAnchor="middle" fontFamily={TITULO} fontWeight={800} fontSize={74} fill={COR.tinta}>
            {Math.round(nivel)}%
          </text>
        </svg>
      </div>
      {/* Frase visível já no quadro 0: é a miniatura do Reels. */}
      <h1 style={{ ...titulo, top: 600, fontSize: 112, lineHeight: 1.05 }}>
        Seu celular <span style={destaque}>morre</span> antes do dia acabar?
      </h1>
    </AbsoluteFill>
  );
};

const Chip: React.FC<{ em: number; children: React.ReactNode; grande?: boolean }> = ({ em, children, grande }) => {
  const m = useMola(em);
  return (
    <div
      style={{
        ...cartao,
        display: "inline-flex",
        alignItems: "center",
        gap: 18,
        padding: grande ? "26px 40px" : "18px 32px",
        borderRadius: 999,
        fontFamily: TITULO,
        fontWeight: 800,
        fontSize: grande ? 58 : 46,
        color: COR.tinta,
        opacity: m,
        scale: String(0.7 + 0.3 * m),
      }}
    >
      <span style={{ width: grande ? 22 : 18, height: grande ? 22 : 18, borderRadius: "50%", background: DEGRADE }} />
      {children}
    </div>
  );
};

// 2. PRODUTO (2,75–7,3 s)
export const Produto: React.FC<{ duracao: number }> = ({ duracao }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const saida = useSaida(duracao);
  const entra = useMola(0.05, { damping: 12, stiffness: 120 });
  const nome = useMola(0.2);
  const balanco = Math.sin((frame / fps) * 1.6) * 2;
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <div style={{ ...titulo, top: 200, fontSize: 40, fontFamily: TEXTO, fontWeight: 700, color: COR.laranjaForte, letterSpacing: "0.14em", opacity: nome }}>
        KAPBOM · KA-9923
      </div>
      <h2 style={{ ...titulo, top: 255, fontSize: 92, lineHeight: 1.02, opacity: nome, translate: `0 ${(1 - nome) * 30}px` }}>
        Power bank <span style={destaque}>magnético</span>
      </h2>
      <div style={{ position: "absolute", top: 490, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ ...cartao, padding: 26, rotate: `${(1 - entra) * -18 + balanco}deg`, scale: String(0.6 + 0.4 * entra), opacity: entra }}>
          <Img src={staticFile("img/power-bank-kapbom-ka9923.webp")} style={{ width: 560, height: 560, borderRadius: 20, display: "block" }} />
        </div>
      </div>
      <div style={{ position: "absolute", top: 1150, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 20 }}>
        <Chip em={1.5}>Gruda no celular</Chip>
        <Chip em={3.2}>Sem fio</Chip>
      </div>
      <div style={{ ...titulo, top: 1265, fontFamily: TEXTO, fontWeight: 500, fontSize: 30, color: COR.suave, opacity: useMola(1.8) }}>
        *em celulares compatíveis com carregamento magnético
      </div>
    </AbsoluteFill>
  );
};

const Ficha: React.FC<{ em: number; valor: string; rotulo: string }> = ({ em, valor, rotulo }) => {
  const m = useMola(em);
  return (
    <div style={{ ...cartao, padding: "34px 44px", display: "flex", alignItems: "baseline", gap: 26, opacity: m, translate: `${(1 - m) * 160}px 0` }}>
      <span style={{ fontFamily: TITULO, fontWeight: 800, fontSize: 92, letterSpacing: "-0.03em", ...destaque }}>{valor}</span>
      <span style={{ fontFamily: TEXTO, fontWeight: 700, fontSize: 42, color: COR.tinta }}>{rotulo}</span>
    </div>
  );
};

// 3. FICHA TÉCNICA (7,3–12,4 s)
export const Ficha3: React.FC<{ duracao: number }> = ({ duracao }) => {
  const saida = useSaida(duracao);
  const img = useMola(0);
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <div style={{ position: "absolute", top: 200, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ ...cartao, padding: 16, opacity: img, scale: String(0.8 + 0.2 * img) }}>
          <Img src={staticFile("img/power-bank-kapbom-ka9923-1.webp")} style={{ width: 360, height: 360, borderRadius: 16, display: "block" }} />
        </div>
      </div>
      <div style={{ position: "absolute", top: 650, left: 90, right: 90, display: "flex", flexDirection: "column", gap: 28 }}>
        <Ficha em={0.4} valor="10.000" rotulo="mAh" />
        <Ficha em={1.6} valor="22,5W" rotulo="carga turbo" />
        <Ficha em={3.8} valor="Cabo" rotulo="embutido na alça" />
      </div>
    </AbsoluteFill>
  );
};

// 4. DISPLAY (12,4–15,3 s)
export const Display: React.FC<{ duracao: number }> = ({ duracao }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const saida = useSaida(duracao);
  const entra = useMola(0.05);
  const pct = Math.round(interpolate(frame, [0.4 * fps, 2.2 * fps], [8, 100], { ...clamp, easing: Easing.out(Easing.cubic) }));
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <h2 style={{ ...titulo, top: 230, fontSize: 92, lineHeight: 1.05 }}>
        Você sempre <span style={destaque}>sabe</span> quanto falta
      </h2>
      <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            width: 620,
            height: 520,
            borderRadius: 90,
            background: "linear-gradient(160deg, #1d2333, #0b0f1a)",
            boxShadow: "0 40px 100px rgba(4,8,18,0.35)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            scale: String(0.7 + 0.3 * entra),
            opacity: entra,
          }}
        >
          <div style={{ fontFamily: TITULO, fontWeight: 800, fontSize: 210, color: pct === 100 ? "#3ddc84" : COR.laranja, textShadow: "0 0 40px rgba(255,138,0,0.55)" }}>
            {pct}%
          </div>
        </div>
      </div>
      <div style={{ ...titulo, top: 1130, fontFamily: TEXTO, fontWeight: 700, fontSize: 44, color: COR.suave }}>display digital com a porcentagem</div>
    </AbsoluteFill>
  );
};

// 5. PREÇO (15,3–21,2 s)
export const Preco: React.FC<{ duracao: number }> = ({ duracao }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const saida = useSaida(duracao);
  const selo = useMola(0.2, { damping: 9, stiffness: 220 });
  const de = useMola(2.1);
  const risco = interpolate(frame, [3.2 * fps, 3.5 * fps], [0, 100], clamp);
  const por = useMola(3.55, { damping: 10, stiffness: 200 });
  const pix = useMola(4.9);
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <div style={{ position: "absolute", top: 220, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            padding: "20px 40px",
            borderRadius: 999,
            background: DEGRADE,
            color: COR.branco,
            fontFamily: TITULO,
            fontWeight: 800,
            fontSize: 48,
            letterSpacing: "0.02em",
            rotate: `${(1 - selo) * -10 - 3}deg`,
            scale: String(selo),
            boxShadow: "0 20px 50px rgba(255,106,0,0.4)",
          }}
        >
          INAUGURAÇÃO · 10% OFF
        </div>
      </div>
      <div style={{ position: "absolute", top: 400, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ ...cartao, padding: 20, opacity: useMola(0.6) }}>
          <Img src={staticFile("img/power-bank-kapbom-ka9923.webp")} style={{ width: 300, height: 300, borderRadius: 16, display: "block" }} />
        </div>
      </div>
      <div style={{ ...titulo, top: 760, fontFamily: TEXTO, fontWeight: 700, fontSize: 56, color: COR.suave, opacity: de }}>
        de{" "}
        <span style={{ position: "relative", display: "inline-block" }}>
          R$ 119,80
          <span style={{ position: "absolute", left: 0, top: "52%", height: 6, width: `${risco}%`, background: COR.alerta, borderRadius: 3 }} />
        </span>
      </div>
      <div style={{ ...titulo, top: 840, fontSize: 190, lineHeight: 1, opacity: por, scale: String(0.6 + 0.4 * por) }}>
        <span style={destaque}>R$ 107,80</span>
      </div>
      <div style={{ ...titulo, top: 1060, fontFamily: TEXTO, fontWeight: 700, fontSize: 52, opacity: pix }}>
        no PIX <span style={{ color: COR.suave, fontWeight: 500 }}>· ou 12x no cartão</span>
      </div>
    </AbsoluteFill>
  );
};

// 6. CHAMADA (21,2 s – fim)
export const Chamada: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logo = useMola(0.05, { damping: 12, stiffness: 140 });
  const validade = useMola(0.2);
  const link = useMola(1.4, { damping: 9, stiffness: 200 });
  const seta = Math.sin(((frame / fps) * Math.PI * 2) / 0.9) * 12;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 210, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Img src={staticFile("img/logo-akylla.webp")} style={{ width: 300, height: 300, borderRadius: 40, scale: String(logo), boxShadow: "0 30px 80px rgba(4,8,18,0.3)" }} />
      </div>
      <div style={{ position: "absolute", top: 580, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ ...cartao, borderRadius: 999, padding: "18px 36px", fontFamily: TITULO, fontWeight: 800, fontSize: 46, color: COR.alerta, opacity: validade, scale: String(0.8 + 0.2 * validade) }}>
          ⏰ Só até 10/11
        </div>
      </div>
      <div style={{ ...titulo, top: 720, fontSize: 150, lineHeight: 1, opacity: link, scale: String(0.6 + 0.4 * link) }}>
        Link na <span style={destaque}>bio</span>
      </div>
      <div style={{ position: "absolute", top: 880, left: 0, right: 0, textAlign: "center", fontSize: 90, color: COR.laranjaForte, opacity: link, translate: `0 ${-seta}px` }}>
        ↑
      </div>
      <div style={{ ...titulo, top: 1030, fontFamily: TEXTO, fontWeight: 700, fontSize: 46, opacity: link }}>
        akyllashop.com
      </div>
      <div style={{ ...titulo, top: 1100, fontFamily: TEXTO, fontWeight: 500, fontSize: 38, color: COR.suave, opacity: link }}>
        Entrega em Goiânia · PIX ou 12x no cartão
      </div>
    </AbsoluteFill>
  );
};

type Fala = { text: string; start: number; end: number };

/** Legendas palavra a palavra, mais baixas e discretas; a palavra falada fica laranja. */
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
          background: "rgba(17,23,38,0.86)",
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
              <span style={{ display: "inline-block", margin: "0 0.06em", color: ativa ? COR.laranja : COR.branco }}>{p.text}</span>
            </React.Fragment>
          );
        })}
      </span>
    </div>
  );
};
