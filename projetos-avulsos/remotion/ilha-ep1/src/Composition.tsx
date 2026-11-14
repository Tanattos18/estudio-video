import React from "react";
import { AbsoluteFill, Composition, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { loadFont as loadPoppins } from "@remotion/google-fonts/Poppins";
import { Boneco, COR } from "./arte";
import { CaudaAviao, Coco, Fogueira, Mala, Pegadas, Peixe, Praia, Radio, Rocha } from "./ilha";
import { LEGENDAS } from "./legendas";
import { arco, cascata, estado, fala, MOLAS, pose } from "./anima";
import { PALAVRAS } from "./palavras";

// "Ilha dos Desconhecidos" — Episódio 1 (demo, 16:9, ~61 s). Dorama de sobrevivência com bonecos 2D planos.
// História, personagens e cenários originais. Narração Antônio + Hana na voz Francisca (voz/falar_natural.py),
// sons CC0 + sintetizados (sons/sintetizar.py), trilha ACE-Step (sons/trilha.py).
const { fontFamily: FONTE } = loadPoppins("normal", { weights: ["600", "800"], subsets: ["latin", "latin-ext"] });

const FPS = 30;
const DURACAO = 60.8;
export const MyComposition = () => (
  <Composition id="IlhaEp1" component={IlhaEp1} durationInFrames={Math.round(DURACAO * FPS)} fps={FPS} width={1920} height={1080} />
);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const useT = () => useCurrentFrame() / useVideoConfig().fps;
const mola = (t: number, em: number, config = { damping: 12, stiffness: 160 }) => spring({ frame: Math.round((t - em) * FPS), fps: FPS, config });
const piscar = (t: number, fase = 0) => ((t + fase) % 3.4 < 0.12 ? 1 : 0);

const Cena: React.FC<{ t: number; dur: number; zoom?: [number, number]; foco?: [number, number]; desloc?: [number, number]; children: React.ReactNode }> = ({ t, dur, zoom = [1, 1.05], foco = [960, 540], desloc = [0, 0], children }) => {
  const z = interpolate(t, [0, dur], zoom, clamp);
  const dy = interpolate(t, [0, dur], desloc, clamp);
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <g transform={`translate(0 ${dy}) translate(${foco[0]} ${foco[1]}) scale(${z}) translate(${-foco[0]} ${-foco[1]})`}>{children}</g>
      </svg>
    </AbsoluteFill>
  );
};

const Balao: React.FC<{ t: number; em: number; texto: string; x: number; y: number; largura?: number; cauda?: "esq" | "dir" }> = ({ t, em, texto, x, y, largura = 560, cauda = "esq" }) => {
  if (t < em) return null;
  const m = mola(t, em);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: largura, opacity: m, scale: String(0.7 + 0.3 * m), transformOrigin: cauda === "esq" ? "10% 100%" : "90% 100%" }}>
      <div style={{ background: "#fffaf0", border: "5px solid #141414", borderRadius: 34, padding: "22px 30px", fontFamily: FONTE, fontWeight: 800, fontSize: 42, lineHeight: 1.2, color: "#141414" }}>{texto}</div>
      <div style={{ position: "absolute", bottom: -26, [cauda === "esq" ? "left" : "right"]: 60, width: 0, height: 0, borderLeft: "18px solid transparent", borderRight: "18px solid transparent", borderTop: "30px solid #141414" }} />
    </div>
  );
};

/** Cartão de apresentação no estilo dorama. */
const Cartao: React.FC<{ t: number; em: number; nome: string; papel: string; x: number; y: number; cor: string }> = ({ t, em, nome, papel, x, y, cor }) => {
  if (t < em) return null;
  const m = mola(t, em, { damping: 15, stiffness: 140 });
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: m, translate: `${(1 - m) * -60}px 0`, background: "rgba(30,24,40,0.42)", padding: "24px 40px 28px", borderRadius: 28 }}>
      <div style={{ fontFamily: FONTE, fontWeight: 800, fontSize: 96, lineHeight: 1, color: "#fffaf0", textShadow: "0 6px 18px rgba(0,0,0,0.35)" }}>{nome}</div>
      <div style={{ marginTop: 10, height: 8, width: 120 + 260 * m, background: cor, borderRadius: 4 }} />
      <div style={{ marginTop: 12, fontFamily: FONTE, fontWeight: 600, fontSize: 40, color: "#fffaf0", textShadow: "0 4px 12px rgba(0,0,0,0.35)" }}>{papel}</div>
    </div>
  );
};

const Dia: React.FC<{ t: number; texto: string }> = ({ t, texto }) => {
  const a = interpolate(t, [0.1, 0.4, 2.4, 2.8], [0, 1, 1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 90, top: 70, opacity: a, fontFamily: FONTE, fontWeight: 800, fontSize: 64, color: "#fffaf0", background: "rgba(20,20,20,0.45)", padding: "6px 30px", borderRadius: 16, letterSpacing: "0.08em" }}>
      {texto}
    </div>
  );
};

const Onomato: React.FC<{ t: number; em: number; texto: string; x: number; y: number }> = ({ t, em, texto, x, y }) => {
  if (t < em || t > em + 0.6) return null;
  const m = mola(t, em, { damping: 8, stiffness: 300 });
  return <div style={{ position: "absolute", left: x, top: y, fontFamily: FONTE, fontWeight: 800, fontSize: 70, color: "#fffaf0", WebkitTextStroke: "4px #141414", paintOrder: "stroke fill", scale: String(m), rotate: "-8deg" }}>{texto}</div>;
};

const Legendas: React.FC = () => {
  const t = useT();
  const l = LEGENDAS.find((x) => t >= x.de && t < x.ate + 0.25);
  if (!l) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 968, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: FONTE, fontWeight: 600, fontSize: 38, color: "#fffaf0", background: "rgba(20,20,20,0.6)", padding: "8px 24px", borderRadius: 12 }}>{l.texto}</div>
    </div>
  );
};

// ---------- CENAS (tt = segundos do vídeo) ----------

const S1Acorda: React.FC = () => {
  const t = useT();
  const titulo = interpolate(t, [2.9, 3.5], [1, 0], clamp);
  const olhos = t < 0.9 ? 1 : piscar(t);
  const agua = Math.max(0, Math.sin(t * 1.6)) * 40;
  return (
    <AbsoluteFill>
      <Cena t={t} dur={3.6} zoom={[1.15, 1.05]} foco={[960, 760]}>
        <Praia t={t} hora="manha" />
        <path d={`M1180 ${790 - agua * 0.2} Q1350 ${760 - agua * 0.4} 1520 ${800} L1520 830 L1180 830 Z`} fill="#8fc0c6" opacity={0.6} />
        <g transform="rotate(-90 980 820)">
          <Boneco t={t} fase={0} quem="voce" x={980} y={820} h={360} expr={t < 1.4 ? "cansado" : "surpreso"} piscar={olhos} />
        </g>
      </Cena>
      <div style={{ position: "absolute", left: 360, right: 360, top: 60, padding: "18px 0 22px", textAlign: "center", opacity: titulo, background: "rgba(30,24,40,0.45)", borderRadius: 30 }}>
        <div style={{ fontFamily: FONTE, fontWeight: 800, fontSize: 104, color: "#fffaf0", textShadow: "0 8px 24px rgba(40,30,20,0.45)", letterSpacing: "0.02em" }}>Ilha dos Desconhecidos</div>
        <div style={{ fontFamily: FONTE, fontWeight: 600, fontSize: 46, color: "#fffaf0", textShadow: "0 4px 14px rgba(40,30,20,0.45)" }}>Episódio 1</div>
      </div>
    </AbsoluteFill>
  );
};

const S2Grupo: React.FC = () => {
  const t = useT();
  const tt = t + 3.6;
  return (
    <AbsoluteFill>
      <Cena t={t} dur={6.5} zoom={[1, 1.06]}>
        <Praia t={t} hora="dia">
          <CaudaAviao x={1230} y={640} t={t} />
        </Praia>
        <Mala x={1240} y={930} s={0.9} />
        <Boneco t={t} fase={0} quem="voce" x={460} y={920} h={360} expr="cansado" piscar={piscar(t)} olhar={0.6 + (-0.9 - 0.6) * cascata(tt, 8.3, 0)} />
        <Boneco t={t} fase={1.7} quem="hana" x={720} y={930} h={350} expr="normal" piscar={piscar(t, 1)} olhar={0.6 + (-0.9 - 0.6) * cascata(tt, 8.3, 1)} />
        <Boneco t={t} fase={3.1} quem="davi" x={980} y={930} h={340} expr="triste" piscar={piscar(t, 2)} olhar={0.4 + (-0.9 - 0.4) * cascata(tt, 8.3, 2)} />
        <Boneco t={t} fase={4.4} quem="bento" x={1560} y={900} h={370} expr="normal" piscar={piscar(t, 0.5)} olhar={0.9} flip />
      </Cena>
    </AbsoluteFill>
  );
};

const S3Apresenta: React.FC = () => {
  const t = useT();
  const tt = t + 10.1;
  const parte = tt < 12.9 ? 0 : tt < 15.6 ? 1 : 2;
  const tl = parte === 0 ? t : parte === 1 ? tt - 12.9 : tt - 15.6;
  return (
    <AbsoluteFill>
      <Cena t={tl} dur={3} zoom={[1, 1.06]} foco={[1100, 600]}>
        <Praia t={t} hora="dia" coqueiros={parte !== 2} />
        {parte === 0 ? <Boneco t={t} fase={1.7} quem="hana" x={1250} y={1500} h={1100} expr="determinado" piscar={piscar(t)} olhar={-0.4} /> : null}
        {parte === 1 ? (
          <g>
            <Boneco t={t} fase={3.1} quem="davi" x={1250} y={1500} h={1100} expr="feliz" piscar={piscar(t, 1)} olhar={-0.6} />
            <Coco x={1060} y={1020} r={44} />
          </g>
        ) : null}
        {parte === 2 ? <Boneco t={t} fase={4.4} quem="bento" x={1250} y={1500} h={1100} expr="normal" piscar={0} olhar={1} flip /> : null}
      </Cena>
      {parte === 0 ? <Cartao t={tt} em={10.3} nome="Hana" papel="médica · não chora" x={140} y={330} cor={"#b4a2d4"} /> : null}
      {parte === 1 ? <Cartao t={tt} em={13.1} nome="Davi" papel="só pensa em comida" x={140} y={330} cor={"#e0883a"} /> : null}
      {parte === 2 ? <Cartao t={tt} em={15.9} nome="???" papel="não tira os olhos do mar" x={140} y={330} cor={"#7d8a5a"} /> : null}
    </AbsoluteFill>
  );
};

const S4Hana: React.FC = () => {
  const t = useT();
  const tt = t + 18.6;
  return (
    <AbsoluteFill>
      <Cena t={t} dur={4.3} zoom={[1.05, 1.12]} foco={[800, 500]}>
        <Praia t={t} hora="dia" />
        <Boneco t={t} fase={1.7} quem="hana" x={700} y={1900} h={1700} expr="determinado" piscar={piscar(t)} olhar={0.3} abre={fala(tt, PALAVRAS, 18.7, 22.2)} />
      </Cena>
      <Balao t={tt} em={18.75} texto="Primeiro, água. Depois, fogo. Chorar fica pra depois." x={1120} y={240} largura={620} />
    </AbsoluteFill>
  );
};

const S5Coco: React.FC = () => {
  const t = useT();
  const tt = t + 22.9;
  const golpe = [25.3, 25.6, 25.9].some((g) => tt > g - 0.15 && tt < g);
  const golpes = pose(tt, [80, 20], [25.15, 25.3, 25.45, 25.6, 25.75, 25.9].map((em, i) => [em, i % 2 === 0 ? [150, 10] : [80, 20]] as [number, [number, number]]), MOLAS.susto);
  return (
    <AbsoluteFill>
      <Cena t={t} dur={3.8}>
        <Praia t={t} hora="dia" />
        <Rocha x={1080} y={950} h={180} />
        <Boneco t={t} fase={0} quem="voce" x={840} y={930} h={400} expr={tt > 25.2 ? "triste" : "determinado"} piscar={piscar(t)} olhar={0.8} bracoD={golpes} bracoE={golpes} />
        <Coco x={golpe ? 960 : 1010} y={golpe ? 580 : 760} r={36} />
      </Cena>
      <Dia t={t} texto="DIA 1" />
      <Onomato t={tt} em={25.3} texto="TOC" x={1120} y={560} />
      <Onomato t={tt} em={25.6} texto="TOC" x={1180} y={500} />
      <Onomato t={tt} em={25.9} texto="TOC" x={1100} y={450} />
    </AbsoluteFill>
  );
};

const S6Peixe: React.FC = () => {
  const t = useT();
  const tt = t + 26.7;
  const pescou = tt > 28.1;
  const sobe = pescou ? mola(tt, 28.1) : 0;
  return (
    <AbsoluteFill>
      <Cena t={t} dur={4.4} zoom={[1, 1.1]} foco={[900, 700]}>
        <Praia t={t} hora="dia" horizonte={420} />
        <Boneco t={t} fase={3.1} quem="davi" x={900} y={980} h={380} expr={pescou ? "feliz" : "determinado"} piscar={piscar(t)} bracoD={pose(tt, [40, 40], [[28.1, [165, 0]]], MOLAS.rapida)} />
        <rect x={0} y={900} width={1920} height={180} fill="#5f9fb0" opacity={0.55} />
        {tt > 27.55 && !pescou ? (() => {
          const [px, py] = arco(tt, 27.55, 28.1, [1180, 980], [1010, 610], 220);
          return <Peixe x={px} y={py} s={1.0} mexe={Math.sin(tt * 30) * 25} />;
        })() : null}
        {pescou ? <Peixe x={1010} y={980 - 380 * 0.95 - 30 - sobe * 20} s={1.0} mexe={Math.sin(tt * 18) * 14} /> : null}
        <Boneco t={t} fase={1.7} quem="hana" x={1500} y={760} h={260} expr={tt > 30.1 ? "feliz" : "normal"} piscar={piscar(t, 1)} olhar={-0.8} flip />
      </Cena>
      <Dia t={t} texto="DIA 2" />
    </AbsoluteFill>
  );
};

const S7Fogo: React.FC = () => {
  const t = useT();
  const tt = t + 31.1;
  const encosta = interpolate(tt, [33.3, 34.0, 36.3, 36.9], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill>
      <Cena t={t} dur={6.1} zoom={[1, 1.15]} foco={[880, 640]}>
        <Praia t={t} hora="noite" />
        <Fogueira x={1250} y={950} t={t} />
        <Boneco t={t} fase={0} quem="voce" x={760} y={950} h={360} expr={encosta > 0.5 ? "surpreso" : "cansado"} piscar={piscar(t)} olhar={encosta > 0.5 ? 0.9 : 0.6} />
        <g transform={`rotate(${-11 * encosta} 930 950)`}>
          <Boneco t={t} fase={1.7} quem="hana" x={930} y={950} h={340} expr={encosta > 0.5 ? "feliz" : "cansado"} piscar={encosta > 0.5 ? 1 : piscar(t, 1)} olhar={0.4} />
        </g>
        {Array.from({ length: 10 }, (_, i) => (
          <circle key={i} cx={600 + ((i * 173) % 700)} cy={520 + ((i * 91) % 300) - ((t * 20) % 60)} r={10 + (i % 3) * 6} fill="#f8d56a" opacity={0.12 * encosta} />
        ))}
      </Cena>
    </AbsoluteFill>
  );
};

const S8Mala: React.FC = () => {
  const t = useT();
  const tt = t + 37.2;
  return (
    <AbsoluteFill>
      <Cena t={t} dur={3} zoom={[1, 1.12]} foco={[1150, 860]}>
        <Praia t={t} hora="manha" />
        <Mala x={1200} y={930} s={0.9} contorno />
        <Boneco t={t} fase={0} quem="voce" x={820} y={930} h={380} {...estado(tt, [{ em: 38.9, estado: "surpreso" }])} piscar={piscar(t)} olhar={0.8} />
      </Cena>
      <Dia t={t} texto="DIA 3" />
      {tt > 39.2 ? <div style={{ position: "absolute", left: 1170, top: 600, fontFamily: FONTE, fontWeight: 800, fontSize: 130, color: "#141414", scale: String(mola(tt, 39.2)) }}>?</div> : null}
    </AbsoluteFill>
  );
};

const PASSOS: Array<[number, number]> = Array.from({ length: 16 }, (_, i) => [300 + i * 70, 1040 - i * 22]);

const S9Pegadas: React.FC = () => {
  const t = useT();
  const tt = t + 40.2;
  return (
    <AbsoluteFill>
      <Cena t={t} dur={3.6} zoom={[1, 1.25]} foco={[1450, 420]}>
        <Praia t={t} hora="dia" coqueiros={false} />
        <Rocha x={1500} y={760} h={720} />
        <Pegadas pts={PASSOS} ate={interpolate(tt, [40.9, 42.6], [0.05, 1], clamp)} />
      </Cena>
    </AbsoluteFill>
  );
};

const S10Topo: React.FC = () => {
  const t = useT();
  const tt = t + 43.8;
  const luz = tt > 47.5 && Math.floor(tt * 3) % 2 === 0;
  return (
    <AbsoluteFill>
      <Cena t={t} dur={5.2} zoom={[1, 1.18]} foco={[960, 400]}>
        <Praia t={t} hora="tarde" horizonte={760} coqueiros={false} />
        <Rocha x={960} y={1300} h={760} />
        <Boneco t={t} fase={4.4} quem="bento" x={980} y={560} h={360} expr="normal" piscar={0} olhar={0.9} bracoD={pose(tt, [12, 6], [[44.3, [155, 140]]], MOLAS.calma)} />
        <g opacity={tt > 44.6 ? 1 : 0}>
          <Radio x={1060} y={330} s={0.8} luz={luz} />
        </g>
      </Cena>
    </AbsoluteFill>
  );
};

const S11Fala: React.FC = () => {
  const t = useT();
  const luz = Math.floor((t + 49) * 3) % 2 === 0;
  return (
    <AbsoluteFill>
      <Cena t={t} dur={5.9} zoom={[1, 1.1]} foco={[900, 480]}>
        <Praia t={t} hora="tarde" horizonte={900} coqueiros={false} />
        <Boneco t={t} fase={4.4} quem="bento" x={860} y={1900} h={1650} expr="cansado" piscar={0} olhar={-0.6} bracoD={[155, 140]} abre={fala(t + 49, PALAVRAS, 51.0, 54.4, 0.45)} />
        <Radio x={1320} y={430} s={2.2} luz={luz} />
      </Cena>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 45% 45%, transparent 35%, rgba(20,10,30,0.7))" }} />
    </AbsoluteFill>
  );
};

const S12Escondido: React.FC = () => {
  const t = useT();
  const tt = t + 54.9;
  return (
    <AbsoluteFill>
      <Cena t={t} dur={2.5} zoom={[1.05, 1.15]} foco={[860, 600]}>
        <Praia t={t} hora="tarde" horizonte={760} coqueiros={false} />
        <Boneco t={t} fase={0} quem="voce" x={760} y={1040} h={480} expr="surpreso" piscar={0} olhar={0.9} bracoE={pose(tt, [12, 6], [[55.15, [150, 150]]], MOLAS.susto)} />
        <Rocha x={1180} y={1120} h={640} />
      </Cena>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 40% 50%, transparent 40%, rgba(20,10,30,0.6))", opacity: interpolate(tt, [54.9, 55.5], [0, 1], clamp) }} />
    </AbsoluteFill>
  );
};

const S13Fim: React.FC = () => {
  const t = useT();
  const a = mola(t, 0.1);
  return (
    <AbsoluteFill>
      <Cena t={t} dur={3.4} zoom={[1, 1.04]}>
        <Praia t={t} hora="noite" coqueiros />
      </Cena>
      <AbsoluteFill style={{ background: "rgba(10,12,25,0.45)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", opacity: a, translate: `0 ${(1 - a) * 30}px` }}>
        <div style={{ fontFamily: FONTE, fontWeight: 800, fontSize: 120, color: "#fffaf0" }}>Continua...</div>
        <div style={{ fontFamily: FONTE, fontWeight: 600, fontSize: 46, color: "#e8dcc4", marginTop: 10 }}>Ilha dos Desconhecidos · Episódio 1</div>
      </div>
    </AbsoluteFill>
  );
};

const CENAS: Array<[string, number, React.FC]> = [
  ["Acorda", 0, S1Acorda],
  ["Grupo", 3.6, S2Grupo],
  ["Apresentação", 10.1, S3Apresenta],
  ["Hana fala", 18.6, S4Hana],
  ["Coco", 22.9, S5Coco],
  ["Peixe", 26.7, S6Peixe],
  ["Fogueira", 31.1, S7Fogo],
  ["Mala sumiu", 37.2, S8Mala],
  ["Pegadas", 40.2, S9Pegadas],
  ["Topo da pedra", 43.8, S10Topo],
  ["Ele fala", 49.0, S11Fala],
  ["Escondido", 54.9, S12Escondido],
  ["Fim", 57.4, S13Fim],
];

export const IlhaEp1: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: COR.creme }} />
    {CENAS.map(([nome, de, C], i) => {
      const ate = i + 1 < CENAS.length ? CENAS[i + 1][1] : DURACAO;
      return (
        <Sequence key={nome} name={nome} from={Math.round(de * FPS)} durationInFrames={Math.round((ate - de) * FPS)}>
          <C />
        </Sequence>
      );
    })}
    <Legendas />
    <Audio src={staticFile("narracao.wav")} />
    <Audio src={staticFile("sons.wav")} volume={0.3} />
    <Audio src={staticFile("trilha.mp3")} volume={(f) => interpolate(f, [0, 30, 1700, 1824], [0, 0.16, 0.16, 0], clamp)} />
  </>
);
