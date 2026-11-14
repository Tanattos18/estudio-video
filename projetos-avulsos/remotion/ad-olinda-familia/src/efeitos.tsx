import React from "react";
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";

// Identidade AD Olinda (azul + amarelo) com tons dourados de fim de tarde.
export const { fontFamily: SERIFA } = loadPlayfair("italic", { weights: ["700"], subsets: ["latin"] });
export const { fontFamily: TITULO } = loadOswald("normal", { weights: ["700"], subsets: ["latin"] });
export const { fontFamily: TEXTO } = loadInter("normal", { weights: ["600", "800"], subsets: ["latin"] });
export const { fontFamily: MANUSCRITO } = loadCaveat("normal", { weights: ["700"], subsets: ["latin"] });

export const COR = {
  azul: "#004aad",
  azulEscuro: "#001a40",
  amarelo: "#f8d700",
  dourado: "#ffc95c",
  branco: "#ffffff",
  creme: "#fff7e6",
};

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Atraso da narração em relação ao início do vídeo (s). */
export const OFF = 0.8;

export const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

export const useMola = (atraso = 0, config = { damping: 13, stiffness: 160 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - atraso * fps, fps, config });
};

/** Foto em tela cheia com movimento lento de câmera (Ken Burns). */
export const FotoViva: React.FC<{ src: string; de?: number; ate?: number; dx?: number; dy?: number; dur: number; filtro?: string; style?: React.CSSProperties }> = ({
  src,
  de = 1.08,
  ate = 1.22,
  dx = 0,
  dy = -30,
  dur,
  filtro,
  style,
}) => {
  const t = useT();
  const p = Math.min(1, t / dur);
  return (
    <AbsoluteFill style={{ overflow: "hidden", ...style }}>
      <Img
        src={staticFile(src)}
        style={{ width: "100%", height: "100%", objectFit: "cover", scale: String(de + (ate - de) * p), translate: `${dx * p}px ${dy * p}px`, filter: filtro }}
      />
    </AbsoluteFill>
  );
};

/** Entrada de cena com "zoom blur" e saída com fade. */
export const Cena: React.FC<{ dur: number; children: React.ReactNode; entrada?: boolean }> = ({ dur, children, entrada = true }) => {
  const t = useT();
  const e = entrada ? interpolate(t, [0, 0.4], [0, 1], clamp) : 1;
  const s = interpolate(t, [dur - 0.25, dur], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: Math.min(e * 1.4, 1) * s, scale: String(1.12 - 0.12 * e), filter: e < 1 ? `blur(${(1 - e) * 14}px)` : undefined }}>
      {children}
    </AbsoluteFill>
  );
};

/** Raios de luz girando, atrás do conteúdo. */
export const Raios: React.FC<{ cor?: string; forca?: number; y?: string }> = ({ cor = "rgba(255,214,120,0.55)", forca = 1, y = "35%" }) => {
  const t = useT();
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `repeating-conic-gradient(from ${t * 8}deg at 50% ${y}, ${cor} 0deg 4deg, transparent 4deg 16deg)`,
        maskImage: `radial-gradient(circle at 50% ${y}, #000 0%, transparent 62%)`,
        WebkitMaskImage: `radial-gradient(circle at 50% ${y}, #000 0%, transparent 62%)`,
        mixBlendMode: "screen",
        opacity: forca * 0.6,
      }}
    />
  );
};

/** Partículas douradas (bokeh) subindo devagar. */
export const Particulas: React.FC<{ n?: number; forca?: number }> = ({ n = 40, forca = 1 }) => {
  const t = useT();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen", opacity: forca }}>
      {Array.from({ length: n }).map((_, i) => {
        const x = random(`x${i}`) * 1080;
        const vel = 20 + random(`v${i}`) * 50;
        const y = 1920 - ((t * vel + random(`y${i}`) * 1920) % 2050);
        const r = 4 + random(`r${i}`) * 14;
        const brilho = 0.35 + 0.65 * Math.abs(Math.sin(t * (1 + random(`b${i}`) * 2) + i));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + Math.sin(t + i) * 25,
              top: y,
              width: r * 2,
              height: r * 2,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(255,236,170,1) 0%, rgba(255,200,90,0.5) 40%, transparent 70%)",
              opacity: brilho,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Vazamento de luz quente que atravessa a tela nos cortes (tempos em s do vídeo). */
export const VazamentosDeLuz: React.FC<{ cortes: number[] }> = ({ cortes }) => {
  const t = useT();
  const ativo = cortes.find((c) => t > c - 0.35 && t < c + 0.45);
  if (ativo === undefined) return null;
  const p = interpolate(t, [ativo - 0.35, ativo + 0.45], [0, 1], clamp);
  const forca = Math.sin(p * Math.PI);
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 60% 45% at ${-20 + p * 140}% ${30 + p * 20}%, rgba(255,170,60,${0.7 * forca}) 0%, rgba(255,120,40,${0.35 * forca}) 35%, transparent 70%)`,
        }}
      />
      <AbsoluteFill style={{ background: `rgba(255,240,200,${0.28 * forca * forca})` }} />
    </AbsoluteFill>
  );
};

/** Granulado de filme + vinheta. */
export const Filme: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, mixBlendMode: "overlay", opacity: 0.16 }}>
        <filter id="grao">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={frame % 12} />
        </filter>
        <rect width="1080" height="1920" filter="url(#grao)" />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 45%, transparent 55%, rgba(0,10,30,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};

/** Palavras que surgem do desfoque, uma a uma, no tempo em que são faladas. */
export const PalavrasFaladas: React.FC<{ palavras: { text: string; start: number }[]; inicioCena: number; style?: React.CSSProperties; destaque?: string[] }> = ({
  palavras,
  inicioCena,
  style,
  destaque = [],
}) => {
  const t = useT();
  return (
    <div style={style}>
      {palavras.map((p, i) => {
        const em = p.start + OFF - inicioCena;
        const v = interpolate(t, [em - 0.08, em + 0.3], [0, 1], clamp);
        const dest = destaque.includes(p.text.replace(/[.,!?:]/g, "").toLowerCase());
        return (
          <React.Fragment key={i}>
            {i > 0 ? " " : null}
            <span
              style={{
                display: "inline-block",
                opacity: v,
                filter: `blur(${(1 - v) * 12}px)`,
                translate: `0 ${(1 - v) * 30}px`,
                color: dest ? COR.amarelo : undefined,
                textShadow: dest ? `0 0 ${30 * v}px rgba(248,215,0,0.8)` : undefined,
              }}
            >
              {p.text}
            </span>
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** Letras que caem em 3D, uma a uma. */
export const LetrasCaindo: React.FC<{ texto: string; em: number; style?: React.CSSProperties; passo?: number }> = ({ texto, em, style, passo = 0.06 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ perspective: 900, ...style }}>
      {texto.split("").map((c, i) => {
        const m = spring({ frame: frame - (em + i * passo) * fps, fps, config: { damping: 11, stiffness: 140 } });
        return (
          <span key={i} style={{ display: "inline-block", transformOrigin: "50% 100%", rotate: `x ${(1 - m) * -95}deg`, opacity: Math.min(1, m * 2), translate: `0 ${(1 - m) * -120}px` }}>
            {c === " " ? " " : c}
          </span>
        );
      })}
    </div>
  );
};

/** Texto com um reflexo de luz passando por cima. */
export const TextoReflexo: React.FC<{ children: React.ReactNode; em: number; cor?: string; style?: React.CSSProperties }> = ({ children, em, cor = COR.branco, style }) => {
  const t = useT();
  const p = interpolate(t, [em, em + 1.1], [130, -30], clamp);
  return (
    <span
      style={{
        backgroundImage: `linear-gradient(110deg, ${cor} 0%, ${cor} 40%, #fffbe0 50%, ${cor} 60%, ${cor} 100%)`,
        backgroundSize: "250% 100%",
        backgroundPosition: `${p}% 0`,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
        ...style,
      }}
    >
      {children}
    </span>
  );
};

/** Marca-texto amarelo pintando a frase. */
export const MarcaTexto: React.FC<{ children: React.ReactNode; de: number; ate: number }> = ({ children, de, ate }) => {
  const t = useT();
  const p = interpolate(t, [de, ate], [0, 100], clamp);
  return (
    <span
      style={{
        backgroundImage: `linear-gradient(transparent 58%, rgba(248,215,0,0.85) 58%, rgba(248,215,0,0.85) 92%, transparent 92%)`,
        backgroundSize: `${p}% 100%`,
        backgroundRepeat: "no-repeat",
        boxDecorationBreak: "clone",
        WebkitBoxDecorationBreak: "clone",
      }}
    >
      {children}
    </span>
  );
};

/** Polaroid que cai girando. */
export const Polaroid: React.FC<{ src: string; legenda: string; em: number; x: number; y: number; giro: number }> = ({ src, legenda, em, x, y, giro }) => {
  const m = useMola(em, { damping: 12, stiffness: 120 });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 470,
        padding: "20px 20px 80px",
        background: COR.creme,
        borderRadius: 6,
        boxShadow: "0 30px 60px rgba(0,0,0,0.45)",
        rotate: `${giro + (1 - m) * 40}deg`,
        scale: String(1.6 - 0.6 * m),
        opacity: Math.min(1, m * 2),
        translate: `0 ${(1 - m) * -300}px`,
      }}
    >
      <Img src={staticFile(src)} style={{ width: 430, height: 520, objectFit: "cover", display: "block" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 14, textAlign: "center", fontFamily: MANUSCRITO, fontWeight: 700, fontSize: 58, color: "#2a2a2a" }}>{legenda}</div>
    </div>
  );
};

/** Dígito que vira como placar de aeroporto. */
export const Placa: React.FC<{ c: string; em: number }> = ({ c, em }) => {
  const m = useMola(em, { damping: 14, stiffness: 200 });
  return (
    <div style={{ perspective: 700, display: "inline-block" }}>
      <div
        style={{
          width: c === ":" || c === "h" ? 70 : 150,
          height: 220,
          margin: "0 6px",
          borderRadius: 18,
          background: c === ":" || c === "h" ? "transparent" : "linear-gradient(#0f1f3d 49%, #08152c 51%)",
          color: COR.amarelo,
          fontFamily: TITULO,
          fontWeight: 700,
          fontSize: 170,
          lineHeight: "220px",
          textAlign: "center",
          boxShadow: c === ":" || c === "h" ? undefined : "0 18px 40px rgba(0,0,0,0.45), inset 0 0 0 2px rgba(255,255,255,0.08)",
          rotate: `x ${(1 - m) * 90}deg`,
          opacity: Math.min(1, m * 1.5),
        }}
      >
        {c}
      </div>
    </div>
  );
};
