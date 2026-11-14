import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import legendas from "../public/legendas.json";

const { fontFamily: OSWALD } = loadOswald("normal", { weights: ["700"], subsets: ["latin"] });
const { fontFamily: INTER } = loadInter("normal", { weights: ["600", "700"], subsets: ["latin"] });

// Identidade AD Olinda (Instagram @ad.olinda.oficial)
export const COR = {
  fundo: "#004aad",
  fundoEscuro: "#002a6b",
  fundoClaro: "#1f6fe0",
  texto: "#ffffff",
  suave: "rgba(255,255,255,0.72)",
  destaque: "#f8d700",
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Entrada com mola, atrasada `atraso` segundos dentro da cena. */
const useEntrada = (atraso = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - atraso * fps, fps, config: { damping: 14, stiffness: 160 } });
};

/** Some nos últimos `dur` segundos da cena. */
const useSaida = (duracaoCena: number, dur = 0.18) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return interpolate(frame, [(duracaoCena - dur) * fps, duracaoCena * fps], [1, 0], clamp);
};

const titulo: React.CSSProperties = {
  position: "absolute",
  left: 0,
  right: 0,
  textAlign: "center",
  fontFamily: OSWALD,
  fontWeight: 700,
  textTransform: "uppercase",
  color: COR.texto,
  margin: 0,
};

const pilula: React.CSSProperties = {
  display: "inline-block",
  padding: "12px 30px",
  borderRadius: 999,
  background: COR.destaque,
  color: COR.fundoEscuro,
  fontFamily: INTER,
  fontWeight: 700,
  fontSize: 36,
  letterSpacing: "0.04em",
};

export const Fundo: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: COR.fundo,
      backgroundImage: [
        "radial-gradient(ellipse 70% 40% at 50% 62%, rgba(248,215,0,0.22) 0%, transparent 70%)",
        `radial-gradient(ellipse 90% 55% at 50% 0%, ${COR.fundoClaro} 0%, transparent 70%)`,
        `radial-gradient(ellipse at 50% 60%, transparent 45%, ${COR.fundoEscuro} 100%)`,
        "radial-gradient(rgba(255,255,255,0.09) 2px, transparent 2.5px)",
      ].join(","),
      backgroundSize: "100% 100%, 100% 100%, 100% 100%, 48px 48px",
    }}
  />
);

export const Saudacao: React.FC<{ duracao: number }> = ({ duracao }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const saida = useSaida(duracao);
  // Já visível no quadro 0 (miniatura): só assenta a escala.
  const assenta = interpolate(frame, [0, 0.6 * fps], [1.08, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Img
        src={staticFile("logo-ad-olinda.png")}
        style={{
          position: "absolute",
          top: 200,
          left: 475,
          width: 130,
          height: 130,
          borderRadius: "50%",
          border: "4px solid white",
          boxShadow: "0 12px 30px rgba(0,0,0,0.35)",
          rotate: `${interpolate(frame, [0, 0.6 * fps], [-10, 0], clamp)}deg`,
        }}
      />
      <h1 style={{ ...titulo, top: 345, fontSize: 110, lineHeight: 1, scale: String(assenta) }}>
        A paz do
        <br />
        <span style={{ color: COR.destaque }}>Senhor!</span>
      </h1>
    </AbsoluteFill>
  );
};

export const Convite: React.FC<{ duracao: number; hora: number }> = ({ duracao, hora }) => {
  const saida = useSaida(duracao);
  const selo = useEntrada(0.05);
  const linha = useEntrada(0.15);
  const h = useEntrada(hora);
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <div style={{ position: "absolute", top: 200, left: 0, right: 0, textAlign: "center" }}>
        <span style={{ ...pilula, scale: String(0.6 + 0.4 * selo) }}>QUARTA-FEIRA</span>
      </div>
      <h2 style={{ ...titulo, top: 270, fontSize: 128, lineHeight: 1.05 }}>
        <span style={{ display: "block", opacity: linha, translate: `0 ${(1 - linha) * 40}px` }}>Hoje tem culto</span>
        <span style={{ display: "block", color: COR.destaque, opacity: Math.min(1, h * 1.5), scale: String(1.5 - 0.5 * h) }}>
          às 20h
        </span>
      </h2>
    </AbsoluteFill>
  );
};

export const Palavra: React.FC<{ duracao: number }> = ({ duracao }) => {
  const saida = useSaida(duracao);
  const livro = useEntrada(0);
  const com = useEntrada(0.1);
  const nome = useEntrada(0.2);
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <svg
        viewBox="0 0 300 200"
        fill="none"
        stroke="#ffffff"
        strokeWidth={12}
        strokeLinejoin="round"
        strokeLinecap="round"
        style={{ position: "absolute", top: 200, left: 470, width: 140, height: 94, opacity: livro, scale: String(0.7 + 0.3 * livro) }}
      >
        <path d="M150 40 C115 18 60 14 18 26 V176 C60 164 115 168 150 190 Z" />
        <path d="M150 40 C185 18 240 14 282 26 V176 C240 164 185 168 150 190 Z" />
        <path d="M150 40 V190" />
        <path d="M232 20 V70 L246 58 L260 70 V22" stroke={COR.destaque} fill={COR.destaque} />
      </svg>
      <div
        style={{
          ...titulo,
          top: 320,
          fontSize: 56,
          color: COR.destaque,
          letterSpacing: "0.12em",
          opacity: com,
          translate: `0 ${(1 - com) * -20}px`,
        }}
      >
        Palavra com
      </div>
      <div style={{ ...titulo, top: 385, fontSize: 150, lineHeight: 1.1, opacity: nome, translate: `0 ${(1 - nome) * 40}px` }}>
        Pr. Giorge
      </div>
    </AbsoluteFill>
  );
};

export const Casa: React.FC = () => {
  const l1 = useEntrada(0.05);
  const l2 = useEntrada(0.35);
  const quando = useEntrada(1.0);
  const end = useEntrada(1.3);
  return (
    <AbsoluteFill>
      <h2 style={{ ...titulo, top: 190, fontSize: 96, lineHeight: 1.05 }}>
        <span style={{ display: "block", opacity: l1, translate: `0 ${(1 - l1) * 40}px` }}>Uma casa para</span>
        <span style={{ display: "block", color: COR.destaque, opacity: l2, translate: `0 ${(1 - l2) * 40}px` }}>
          chamar de sua
        </span>
      </h2>
      <div style={{ position: "absolute", top: 410, left: 0, right: 0, textAlign: "center", opacity: quando }}>
        <span style={{ ...pilula, scale: String(0.6 + 0.4 * quando) }}>HOJE · 20H</span>
      </div>
      <div
        style={{
          position: "absolute",
          top: 485,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: INTER,
          fontWeight: 600,
          fontSize: 34,
          lineHeight: 1.3,
          color: COR.texto,
          opacity: end,
          translate: `0 ${(1 - end) * 20}px`,
        }}
      >
        📍 R. MA-14 · Res. Olinda · Goiânia
        <br />
        <span style={{ color: COR.suave }}>@ad.olinda.oficial</span>
      </div>
    </AbsoluteFill>
  );
};

/** Personagem animado pelo LivePortrait com os movimentos reais do Pr. Giorge (WebM com transparência). */
export const Personagem: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const respira = 1 + 0.005 * (1 - Math.cos((frame / fps) * ((2 * Math.PI) / 2.4)));
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 340,
          top: 1215,
          width: 400,
          height: 50,
          borderRadius: "50%",
          background: "radial-gradient(ellipse, rgba(0,0,0,0.35) 0%, transparent 70%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 285,
          top: 565,
          width: 510,
          height: 675,
          scale: `1 ${respira}`,
          transformOrigin: "50% 100%",
          WebkitMaskImage: "linear-gradient(to bottom, #000 88%, transparent 100%)",
          maskImage: "linear-gradient(to bottom, #000 88%, transparent 100%)",
        }}
      >
        <OffthreadVideo transparent muted src={staticFile("personagem.webm")} style={{ width: "100%", height: "100%" }} />
      </div>
    </AbsoluteFill>
  );
};

type Palavra = { text: string; start: number; end: number };

/** Legendas palavra a palavra: um grupo por vez, a palavra falada acende em amarelo. */
export const Legendas: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const grupos = legendas as Palavra[][];
  const i = grupos.findIndex((g, k) => {
    const ini = Math.max(0.1, g[0].start - 0.08);
    const prox = k + 1 < grupos.length ? grupos[k + 1][0].start - 0.08 : Infinity;
    const fim = Math.min(Math.max(g[g.length - 1].end + 0.35, ini + 0.6), prox);
    return t >= ini && t < fim;
  });
  if (i < 0) return null;
  const grupo = grupos[i];
  const entrada = interpolate(t, [grupo[0].start - 0.08, grupo[0].start + 0.08], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1250, textAlign: "center" }}>
      <span
        style={{
          display: "inline-block",
          maxWidth: 900,
          padding: "16px 30px",
          borderRadius: 16,
          background: "rgba(0,32,85,0.9)",
          fontFamily: INTER,
          fontWeight: 700,
          fontSize: 54,
          lineHeight: 1.25,
          color: COR.texto,
          opacity: entrada,
          translate: `0 ${(1 - entrada) * 18}px`,
        }}
      >
        {grupo.map((p, k) => {
          const ativa = t >= p.start && t < Math.max(p.end, p.start + 0.1);
          return (
            <React.Fragment key={k}>
              {k > 0 ? " " : null}
              <span style={{ display: "inline-block", margin: "0 0.06em", color: ativa ? COR.destaque : COR.texto, scale: ativa ? "1.08" : "1" }}>
                {p.text}
              </span>
            </React.Fragment>
          );
        })}
      </span>
    </div>
  );
};
