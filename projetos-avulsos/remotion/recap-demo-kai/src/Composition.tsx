import React from "react";
import { AbsoluteFill, Composition, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { loadFont as loadBangers } from "@remotion/google-fonts/Bangers";
import { loadFont as loadPoppins } from "@remotion/google-fonts/Poppins";
import { Arena, Busto, Corpo, Explosao, Linhas, Particulas, POSES, Templo } from "./arte";
import { LEGENDAS } from "./legendas";

// Demo de 60 s no estilo "manhwa recap" (16:9) com história, personagens e desenhos originais.
// Narração: voz neural Antônio (voz/falar_natural.py). Efeitos sonoros sintetizados com ffmpeg (public/sons).
const { fontFamily: SFX } = loadBangers("normal", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: TEXTO } = loadPoppins("normal", { weights: ["600", "800"], subsets: ["latin", "latin-ext"] });

const FPS = 30;
const DURACAO = 62.5;
export const MyComposition = () => (
  <Composition id="RecapKai" component={RecapKai} durationInFrames={Math.round(DURACAO * FPS)} fps={FPS} width={1920} height={1080} />
);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const useT = () => useCurrentFrame() / useVideoConfig().fps;
const mola = (t: number, em: number, config = { damping: 12, stiffness: 160 }) => spring({ frame: Math.round((t - em) * FPS), fps: FPS, config });
const tremor = (t: number, em: number, forca = 18) => {
  const d = t - em;
  if (d < 0 || d > 0.45) return [0, 0];
  const k = forca * (1 - d / 0.45);
  return [Math.sin(d * 90) * k, Math.cos(d * 70) * k];
};

/** Quadro de quadrinho com borda clara, câmera (zoom) e tremor. Conteúdo em SVG 1800 x 860. */
const Quadro: React.FC<{ t: number; zoom?: [number, number]; foco?: [number, number]; tremer?: number[]; entrada?: boolean; children: React.ReactNode; estilo?: React.CSSProperties; dur?: number }> = ({
  t,
  zoom = [1, 1.06],
  foco = [900, 430],
  tremer = [],
  entrada = true,
  children,
  estilo,
  dur = 4,
}) => {
  const z = interpolate(t, [0, dur], zoom, clamp);
  const [sx, sy] = tremer.reduce(([a, b], em) => {
    const [x, y] = tremor(t, em);
    return [a + x, b + y];
  }, [0, 0]);
  const e = entrada ? mola(t, 0, { damping: 15, stiffness: 140 }) : 1;
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        top: 34,
        width: 1800,
        height: 860,
        border: "7px solid #f3eee2",
        borderRadius: 6,
        overflow: "hidden",
        boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
        translate: `${(1 - e) * 240 + sx}px ${sy}px`,
        opacity: e,
        boxSizing: "content-box",
        ...estilo,
      }}
    >
      <svg width="100%" height="100%" viewBox="0 0 1800 860" preserveAspectRatio="xMidYMid slice" style={{ display: "block" }}>
        <g transform={`translate(${foco[0]} ${foco[1]}) scale(${z}) translate(${-foco[0]} ${-foco[1]})`}>{children}</g>
      </svg>
    </div>
  );
};

const Onomato: React.FC<{ t: number; em: number; texto: string; x: number; y: number; cor: string; tam?: number; rot?: number }> = ({ t, em, texto, x, y, cor, tam = 200, rot = -8 }) => {
  const m = mola(t, em, { damping: 8, stiffness: 260 });
  if (t < em) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        fontFamily: SFX,
        fontSize: tam,
        color: cor,
        WebkitTextStroke: "10px #111",
        paintOrder: "stroke fill",
        letterSpacing: "0.04em",
        rotate: `${rot}deg`,
        scale: String(0.4 + 0.6 * m),
        translate: "-50% -50%",
        textShadow: "8px 8px 0 #111",
        whiteSpace: "nowrap",
      }}
    >
      {texto}
    </div>
  );
};

const Balao: React.FC<{ t: number; em: number; texto: string; x: number; y: number; largura?: number; mistico?: boolean }> = ({ t, em, texto, x, y, largura = 620, mistico }) => {
  const m = mola(t, em);
  if (t < em) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: largura,
        padding: "26px 36px",
        borderRadius: 40,
        background: mistico ? "rgba(6,30,48,0.88)" : "#fff",
        border: mistico ? "4px solid #7fe8ff" : "5px solid #111",
        boxShadow: mistico ? "0 0 40px rgba(127,232,255,0.6)" : "none",
        fontFamily: TEXTO,
        fontWeight: 800,
        fontSize: 44,
        lineHeight: 1.2,
        color: mistico ? "#dffaff" : "#111",
        opacity: m,
        scale: String(0.8 + 0.2 * m),
      }}
    >
      {texto}
    </div>
  );
};

const Fundo: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #1b1f2e, #07080d 75%)" }}>
    <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.05) 2px, transparent 2.5px)", backgroundSize: "18px 18px" }} />
  </AbsoluteFill>
);

const Legendas: React.FC = () => {
  const t = useT();
  const l = LEGENDAS.find((x) => t >= x.de && t < x.ate + 0.25);
  if (!l) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 940, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: TEXTO, fontWeight: 600, fontSize: 40, color: "#f3eee2", background: "rgba(0,0,0,0.55)", padding: "10px 26px", borderRadius: 12 }}>{l.texto}</div>
    </div>
  );
};

// ---------- CENAS (t = segundos desde o início da cena) ----------

const Abertura: React.FC = () => {
  const t = useT();
  const carimbo = mola(t, 2.6, { damping: 9, stiffness: 300 });
  return (
    <AbsoluteFill>
      <Quadro t={t} entrada={false} dur={3.4} zoom={[1.04, 1.1]} foco={[1300, 500]}>
        <Templo t={t} />
        <Busto quem="kai" olhos="triste" boca="triste" x={1330} y={330} s={1.05} pingente />
      </Quadro>
      <div style={{ position: "absolute", left: 130, top: 120, fontFamily: SFX, fontSize: 150, lineHeight: 0.95, color: "#ffd23f", WebkitTextStroke: "8px #111", paintOrder: "stroke fill", textShadow: "8px 8px 0 #111" }}>
        O DISCÍPULO
        <br />
        SELADO
      </div>
      <div style={{ position: "absolute", left: 140, top: 450, fontFamily: TEXTO, fontWeight: 800, fontSize: 44, color: "#f3eee2", textShadow: "0 4px 10px #000" }}>Capítulo 1</div>
      {t >= 2.6 ? (
        <div style={{ position: "absolute", left: 1140, top: 620, fontFamily: SFX, fontSize: 130, color: "#e5383b", border: "10px solid #e5383b", padding: "0 30px", rotate: "-14deg", scale: String(2 - carimbo), opacity: carimbo, background: "rgba(255,255,255,0.08)" }}>
          LIXO
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const Treino: React.FC = () => {
  const t = useT();
  const soco = Math.sin(t * 7) > 0 ? POSES.soco : POSES.guarda;
  const barra = mola(t, 1.4);
  return (
    <AbsoluteFill>
      <Quadro t={t} dur={3.6}>
        <rect width={1800} height={860} fill="#3a2a22" />
        {Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x={i * 180} y={0} width={10} height={560} fill="#2a1d17" />
        ))}
        <rect y={560} width={1800} height={300} fill="#6b4a33" />
        <circle cx={1500} cy={170} r={70} fill="#f3eee2" opacity={0.85} />
        <Corpo pose={soco} cor="#1b1d2b" corRoupa="#4a5a7a" detalhe="#c8283a" cabelo="#1b1d2b" x={520} y={520} s={2.1} />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${420 + i * 60} ${170 + ((t * 120 + i * 40) % 90)} q8 18 0 26 q-8 -8 0 -26`} fill="#9fd3ff" />
        ))}
      </Quadro>
      <div style={{ position: "absolute", left: 1020, top: 330, width: 720, opacity: barra, translate: `0 ${(1 - barra) * 30}px` }}>
        <div style={{ fontFamily: TEXTO, fontWeight: 800, fontSize: 44, color: "#f3eee2", textShadow: "0 3px 8px #000" }}>ENERGIA INTERIOR</div>
        <div style={{ marginTop: 16, height: 56, borderRadius: 12, border: "5px solid #f3eee2", background: "rgba(0,0,0,0.5)", position: "relative" }}>
          <div style={{ position: "absolute", inset: 6, width: `${Math.max(0, 6 - t * 2)}%`, background: "#3fd1b0", borderRadius: 6 }} />
        </div>
        <div style={{ fontFamily: SFX, fontSize: 120, color: "#e5383b", WebkitTextStroke: "6px #111", paintOrder: "stroke fill", marginTop: 6 }}>0%</div>
      </div>
    </AbsoluteFill>
  );
};

const Risadas: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Quadro t={t} dur={3.1}>
        <rect width={1800} height={860} fill="#c9b48a" />
        <Linhas cx={900} cy={430} t={t} cor="#a8925f" n={70} raioMin={300} />
        <Busto quem="colega" olhos="fechado" boca="riso" x={300} y={160} s={1.05} />
        <Busto quem="colega" olhos="fechado" boca="riso" x={1500} y={180} s={1.0} flip />
        <Busto quem="kai" olhos="triste" boca="triste" x={900} y={330} s={0.95} />
      </Quadro>
      <Onomato t={t} em={0.2} texto="HAHA" x={330} y={170} cor="#fff" tam={140} rot={-12} />
      <Onomato t={t} em={0.6} texto="HAHAHA" x={1560} y={190} cor="#fff" tam={140} rot={10} />
      <Onomato t={t} em={1.4} texto="FRACO!" x={980} y={130} cor="#ffd23f" tam={120} rot={-4} />
    </AbsoluteFill>
  );
};

const Torneio: React.FC = () => {
  const t = useT();
  const titulo = mola(t, 1.0);
  return (
    <AbsoluteFill>
      <Quadro t={t} dur={4.3} zoom={[1, 1.12]} foco={[900, 600]}>
        <Arena t={t} agito={0.4} />
        <Corpo pose={POSES.parado} cor="#1b1d2b" corRoupa="#4a5a7a" detalhe="#c8283a" cabelo="#1b1d2b" x={900} y={640} s={0.95} />
      </Quadro>
      <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", fontFamily: SFX, fontSize: 130, color: "#ffd23f", WebkitTextStroke: "8px #111", paintOrder: "stroke fill", textShadow: "8px 8px 0 #111", opacity: titulo, scale: String(0.7 + 0.3 * titulo) }}>
        TORNEIO DA PRIMAVERA
      </div>
    </AbsoluteFill>
  );
};

const Versus: React.FC = () => {
  const t = useT();
  const nome = mola(t, 0.65);
  return (
    <AbsoluteFill>
      <Quadro t={t} dur={2.2} zoom={[1, 1.04]}>
        <rect width={1800} height={860} fill="#2a1840" />
        <Linhas cx={1350} cy={430} t={t} cor="#8b4dff" n={80} raioMin={200} />
        <Busto quem="garon" olhos="bravo" boca="desdem" x={1320} y={150} s={1.4} />
        <polygon points="0,0 820,0 620,860 0,860" fill="#1c2a44" />
        <Linhas cx={300} cy={430} t={t} cor="#3a4c70" n={50} raioMin={200} opacidade={0.6} />
        <Busto quem="kai" olhos="arregalado" boca="triste" x={330} y={260} s={1.05} />
        <polygon points="820,0 846,0 646,860 620,860" fill="#f3eee2" />
      </Quadro>
      <div style={{ position: "absolute", left: 1080, top: 640, opacity: nome, translate: `${(1 - nome) * 80}px 0` }}>
        <div style={{ fontFamily: SFX, fontSize: 150, lineHeight: 1, color: "#fff", WebkitTextStroke: "8px #111", paintOrder: "stroke fill" }}>GARON</div>
        <div style={{ fontFamily: TEXTO, fontWeight: 800, fontSize: 40, color: "#e2b04a", textShadow: "0 3px 8px #000" }}>O PRODÍGIO DA SEITA</div>
      </div>
      <Onomato t={t} em={0.05} texto="VS" x={760} y={420} cor="#e5383b" tam={170} rot={-6} />
    </AbsoluteFill>
  );
};

// Cena começa em 16,5 s: soco em 17,14 (0,64) e Kai voa em 18,35 (1,85), cai em 19,5 (3,0).
const Golpe: React.FC = () => {
  const t = useT();
  const avanco = interpolate(t, [0.1, 0.64], [0, 1], clamp);
  const voo = interpolate(t, [1.75, 3.0], [0, 1], clamp);
  const close = t >= 3.35;
  return (
    <AbsoluteFill>
      <Quadro t={t} dur={4.8} tremer={[0.64, 3.0]} zoom={[1.05, 1.12]}>
        <Arena t={t} agito={0.8} />
        {t >= 0.55 && t < 1.2 ? <Explosao cx={980} cy={500} r={300 * mola(t, 0.6, { damping: 10, stiffness: 300 })} cor="#fff6c9" pontas={18} /> : null}
        {t >= 0.55 && t < 1.8 ? <Linhas cx={980} cy={500} t={t} cor="#ffffff" n={70} raioMin={180} /> : null}
        <Corpo pose={POSES.soco} cor="#ecebf5" corRoupa="#4b2a7a" detalhe="#e2b04a" cabelo="#ecebf5" x={560 + avanco * 260} y={560} s={1.5} />
        {voo === 0 ? (
          <Corpo pose={POSES.guarda} cor="#1b1d2b" corRoupa="#4a5a7a" detalhe="#c8283a" cabelo="#1b1d2b" x={1080} y={560} s={1.5} flip rot={t > 0.64 ? 18 : 0} />
        ) : (
          <Corpo pose={POSES.voando} cor="#1b1d2b" corRoupa="#4a5a7a" detalhe="#c8283a" cabelo="#1b1d2b" x={1080 + voo * 560} y={560 - Math.sin(voo * Math.PI) * 260 + voo * 140} s={1.4} rot={-100 * voo - 20} />
        )}
        {voo > 0 && voo < 1 ? <Linhas cx={1080 + voo * 560} cy={500} t={t} cor="#ffffff" n={30} raioMin={220} opacidade={0.5} /> : null}
      </Quadro>
      <Onomato t={t} em={0.64} texto="BAM!" x={980} y={240} cor="#ffd23f" tam={260} rot={-10} />
      <Onomato t={t} em={3.0} texto="THUD" x={1600} y={720} cor="#fff" tam={120} rot={8} />
      {close ? (
        <Quadro t={t - 3.35} dur={1.5} zoom={[1.1, 1.2]} foco={[900, 300]} estilo={{ left: 1000, top: 70, width: 760, height: 460 }}>
          <rect width={1800} height={860} fill="#2e2a33" />
          <g transform="rotate(-12 900 430)">
            <Busto quem="kai" olhos="fechado" boca="sangue" x={900} y={60} s={1.9} ferido pingente />
          </g>
        </Quadro>
      ) : null}
    </AbsoluteFill>
  );
};

const Plateia: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Quadro t={t} dur={2.2} zoom={[1.15, 1.25]} foco={[900, 200]} tremer={[0.2]}>
        <Arena t={t} agito={2} />
      </Quadro>
      <Onomato t={t} em={0.25} texto="GARON! GARON!" x={960} y={560} cor="#fff" tam={160} rot={-5} />
    </AbsoluteFill>
  );
};

// 23,5 s: Kai caído escuta a voz (25,6 = 2,1).
const VozInterna: React.FC = () => {
  const t = useT();
  const escuro = interpolate(t, [0, 1.2], [0, 0.75], clamp);
  return (
    <AbsoluteFill>
      <Quadro t={t} dur={4.2} zoom={[1.05, 1.25]} foco={[900, 380]}>
        <rect width={1800} height={860} fill="#2e2a33" />
        <g transform="rotate(-80 900 430)">
          <Busto quem="kai" olhos={t > 2.1 ? "arregalado" : "fechado"} boca="sangue" x={900} y={70} s={1.5} ferido pingente />
        </g>
        <rect width={1800} height={860} fill="#040611" opacity={escuro} />
        {t > 1.5 ? <Particulas t={t} cor="#7fe8ff" n={40} /> : null}
      </Quadro>
      <Onomato t={t} em={2.1} texto="...!?" x={1350} y={300} cor="#7fe8ff" tam={150} rot={0} />
    </AbsoluteFill>
  );
};

// 27,7 s: o mestre fala (30,55 = 2,85).
const Mestre: React.FC = () => {
  const t = useT();
  const surge = interpolate(t, [0, 1], [0, 0.9], clamp);
  return (
    <AbsoluteFill>
      <Quadro t={t} dur={5.5} zoom={[1, 1.08]} foco={[600, 400]}>
        <rect width={1800} height={860} fill="#03101c" />
        <circle cx={560} cy={400} r={420} fill="#0d3a52" opacity={0.6} />
        <Particulas t={t} cor="#7fe8ff" n={70} />
        <g opacity={surge}>
          <Busto quem="mestre" olhos="fechado" boca="neutro" x={560} y={110} s={1.45} />
        </g>
      </Quadro>
      <Balao t={t} em={0.1} texto="Garoto, você nunca foi fraco." x={1030} y={170} largura={720} mistico />
      <Balao t={t} em={2.85} texto="Sua energia estava selada... por mim." x={1030} y={430} largura={720} mistico />
    </AbsoluteFill>
  );
};

// 33,2 s: pingente.
const Pingente: React.FC = () => {
  const t = useT();
  const pulso = 1 + 0.05 * Math.sin(t * 6);
  return (
    <AbsoluteFill>
      <Quadro t={t} dur={4.6} zoom={[1, 1.15]}>
        <rect width={1800} height={860} fill="#061018" />
        <circle cx={900} cy={430} r={330 * pulso} fill="#3fd1b0" opacity={0.18} />
        <path d="M700 0 Q900 260 1100 0" stroke="#5a4028" strokeWidth={10} fill="none" />
        <g transform={`translate(900 470) scale(${pulso})`}>
          <rect x={-40} y={-250} width={80} height={50} rx={10} fill="#e2b04a" />
          <path d="M0 -210 C120 -100 120 80 0 200 C-120 80 -120 -100 0 -210 Z" fill="#3fd1b0" stroke="#1d7f6a" strokeWidth={12} />
          <path d="M-30 -120 C-60 -60 -60 0 -40 40" stroke="#c9fff2" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.7} />
          <g opacity={0.55}>
            <Busto quem="mestre" olhos="fechado" boca="neutro" x={0} y={-120} s={0.42} />
          </g>
        </g>
        <Particulas t={t} cor="#9ff5e0" n={40} />
      </Quadro>
      <Onomato t={t} em={1.8} texto="MIL ANOS" x={1500} y={170} cor="#3fd1b0" tam={110} rot={6} />
    </AbsoluteFill>
  );
};

// 37,8 s: selo quebra (38,41 = 0,61) e luz explode (40,0 = 2,2).
const Despertar: React.FC = () => {
  const t = useT();
  const luz = interpolate(t, [2.1, 2.5], [0, 1], clamp);
  const flash = interpolate(t, [2.15, 2.3, 2.9], [0, 1, 0], clamp);
  return (
    <AbsoluteFill>
      <Quadro t={t} dur={3.9} zoom={[1, 1.1]} tremer={[0.61, 2.2]}>
        <rect width={1800} height={860} fill="#120c06" />
        {luz > 0 ? <Linhas cx={900} cy={600} t={t} cor="#ffd23f" n={90} raioMin={120} /> : null}
        {luz > 0 ? <Explosao cx={900} cy={620} r={260 + 380 * luz} cor="#ffd23f" pontas={22} giro={t} /> : null}
        <Busto quem="kai" olhos={t > 2.2 ? "brilho" : "arregalado"} boca={t > 2.2 ? "grito" : "sangue"} x={900} y={90} s={1.45} ferido />
        {t > 0.61 ? (
          <g stroke={t > 2.2 ? "#fff" : "#ffd23f"} strokeWidth={8} fill="none" strokeLinecap="round">
            <path d="M900 640 L860 700 L880 760 L840 860" />
            <path d="M900 640 L960 690 L940 740 L990 860" />
            <path d="M900 640 L800 650 L760 610" />
            <path d="M900 640 L1010 630 L1060 600" />
          </g>
        ) : null}
        {t > 2.2 ? <Particulas t={t} cor="#ffe27a" n={80} /> : null}
      </Quadro>
      <Onomato t={t} em={0.61} texto="CRACK" x={1450} y={250} cor="#fff" tam={150} rot={8} />
      <AbsoluteFill style={{ background: "#fff8dc", opacity: flash }} />
    </AbsoluteFill>
  );
};

// 41,7 s: Garon ataca; segura em 44,93 (3,23).
const Captura: React.FC = () => {
  const t = useT();
  const avanco = interpolate(t, [0.1, 3.2], [0, 1], clamp);
  const close = t >= 3.15;
  const onda = interpolate(t, [3.23, 4.2], [0, 1], clamp);
  return (
    <AbsoluteFill>
      {!close ? (
        <Quadro t={t} dur={3.2} zoom={[1, 1.2]} foco={[1300, 430]}>
          <rect width={1800} height={860} fill="#2a1840" />
          <Linhas cx={1500} cy={430} t={t} cor="#8b4dff" n={80} raioMin={150} />
          <g transform={`translate(${-avanco * 200} 0)`}>
            <Busto quem="garon" olhos="bravo" boca="grito" x={700} y={160} s={1.35} />
          </g>
        </Quadro>
      ) : (
        <Quadro t={t - 3.15} dur={2.4} zoom={[1.1, 1]} tremer={[0.08]} entrada={false}>
          <rect width={1800} height={860} fill="#1a1008" />
          <Linhas cx={900} cy={430} t={t} cor="#ffd23f" n={90} raioMin={140} />
          {[0, 1, 2].map((i) => {
            const r = 120 + (onda + i * 0.25) * 600;
            return <circle key={i} cx={900} cy={430} r={r} fill="none" stroke="#fff6c9" strokeWidth={14 * (1 - onda)} opacity={1 - onda} />;
          })}
          {/* braço e punho de Garon (vem da direita) */}
          <rect x={980} y={370} width={900} height={130} fill="#4b2a7a" />
          <rect x={980} y={370} width={40} height={130} fill="#e2b04a" />
          <rect x={880} y={360} width={130} height={150} rx={40} fill="#f4d6bf" stroke="#111" strokeWidth={6} />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${890} ${400 + i * 36} L${960} ${400 + i * 36}`} stroke="#b88f74" strokeWidth={5} />
          ))}
          {/* mão de Kai (vem da esquerda) segurando, com brilho dourado */}
          <rect x={-100} y={390} width={820} height={120} fill="#4a5a7a" />
          <ellipse cx={810} cy={440} rx={110} ry={120} fill="#ffd23f" opacity={0.35} />
          <path d="M700 380 C760 330 840 330 880 360 L900 520 C840 540 760 530 700 500 Z" fill="#f2c9a5" stroke="#111" strokeWidth={6} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={860} y={362 + i * 38} width={110} height={34} rx={16} fill="#f2c9a5" stroke="#111" strokeWidth={5} />
          ))}
          <Particulas t={t} cor="#ffe27a" n={60} />
        </Quadro>
      )}
      <Onomato t={t} em={3.23} texto="TAP!" x={1300} y={230} cor="#ffd23f" tam={230} rot={-8} />
    </AbsoluteFill>
  );
};

const Silencio: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Quadro t={t} dur={2.2} zoom={[1, 1.05]}>
        <Arena t={t} escura />
        <Corpo pose={POSES.parado} cor="#1b1d2b" corRoupa="#4a5a7a" detalhe="#c8283a" cabelo="#1b1d2b" x={980} y={620} s={1.1} />
        <Corpo pose={POSES.guarda} cor="#ecebf5" corRoupa="#4b2a7a" detalhe="#e2b04a" cabelo="#ecebf5" x={800} y={630} s={1.1} rot={-10} />
        <circle cx={980} cy={500} r={120} fill="#ffd23f" opacity={0.18} />
      </Quadro>
      <Onomato t={t} em={0.3} texto="..." x={960} y={200} cor="#fff" tam={220} rot={0} />
    </AbsoluteFill>
  );
};

const Sorriso: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Quadro t={t} dur={2.9} zoom={[1.1, 1.35]} foco={[900, 300]}>
        <rect width={1800} height={860} fill="#1a1008" />
        <circle cx={900} cy={300} r={420} fill="#ffd23f" opacity={0.15} />
        <Particulas t={t} cor="#ffe27a" n={70} />
        <Busto quem="kai" olhos="brilho" boca="sorriso" x={900} y={60} s={1.6} ferido pingente />
      </Quadro>
    </AbsoluteFill>
  );
};

// 52,3 s: alguém observa do alto (53,3 = 1,0).
const Observador: React.FC = () => {
  const t = useT();
  const olhos = interpolate(t, [0.9, 1.4], [0, 1], clamp);
  const capa = Math.sin(t * 3) * 14;
  return (
    <AbsoluteFill>
      <Quadro t={t} dur={5.2} zoom={[1, 1.5]} foco={[1300, 260]}>
        <rect width={1800} height={860} fill="#0b0712" />
        <circle cx={1500} cy={150} r={110} fill="#c9c2e6" opacity={0.9} />
        <path d="M1150 860 L1200 300 L1400 300 L1450 860 Z" fill="#05030a" />
        <path d="M1130 300 L1300 200 L1470 300 Z" fill="#05030a" />
        <g transform="translate(1300 120)">
          <path d={`M-70 180 Q-90 90 -40 40 L40 40 Q90 90 ${70 + capa} 180 Z`} fill="#000" />
          <path d="M-46 50 Q0 -40 46 50 Q0 30 -46 50 Z" fill="#000" />
          <circle cx={0} cy={20} r={44} fill="#000" />
          <ellipse cx={-14} cy={24} rx={9} ry={4} fill="#ff2a3a" opacity={olhos} />
          <ellipse cx={16} cy={24} rx={9} ry={4} fill="#ff2a3a" opacity={olhos} />
          <circle cx={0} cy={24} r={50} fill="#ff2a3a" opacity={0.12 * olhos} />
        </g>
      </Quadro>
    </AbsoluteFill>
  );
};

const Final: React.FC = () => {
  const t = useT();
  const a = mola(t, 0.2);
  const b = mola(t, 2.5);
  return (
    <AbsoluteFill>
      <Quadro t={t} dur={5} zoom={[1, 1.04]}>
        <Templo t={t + 4} />
        <rect width={1800} height={860} fill="#000" opacity={0.45} />
        <Busto quem="kai" olhos="brilho" boca="sorriso" x={1380} y={320} s={1.05} pingente ferido />
      </Quadro>
      <div style={{ position: "absolute", left: 150, top: 230, opacity: a, translate: `${(1 - a) * -60}px 0` }}>
        <div style={{ fontFamily: SFX, fontSize: 170, color: "#ffd23f", WebkitTextStroke: "8px #111", paintOrder: "stroke fill", textShadow: "8px 8px 0 #111" }}>CONTINUA...</div>
        <div style={{ fontFamily: TEXTO, fontWeight: 800, fontSize: 52, color: "#f3eee2", textShadow: "0 4px 10px #000", opacity: b }}>O que acontece depois?</div>
        <div style={{ fontFamily: TEXTO, fontWeight: 600, fontSize: 44, color: "#f3eee2", textShadow: "0 4px 10px #000", opacity: b }}>Comenta aqui embaixo</div>
      </div>
    </AbsoluteFill>
  );
};

const CENAS: Array<[string, number, React.FC]> = [
  ["Abertura", 0, Abertura],
  ["Treino", 3.4, Treino],
  ["Risadas", 7.0, Risadas],
  ["Torneio", 10.1, Torneio],
  ["Versus", 14.35, Versus],
  ["Golpe", 16.5, Golpe],
  ["Plateia", 21.3, Plateia],
  ["Voz interna", 23.5, VozInterna],
  ["Mestre", 27.7, Mestre],
  ["Pingente", 33.2, Pingente],
  ["Despertar", 37.8, Despertar],
  ["Captura", 41.7, Captura],
  ["Silêncio", 47.2, Silencio],
  ["Sorriso", 49.4, Sorriso],
  ["Observador", 52.3, Observador],
  ["Final", 57.5, Final],
];

const SONS: Array<[string, number, number]> = [
  ["whoosh", 16.6, 1],
  ["impacto", 17.14, 0.8],
  ["whoosh", 18.3, 1],
  ["impacto", 19.5, 0.5],
  ["rachadura", 38.41, 0.6],
  ["brilho", 39.5, 0.7],
  ["whoosh", 41.75, 1],
  ["impacto", 44.93, 0.9],
  ["sinistro", 52.4, 0.8],
];

export const RecapKai: React.FC = () => (
  <>
    <Fundo />
    {CENAS.map(([nome, de, Cena], i) => {
      const ate = i + 1 < CENAS.length ? CENAS[i + 1][1] : DURACAO;
      return (
        <Sequence key={nome} name={nome} from={Math.round(de * FPS)} durationInFrames={Math.round((ate - de) * FPS)}>
          <Cena />
        </Sequence>
      );
    })}
    <Legendas />
    <Audio src={staticFile("narracao.wav")} />
    <Audio src={staticFile("sons/fundo.wav")} volume={0.35} />
    {SONS.map(([som, em, vol], i) => (
      <Sequence key={i} name={`som ${som}`} from={Math.round(em * FPS)}>
        <Audio src={staticFile(`sons/${som}.wav`)} volume={vol} />
      </Sequence>
    ))}
  </>
);
