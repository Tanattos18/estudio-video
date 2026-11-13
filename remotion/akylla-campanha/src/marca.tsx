import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadGrotesk } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

// Identidade da Akylla Studio (akyllastudio.github.io: variáveis CSS do site)
export const { fontFamily: TITULO } = loadGrotesk("normal", { weights: ["500", "700"], subsets: ["latin"] });
export const { fontFamily: TEXTO } = loadInter("normal", { weights: ["500", "600", "700"], subsets: ["latin"] });

export const COR = {
  fundo: "#0b0d12",
  superficie: "#161a23",
  borda: "#262b37",
  texto: "#eef0f4",
  suave: "#9aa1b2",
  roxo: "#8b3dff",
  azul: "#3b6bff",
  ciano: "#12d6ff",
  destaque: "#5cc8ff",
  whatsapp: "#25d366",
  erro: "#ff4d6d",
};

export const GRADIENTE = `linear-gradient(120deg, ${COR.roxo}, ${COR.azul} 55%, ${COR.ciano})`;

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Texto com o degradê da marca. */
export const textoDegrade: React.CSSProperties = {
  backgroundImage: GRADIENTE,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};

/** Mola de entrada (0 → 1) a partir de `atraso` segundos da cena. */
export const useMola = (atraso = 0, config = { damping: 14, stiffness: 170 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - atraso * fps, fps, config });
};

/** 1 → 0 nos últimos `dur` segundos da cena. */
export const useSaida = (duracao: number, dur = 0.2) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return interpolate(frame, [(duracao - dur) * fps, duracao * fps], [1, 0], clamp);
};

/** Cartão de vidro escuro, como os do site. */
export const cartao: React.CSSProperties = {
  background: "rgba(22,26,35,0.86)",
  border: `2px solid ${COR.borda}`,
  borderRadius: 28,
  boxShadow: "0 30px 80px rgba(0,0,0,0.55)",
};
