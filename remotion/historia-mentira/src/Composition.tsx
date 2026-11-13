import React from "react";
import { AbsoluteFill, Composition, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { loadFont as loadPoppins } from "@remotion/google-fonts/Poppins";
import { Auditorio, Banheiro, Boneco, Cadeiras, COR, Cozinha, Escritorio, Mesa, Quarto, Rua, Sala } from "./arte";
import { LEGENDAS } from "./legendas";

// Demo "E se cada mentira te deixasse mais baixo?" (16:9, ~64 s). História e personagens originais.
// Formato inspirado no tutorial de histórias com bonecos 2D (@ia.sobral), feito aqui sem IA paga:
// narração Antônio (voz/falar_natural.py), sons CC0 (sons/sintetizar.py), trilha ACE-Step (sons/trilha.py).
const { fontFamily: FONTE } = loadPoppins("normal", { weights: ["600", "800"], subsets: ["latin", "latin-ext"] });

const FPS = 30;
const DURACAO = 64.5;
export const MyComposition = () => (
  <Composition id="HistoriaMentira" component={HistoriaMentira} durationInFrames={Math.round(DURACAO * FPS)} fps={FPS} width={1920} height={1080} />
);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const useT = () => useCurrentFrame() / useVideoConfig().fps;
const mola = (t: number, em: number, config = { damping: 12, stiffness: 160 }) => spring({ frame: Math.round((t - em) * FPS), fps: FPS, config });
const piscar = (t: number, fase = 0) => {
  const c = (t + fase) % 3.3;
  return c < 0.12 ? 1 : 0;
};
/** Altura que muda em degraus (encolher/crescer) com um pequeno quique. */
const altura = (t: number, base: number, passos: Array<[number, number]>) =>
  passos.reduce((h, [em, nova]) => h + (nova - h) * (t < em ? 0 : mola(t, em, { damping: 9, stiffness: 220 })), base);

/** Cena com câmera lenta (zoom suave). Conteúdo em SVG 1920 x 1080. */
const Cena: React.FC<{ t: number; dur: number; zoom?: [number, number]; foco?: [number, number]; children: React.ReactNode }> = ({ t, dur, zoom = [1, 1.04], foco = [960, 540], children }) => {
  const z = interpolate(t, [0, dur], zoom, clamp);
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <g transform={`translate(${foco[0]} ${foco[1]}) scale(${z}) translate(${-foco[0]} ${-foco[1]})`}>{children}</g>
      </svg>
    </AbsoluteFill>
  );
};

const Balao: React.FC<{ t: number; em: number; texto: string; x: number; y: number; largura?: number; cauda?: "esq" | "dir" }> = ({ t, em, texto, x, y, largura = 560, cauda = "esq" }) => {
  if (t < em) return null;
  const m = mola(t, em);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: largura, opacity: m, scale: String(0.7 + 0.3 * m), transformOrigin: cauda === "esq" ? "10% 100%" : "90% 100%" }}>
      <div style={{ background: "#fffaf0", border: "5px solid #141414", borderRadius: 34, padding: "22px 30px", fontFamily: FONTE, fontWeight: 800, fontSize: 42, lineHeight: 1.18, color: "#141414" }}>{texto}</div>
      <div style={{ position: "absolute", bottom: -26, [cauda === "esq" ? "left" : "right"]: 60, width: 0, height: 0, borderLeft: "18px solid transparent", borderRight: "18px solid transparent", borderTop: "30px solid #141414" }} />
    </div>
  );
};

const Mensagem: React.FC<{ t: number; em: number; texto: string; x?: number; y?: number; lido?: boolean }> = ({ t, em, texto, x = 1300, y = 180, lido }) => {
  const m = mola(t, em - 0.5);
  const enviada = t >= em;
  if (t < em - 0.6) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 420, height: 640, borderRadius: 54, background: "#1d2230", border: "10px solid #f8eedb", padding: "70px 26px", boxSizing: "border-box", translate: `0 ${(1 - m) * 700}px` }}>
      <div style={{ fontFamily: FONTE, fontWeight: 800, fontSize: 30, color: "#f4e9d0", marginBottom: 30 }}>Chefe</div>
      {enviada ? (
        <div style={{ marginLeft: "auto", width: "fit-content", maxWidth: 330, background: "#7fb98a", color: "#10251a", borderRadius: "24px 24px 6px 24px", padding: "16px 22px", fontFamily: FONTE, fontWeight: 600, fontSize: 32, scale: String(mola(t, em)) }}>
          {texto} {lido ? <span style={{ color: "#2d6be0" }}>✓✓</span> : <span>✓</span>}
        </div>
      ) : null}
    </div>
  );
};

const Etiqueta: React.FC<{ t: number; em: number; texto: string; x: number; y: number; cor?: string }> = ({ t, em, texto, x, y, cor = COR.coral }) => {
  if (t < em) return null;
  const m = mola(t, em, { damping: 8, stiffness: 260 });
  const sobe = interpolate(t, [em, em + 2], [0, -30], clamp);
  return (
    <div style={{ position: "absolute", left: x, top: y + sobe, fontFamily: FONTE, fontWeight: 800, fontSize: 64, color: "#fff", background: cor, padding: "6px 22px", borderRadius: 18, scale: String(m), border: "5px solid #f8eedb" }}>
      {texto}
    </div>
  );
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

// ---------- CENAS (props em segundos do vídeo; t = segundos desde o início da cena) ----------

const S1Quarto: React.FC = () => {
  const t = useT();
  const titulo = interpolate(t, [2.6, 3.1], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <Cena t={t} dur={4.6} foco={[700, 600]}>
        <Quarto />
        <Boneco quem="teo" x={700} y={790} h={430} expr="cansado" piscar={piscar(t)} celular="D" bracoD={[30, 100]} bracoE={[20, 10]} olhar={0.5} />
      </Cena>
      <Mensagem t={t} em={3.28} texto="Já tô chegando" />
      <div style={{ position: "absolute", left: 80, right: 80, top: 60, textAlign: "center", opacity: titulo }}>
        <span style={{ fontFamily: FONTE, fontWeight: 800, fontSize: 68, lineHeight: 1.12, color: "#141414", background: "#f8eedb", padding: "6px 28px", borderRadius: 18, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>
          E se cada mentira te deixasse mais baixo?
        </span>
      </div>
    </AbsoluteFill>
  );
};

const S2Espelho: React.FC = () => {
  const t = useT();
  const T0 = 4.55;
  const h = altura(t + T0, 520, [[7.82, 470]]);
  const calca = interpolate(t + T0, [5.6, 6.3], [0, 1], clamp);
  const expr = t + T0 > 7.6 ? "surpreso" : "cansado";
  return (
    <AbsoluteFill>
      <Cena t={t} dur={5} zoom={[1, 1.06]} foco={[700, 600]}>
        <Banheiro />
        <clipPath id="espelho">
          <rect x={988} y={128} width={544} height={624} rx={24} />
        </clipPath>
        <g clipPath="url(#espelho)" opacity={0.75}>
          <Boneco quem="teo" x={1260} y={860} h={h * 0.9} expr={expr} piscar={piscar(t, 1)} calcaLonga={calca} flip />
        </g>
        <Boneco quem="teo" x={620} y={900} h={h} expr={expr} piscar={piscar(t, 1)} calcaLonga={calca} olhar={t + T0 > 6 && t + T0 < 7.5 ? 0 : 0.6} />
        <line x1={250} y1={900 - 520} x2={340} y2={900 - 520} stroke={COR.navy} strokeWidth={6} strokeDasharray="10 8" />
        {t + T0 > 7.82 ? <line x1={250} y1={900 - h} x2={340} y2={900 - h} stroke={COR.coral} strokeWidth={8} /> : null}
      </Cena>
      <Etiqueta t={t + T0} em={7.9} texto="−1 cm" x={360} y={330} />
    </AbsoluteFill>
  );
};

const S3Segunda: React.FC = () => {
  const t = useT();
  const T0 = 9.5;
  const h = altura(t + T0, 470, [[12.43, 420]]);
  return (
    <AbsoluteFill>
      <Cena t={t} dur={5.1}>
        <Cozinha />
        <Boneco quem="teo" x={980} y={900} h={h} expr={t + T0 < 12.3 ? "feliz" : "surpreso"} piscar={piscar(t, 2)} bracoD={t + T0 > 10.4 && t + T0 < 12.3 ? [120, 20] : [12, 6]} calcaLonga={1} />
      </Cena>
      <Balao t={t + T0} em={10.54} texto="Eu adoro segunda-feira!" x={440} y={250} largura={480} cauda="dir" />
      <Etiqueta t={t + T0} em={12.5} texto="−1 cm" x={680} y={360} />
    </AbsoluteFill>
  );
};

/** Plano D (infográfico): fundo azul-marinho, regra em uma linha. */
const S4Regra: React.FC = () => {
  const t = useT();
  const T0 = 14.6;
  const m = mola(t, 0.1);
  const hs = [400, 340, 280];
  return (
    <AbsoluteFill style={{ background: COR.navy }}>
      <Cena t={t} dur={2} zoom={[1, 1.03]}>
        {hs.map((h, i) => (
          <Boneco key={i} quem="teo" x={560 + i * 400} y={900} h={h * (i === 0 ? 1 : mola(t + T0, 14.9 + i * 0.35, { damping: 10, stiffness: 200 }) * 0.12 + 0.88)} expr={i === 0 ? "normal" : "surpreso"} calcaLonga={i ? 1 : 0} />
        ))}
      </Cena>
      <div style={{ position: "absolute", left: 0, right: 0, top: 110, textAlign: "center", fontFamily: FONTE, fontWeight: 800, fontSize: 96, color: "#f8eedb", opacity: m, scale: String(0.8 + 0.2 * m) }}>
        1 mentira = <span style={{ color: COR.coral }}>−1 cm</span>
      </div>
    </AbsoluteFill>
  );
};

const S5Chave: React.FC = () => {
  const t = useT();
  const T0 = 16.6;
  const tt = t + T0;
  const h = altura(tt, 420, [[21.27, 120]]);
  const anda = interpolate(tt, [21.7, 22.5], [0, 1], clamp);
  const x = 520 + anda * 420;
  const pegou = tt >= 22.6;
  const banner = interpolate(tt, [16.7, 17.0, 18.3, 18.6], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill>
      <Cena t={t} dur={7} zoom={[1, 1.22]} foco={[960, 780]}>
        <Sala />
        {!pegou ? <g transform="translate(990 768)"><circle r={14} fill="none" stroke={COR.mostarda} strokeWidth={7} /><rect x={12} y={-4} width={30} height={8} fill={COR.mostarda} /></g> : null}
        <Boneco quem="teo" x={x} y={790} h={h} expr={tt < 21.2 ? "triste" : pegou ? "feliz" : "surpreso"} piscar={piscar(t, 0.4)} bracoD={tt < 21 ? [70, 20] : pegou ? [150, 10] : [30, 20]} passo={anda > 0 && anda < 1 ? tt * 16 : undefined} calcaLonga={1} />
        {pegou ? <g transform={`translate(${x + 22} ${790 - h * 1.05})`}><circle r={10} fill="none" stroke={COR.mostarda} strokeWidth={5} /><rect x={8} y={-3} width={20} height={6} fill={COR.mostarda} /></g> : null}
      </Cena>
      <div style={{ position: "absolute", left: 0, right: 0, top: 90, textAlign: "center", opacity: banner }}>
        <span style={{ fontFamily: FONTE, fontWeight: 800, fontSize: 90, color: "#141414", background: COR.mostarda, padding: "8px 40px", borderRadius: 20 }}>A parte boa</span>
      </div>
    </AbsoluteFill>
  );
};

const S6Esconde: React.FC = () => {
  const t = useT();
  const tt = t + 23.5;
  const procura = tt > 24.9;
  return (
    <AbsoluteFill>
      <Cena t={t} dur={4.1}>
        <Sala />
        <Boneco quem="bia" x={procura ? 520 + Math.min(1, (tt - 24.9) / 1.2) * 260 : 520} y={900} h={330} expr={tt > 26.16 ? "surpreso" : "feliz"} piscar={piscar(t)} bracoE={procura ? [20, 10] : [150, 30]} bracoD={procura ? [20, 10] : [150, 30]} passo={procura && tt < 26.1 ? tt * 12 : undefined} olhar={procura ? Math.sin(tt * 3) : 0} />
        {/* vaso com o Teo minúsculo escondido */}
        <rect x={1540} y={800} width={120} height={100} rx={10} fill={COR.coral} stroke={COR.creme} strokeWidth={4} />
        <Boneco quem="teo" x={1520} y={900} h={80} expr="feliz" calcaLonga={1} />
        <path d="M1600 800 Q1560 680 1600 600 Q1640 680 1600 800 M1600 800 Q1680 700 1700 660 M1600 800 Q1520 720 1500 690" stroke={COR.salviaEsc} strokeWidth={18} fill="none" strokeLinecap="round" />
      </Cena>
      {tt > 26.16 ? <div style={{ position: "absolute", left: 880, top: 360, fontFamily: FONTE, fontWeight: 800, fontSize: 120, color: "#141414", scale: String(mola(tt, 26.16)) }}>?</div> : null}
    </AbsoluteFill>
  );
};

const S7OnibusTrabalho: React.FC = () => {
  const t = useT();
  const tt = t + 27.6;
  const pulo = Math.abs(Math.sin(tt * 6)) * 60;
  const direita = mola(tt, 30.0);
  return (
    <AbsoluteFill>
      <Cena t={t} dur={4.7}>
        {/* ônibus */}
        <rect width={1920} height={1080} fill={COR.mostarda} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={80 + i * 450} y={160} width={380} height={300} rx={20} fill="#cde2ea" stroke={COR.creme} strokeWidth={10} />
        ))}
        <rect y={120} width={1920} height={18} fill="#8a8f99" />
        <path d="M900 138 L900 260 M860 260 Q900 320 940 260 Z" stroke="#8a8f99" strokeWidth={10} fill="none" />
        <rect y={860} width={1920} height={220} fill="#4a4f5c" />
        <Boneco quem="teo" x={900} y={860 - pulo} h={300} expr="determinado" bracoD={[165, 0]} bracoE={[20, 10]} calcaLonga={1} />
      </Cena>
      {/* escritório entra pela direita */}
      <div style={{ position: "absolute", top: 0, bottom: 0, left: 960, right: 0, overflow: "hidden", translate: `${(1 - direita) * 960}px 0`, borderLeft: "10px solid #f8eedb" }}>
        <svg width={960} height={1080} viewBox="480 0 960 1080">
          <Escritorio />
          <Boneco quem="rui" x={1080} y={860} h={460} expr="normal" piscar={piscar(t)} olhar={-0.6} />
          <Boneco quem="teo" x={760} y={900} h={260} expr="triste" bracoD={[170, 0]} calcaLonga={1} />
          <Mesa x={600} y={620} />
        </svg>
      </div>
      <Balao t={tt} em={30.3} texto="Teo?" x={1460} y={170} largura={220} cauda="dir" />
    </AbsoluteFill>
  );
};

const S8Noite: React.FC = () => {
  const t = useT();
  const tt = t + 32.3;
  const hTeo = altura(tt, 420, [[42.2, 330]]);
  const agenda = tt > 37.0 && tt < 40.6;
  return (
    <AbsoluteFill>
      <Cena t={t} dur={12.2} zoom={[1, 1.12]} foco={[960, 640]}>
        <Sala noite />
        <Boneco quem="bia" x={720} y={900} h={330} expr={tt > 41.2 ? "feliz" : "normal"} piscar={piscar(t)} olhar={0.8} bracoD={tt > 34.3 && tt < 37 ? [60, 40] : [12, 6]} />
        <Boneco quem="teo" x={1180} y={900} h={hTeo} expr={tt > 42.1 ? "triste" : tt > 40.6 ? "feliz" : agenda ? "cansado" : "normal"} piscar={piscar(t, 1.4)} olhar={agenda ? 0.4 : -0.8} celular={agenda ? "D" : undefined} bracoD={agenda ? [40, 100] : [12, 6]} calcaLonga={1} flip />
      </Cena>
      <Balao t={tt} em={34.31} texto="Pai, você vai na minha apresentação amanhã?" x={300} y={140} largura={640} />
      {agenda ? (
        <div style={{ position: "absolute", left: 1330, top: 260, width: 400, background: "#fffaf0", border: "5px solid #141414", borderRadius: 22, padding: "18px 24px", fontFamily: FONTE, scale: String(mola(tt, 37.03)) }}>
          <div style={{ fontWeight: 800, fontSize: 30, color: COR.coral }}>Amanhã</div>
          <div style={{ fontWeight: 800, fontSize: 40, color: "#141414" }}>Hora extra</div>
          <div style={{ fontWeight: 600, fontSize: 30, color: "#555" }}>18h às 22h</div>
        </div>
      ) : null}
      {tt < 42.1 ? <Balao t={tt} em={40.8} texto="Vou, claro!" x={1200} y={240} largura={330} cauda="dir" /> : null}
    </AbsoluteFill>
  );
};

const S9Memoria: React.FC = () => {
  const t = useT();
  const tt = t + 44.5;
  const luz = interpolate(tt, [47.6, 48.4], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Cena t={t} dur={6.6} zoom={[1, 1.25]} foco={[1080, 900]}>
        <Auditorio memoria />
        <Boneco quem="bia" x={960} y={640} h={230} expr="triste" olhar={0.5} piscar={piscar(t)} />
        <Cadeiras y={1060} vazia={4} memoria destaque={luz} />
        {[0, 1, 2, 3, 5, 6, 7, 8].map((i) => (
          <circle key={i} cx={240 + i * 200} cy={900} r={42} fill="#3f392f" stroke="#8c8070" strokeWidth={4} />
        ))}
      </Cena>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 60%, transparent 45%, rgba(40,32,22,0.55))" }} />
    </AbsoluteFill>
  );
};

const S10Liga: React.FC = () => {
  const t = useT();
  const tt = t + 51.1;
  const h = altura(tt, 330, [[54.97, 370]]);
  return (
    <AbsoluteFill>
      <Cena t={t} dur={5.5}>
        <Escritorio />
        <Boneco quem="rui" x={1450} y={860} h={460} expr={tt > 54.0 ? "surpreso" : "normal"} piscar={piscar(t)} olhar={-0.7} />
        <Boneco quem="teo" x={760} y={900} h={h} expr="determinado" piscar={piscar(t, 1)} celular="D" bracoD={[150, 140]} calcaLonga={interpolate(tt, [54.9, 55.4], [1, 0.6], clamp)} />
        <line x1={560} y1={900 - 330} x2={640} y2={900 - 330} stroke={COR.navy} strokeWidth={6} strokeDasharray="10 8" />
      </Cena>
      <Balao t={tt} em={53.62} texto="Hoje eu não fico." x={880} y={250} largura={420} />
      <Etiqueta t={tt} em={55.0} texto="+1 cm" x={380} y={470} cor="#5f9a6a" />
    </AbsoluteFill>
  );
};

const S11Corre: React.FC = () => {
  const t = useT();
  const tt = t + 56.6;
  return (
    <AbsoluteFill>
      <Cena t={t} dur={4} zoom={[1, 1]}>
        <Rua desloc={t * 700} />
        <Boneco quem="teo" x={620} y={900} h={370} expr="determinado" passo={tt * 18} bracoE={[20 + Math.sin(tt * 18) * 35, 60]} bracoD={[20 - Math.sin(tt * 18) * 35, 60]} />
      </Cena>
      <Mensagem t={tt} em={59.27} texto="Já tô chegando" x={1320} y={200} lido />
    </AbsoluteFill>
  );
};

const S12Final: React.FC = () => {
  const t = useT();
  const tt = t + 60.6;
  const palmas = Math.sin(tt * 14) > 0;
  return (
    <AbsoluteFill>
      <Cena t={t} dur={3.9} zoom={[1.08, 1]} foco={[960, 700]}>
        <Auditorio />
        <Boneco quem="bia" x={960} y={640} h={240} expr="feliz" piscar={piscar(t)} bracoD={[150 + Math.sin(tt * 8) * 15, 10]} />
        <Cadeiras y={1060} />
        <Boneco quem="teo" x={1040} y={1010} h={300} expr="feliz" piscar={piscar(t, 1)} bracoE={[palmas ? 60 : 75, 80]} bracoD={[palmas ? 60 : 75, 80]} />
      </Cena>
    </AbsoluteFill>
  );
};

const CENAS: Array<[string, number, React.FC]> = [
  ["Quarto", 0, S1Quarto],
  ["Espelho", 4.55, S2Espelho],
  ["Segunda-feira", 9.5, S3Segunda],
  ["Regra", 14.6, S4Regra],
  ["Chave", 16.6, S5Chave],
  ["Esconde-esconde", 23.5, S6Esconde],
  ["Ônibus e trabalho", 27.6, S7OnibusTrabalho],
  ["Noite", 32.3, S8Noite],
  ["Memória", 44.5, S9Memoria],
  ["Liga pro chefe", 51.1, S10Liga],
  ["Corre", 56.6, S11Corre],
  ["Final", 60.6, S12Final],
];

export const HistoriaMentira: React.FC = () => (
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
    <Audio src={staticFile("sons.wav")} volume={0.32} />
    <Audio src={staticFile("trilha.mp3")} volume={(f) => interpolate(f, [0, 30, 1800, 1935], [0, 0.13, 0.13, 0], clamp)} />
  </>
);
