// Identidade dos perfis do canal Akylla Studio (foto de perfil e banner do YouTube).
// npx remotion still src/canal/index.tsx Avatar saida.png
// npx remotion still src/canal/index.tsx Banner saida.png
import React from "react";
import { AbsoluteFill, Composition, Img, registerRoot, staticFile } from "remotion";
import { COR, GRADIENTE, TITULO } from "../marca";

const Traco: React.FC = () => (
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor={COR.roxo} />
      <stop offset=".55" stopColor={COR.azul} />
      <stop offset="1" stopColor={COR.ciano} />
    </linearGradient>
  </defs>
);

const Avatar: React.FC = () => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(circle at 30% 25%,rgba(139,61,255,.34),transparent 55%),radial-gradient(circle at 75% 78%,rgba(18,214,255,.26),transparent 55%),${COR.fundo}`,
    }}
  >
    <svg width={800} height={800} fill="none" style={{ position: "absolute" }}>
      <Traco />
      <circle cx={400} cy={400} r={330} stroke="url(#g)" strokeWidth={6} opacity={0.55} />
      <circle cx={400} cy={400} r={352} stroke="url(#g)" strokeWidth={14} strokeDasharray="20 25" opacity={0.35} />
    </svg>
    <Img
      src={staticFile("img/logo-marca.png")}
      style={{ position: "absolute", left: 150, top: 150, width: 500, height: 500, filter: "drop-shadow(0 0 46px rgba(92,120,255,.55))" }}
    />
  </AbsoluteFill>
);

const Engrenagem: React.FC<{ cx: number }> = ({ cx }) => (
  <g stroke="url(#g)" opacity={0.5}>
    <circle cx={cx} cy={720} r={290} strokeWidth={5} />
    <circle cx={cx} cy={720} r={322} strokeWidth={44} strokeDasharray="42 42" />
    <circle cx={cx} cy={720} r={110} strokeWidth={5} />
  </g>
);

// A área segura do YouTube em qualquer tela é 1546 x 423, centralizada: o texto fica dentro dela.
const Banner: React.FC = () => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(900px 700px at 26% 50%,rgba(139,61,255,.30),transparent 70%),radial-gradient(900px 700px at 76% 50%,rgba(18,214,255,.20),transparent 70%),${COR.fundo}`,
    }}
  >
    <AbsoluteFill
      style={{
        opacity: 0.32,
        backgroundImage: "linear-gradient(rgba(154,161,178,.13) 2px,transparent 2px),linear-gradient(90deg,rgba(154,161,178,.13) 2px,transparent 2px)",
        backgroundSize: "64px 64px",
      }}
    />
    <svg width={2560} height={1440} fill="none" style={{ position: "absolute" }}>
      <Traco />
      <Engrenagem cx={190} />
      <Engrenagem cx={2370} />
    </svg>
    <div style={{ position: "absolute", left: 507, top: 508, width: 1546, height: 423, display: "flex", alignItems: "center", justifyContent: "center", gap: 52 }}>
      <Img src={staticFile("img/logo-marca.png")} style={{ width: 250, height: 250, filter: "drop-shadow(0 0 36px rgba(92,120,255,.6))" }} />
      <div>
        <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 118, lineHeight: 1.05, color: COR.texto, letterSpacing: -2 }}>Akylla Studio</div>
        <div
          style={{
            fontFamily: TITULO,
            fontWeight: 500,
            fontSize: 50,
            lineHeight: 1.25,
            marginTop: 14,
            backgroundImage: GRADIENTE,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          Como as coisas funcionam por dentro
        </div>
      </div>
    </div>
  </AbsoluteFill>
);

const Raiz: React.FC = () => (
  <>
    <Composition id="Avatar" component={Avatar} width={800} height={800} fps={30} durationInFrames={1} />
    <Composition id="Banner" component={Banner} width={2560} height={1440} fps={30} durationInFrames={1} />
  </>
);

registerRoot(Raiz);
