import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadSora } from "@remotion/google-fonts/Sora";
import { loadFont as loadDMSans } from "@remotion/google-fonts/DMSans";

// Identidade Akylla Shop (variáveis CSS de akyllashop.com), versão clara.
// Dados do produto conferidos em akyllashop.com em 05/11/2026. Fotos: galeria do próprio site.
// As legendas são colocadas no Concat: manter a faixa y=1380..1500 livre.
const { fontFamily: TITULO } = loadSora("normal", { weights: ["600", "800"], subsets: ["latin"] });
const { fontFamily: TEXTO } = loadDMSans("normal", { weights: ["500", "700"], subsets: ["latin"] });

const COR = {
  papel: "#f4f5ef",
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
const centro = (top: number): React.CSSProperties => ({ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" });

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

/** Foto do relógio dentro do cartão branco. Fotos do site têm 700 px: não passar muito disso. */
const Foto: React.FC<{ src: string; lado: number; estilo?: React.CSSProperties }> = ({ src, lado, estilo }) => (
  <div style={{ ...cartao, padding: 18, ...estilo }}>
    <Img src={staticFile(`img/${src}`)} style={{ width: lado, height: lado, borderRadius: 20, display: "block", objectFit: "cover" }} />
  </div>
);

// 1. GANCHO: relógio comum, só com ponteiros, que vira o W31. A frase já está visível no quadro 0 (miniatura).
export const Gancho: React.FC<{ duracao: number }> = ({ duracao }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const saida = useSaida(duracao);
  const troca = spring({ frame: frame - 1.45 * fps, fps, config: { damping: 11, stiffness: 150 } });
  // Ponteiro dos segundos anda aos saltos, como um relógio comum.
  const segundos = Math.floor(frame / 10) * 18;
  const treme = interpolate(frame, [0, 4, 8, 12], [0, -3, 3, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <div style={centro(210)}>
        <div style={{ position: "relative", width: 620, height: 620 }}>
          <svg width={620} height={620} viewBox="0 0 620 620" style={{ position: "absolute", inset: 0, opacity: 1 - troca, scale: String(1 - 0.25 * troca), rotate: `${treme}deg` }}>
            <circle cx={310} cy={310} r={280} fill={COR.branco} stroke={COR.tinta} strokeWidth={22} />
            {Array.from({ length: 12 }, (_, i) => (
              <line key={i} x1={310} y1={62} x2={310} y2={i % 3 === 0 ? 112 : 88} stroke={COR.tinta} strokeWidth={i % 3 === 0 ? 12 : 6} strokeLinecap="round" transform={`rotate(${i * 30} 310 310)`} />
            ))}
            <line x1={310} y1={310} x2={310} y2={170} stroke={COR.tinta} strokeWidth={18} strokeLinecap="round" transform="rotate(-60 310 310)" />
            <line x1={310} y1={310} x2={310} y2={110} stroke={COR.tinta} strokeWidth={12} strokeLinecap="round" transform="rotate(50 310 310)" />
            <line x1={310} y1={340} x2={310} y2={92} stroke={COR.laranjaForte} strokeWidth={6} strokeLinecap="round" transform={`rotate(${segundos} 310 310)`} />
            <circle cx={310} cy={310} r={16} fill={COR.laranjaForte} />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", opacity: troca, scale: String(0.55 + 0.45 * troca) }}>
            <Foto src="w31-frente.webp" lado={580} />
          </div>
        </div>
      </div>
      <h1 style={{ ...titulo, top: 880, fontSize: 124, lineHeight: 1.05 }}>
        Seu relógio
        <br />
        <span style={destaque}>só marca</span>
        <br />
        as horas?
      </h1>
    </AbsoluteFill>
  );
};

const Chip: React.FC<{ em: number; children: React.ReactNode }> = ({ em, children }) => {
  const m = useMola(em);
  return (
    <div
      style={{
        ...cartao,
        display: "inline-flex",
        alignItems: "center",
        gap: 18,
        padding: "20px 34px",
        borderRadius: 999,
        fontFamily: TITULO,
        fontWeight: 800,
        fontSize: 46,
        color: COR.tinta,
        opacity: m,
        scale: String(0.7 + 0.3 * m),
      }}
    >
      <span style={{ width: 18, height: 18, borderRadius: "50%", background: DEGRADE }} />
      {children}
    </div>
  );
};

// 2. PRODUTO
export const Produto: React.FC<{ duracao: number }> = ({ duracao }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const saida = useSaida(duracao);
  const entra = useMola(0.05, { damping: 12, stiffness: 120 });
  const nome = useMola(0.3);
  const aprox = interpolate(frame, [0, duracao * fps], [1, 1.05], clamp);
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <div style={{ ...titulo, top: 190, fontSize: 40, fontFamily: TEXTO, fontWeight: 700, color: COR.laranjaForte, letterSpacing: "0.14em", opacity: nome }}>
        BAZIK · SMARTWATCH
      </div>
      <h2 style={{ ...titulo, top: 250, fontSize: 112, lineHeight: 1.02, opacity: nome, translate: `0 ${(1 - nome) * 30}px` }}>
        W31 <span style={destaque}>Pro Max</span>
      </h2>
      <div style={centro(420)}>
        <div style={{ rotate: `${(1 - entra) * -14}deg`, scale: String((0.6 + 0.4 * entra) * aprox), opacity: entra }}>
          <Foto src="w31-frente.webp" lado={640} />
        </div>
      </div>
      <div style={centro(1170)}>
        <Chip em={2.75}>Tela colorida de alta definição</Chip>
      </div>
    </AbsoluteFill>
  );
};

// Ícones desenhados aqui: emoji complexo sai apagado no Chrome do Remotion.
const Icone: React.FC<{ tipo: "coracao" | "pressao" | "sono" | "corrida" | "musica" | "sino"; pulso?: number }> = ({ tipo, pulso = 1 }) => {
  const props = { fill: "none", stroke: COR.branco, strokeWidth: 8, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <div style={{ width: 120, height: 120, flexShrink: 0, borderRadius: 34, background: DEGRADE, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 14px 34px rgba(255,106,0,0.35)", scale: String(pulso) }}>
      <svg width={78} height={78} viewBox="0 0 100 100">
        {tipo === "coracao" ? <path d="M50 86 C14 60 8 42 12 30 C18 12 42 12 50 32 C58 12 82 12 88 30 C92 42 86 60 50 86 Z" {...props} /> : null}
        {tipo === "pressao" ? (
          <>
            <path d="M14 72 A42 42 0 1 1 86 72" {...props} />
            <line x1={50} y1={58} x2={70} y2={32} {...props} />
            <circle cx={50} cy={58} r={6} fill={COR.branco} />
          </>
        ) : null}
        {tipo === "sono" ? <path d="M74 66 A36 36 0 1 1 40 16 A30 30 0 0 0 74 66 Z" {...props} /> : null}
        {tipo === "corrida" ? (
          <>
            <circle cx={62} cy={16} r={8} fill={COR.branco} />
            <path d="M28 44 L48 30 L66 44 L82 46 M48 30 L56 58 L40 72 L34 90 M56 58 L72 70 L74 90" {...props} />
          </>
        ) : null}
        {tipo === "musica" ? (
          <>
            <path d="M38 76 L38 22 L80 14 L80 66" {...props} />
            <circle cx={26} cy={76} r={12} {...props} />
            <circle cx={68} cy={66} r={12} {...props} />
          </>
        ) : null}
        {tipo === "sino" ? (
          <>
            <path d="M22 70 C30 60 28 50 28 40 C28 26 38 16 50 16 C62 16 72 26 72 40 C72 50 70 60 78 70 Z" {...props} />
            <path d="M42 82 C44 88 56 88 58 82" {...props} />
          </>
        ) : null}
      </svg>
    </div>
  );
};

const Linha: React.FC<{ em: number; tipo: React.ComponentProps<typeof Icone>["tipo"]; texto: string; pulso?: number }> = ({ em, tipo, texto, pulso }) => {
  const m = useMola(em);
  return (
    <div style={{ ...cartao, padding: "24px 34px", display: "flex", alignItems: "center", gap: 36, opacity: m, translate: `${(1 - m) * 160}px 0` }}>
      <Icone tipo={tipo} pulso={pulso} />
      <span style={{ fontFamily: TITULO, fontWeight: 800, fontSize: 62, letterSpacing: "-0.02em", color: COR.tinta }}>{texto}</span>
    </div>
  );
};

const CenaLista: React.FC<{ duracao: number; rotulo: string; children: React.ReactNode }> = ({ duracao, rotulo, children }) => {
  const saida = useSaida(duracao);
  const m = useMola(0);
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <div style={centro(190)}>
        <Foto src="w31-lateral.png" lado={310} estilo={{ opacity: m, scale: String(0.8 + 0.2 * m) }} />
      </div>
      <div style={{ ...titulo, top: 580, fontFamily: TEXTO, fontWeight: 700, fontSize: 44, color: COR.laranjaForte, letterSpacing: "0.12em", opacity: m }}>{rotulo}</div>
      <div style={{ position: "absolute", top: 660, left: 90, right: 90, display: "flex", flexDirection: "column", gap: 24 }}>{children}</div>
    </AbsoluteFill>
  );
};

// 3. SAÚDE: sem valores na tela de propósito (o site não traz medições).
export const Saude: React.FC<{ duracao: number }> = ({ duracao }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const batida = 1 + 0.06 * Math.max(0, Math.sin(((frame / fps) * Math.PI * 2) / 0.85)) ** 6;
  return (
    <CenaLista duracao={duracao} rotulo="ACOMPANHA">
      <Linha em={0.68} tipo="coracao" texto="Batimentos" pulso={batida} />
      <Linha em={1.33} tipo="pressao" texto="Pressão" />
      <Linha em={1.76} tipo="sono" texto="Sono" />
    </CenaLista>
  );
};

// 4. RECURSOS
export const Recursos: React.FC<{ duracao: number }> = ({ duracao }) => (
  <CenaLista duracao={duracao} rotulo="NO SEU PULSO">
    <Linha em={0.24} tipo="corrida" texto="Modos esportivos" />
    <Linha em={1.46} tipo="musica" texto="Música" />
    <Linha em={1.98} tipo="sino" texto="Notificações" />
  </CenaLista>
);

const Celular: React.FC = () => (
  <div style={{ width: 300, height: 540, borderRadius: 54, background: "linear-gradient(160deg, #1d2333, #0b0f1a)", padding: 16, boxShadow: "0 30px 80px rgba(4,8,18,0.3)" }}>
    <div style={{ width: "100%", height: "100%", borderRadius: 40, background: DEGRADE, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
      <div style={{ fontFamily: TITULO, fontWeight: 800, fontSize: 62, color: COR.branco, letterSpacing: "-0.03em" }}>RDFit</div>
      <div style={{ fontFamily: TEXTO, fontWeight: 700, fontSize: 30, color: COR.branco }}>aplicativo</div>
    </div>
  </div>
);

const CaboInducao: React.FC = () => (
  <svg width={110} height={110} viewBox="0 0 100 100">
    <circle cx={50} cy={36} r={26} fill="none" stroke={COR.branco} strokeWidth={8} />
    <circle cx={50} cy={36} r={9} fill={COR.branco} />
    <path d="M50 62 C50 80 28 74 26 92" fill="none" stroke={COR.branco} strokeWidth={8} strokeLinecap="round" />
  </svg>
);

const Pulseira: React.FC = () => (
  <svg width={110} height={110} viewBox="0 0 100 100">
    <path d="M36 6 L64 6 L66 30 L34 30 Z M34 70 L66 70 L64 94 L36 94 Z" fill={COR.branco} />
    <circle cx={50} cy={50} r={22} fill="none" stroke={COR.branco} strokeWidth={8} />
  </svg>
);

const Item: React.FC<{ em: number; icone: React.ReactNode; texto: React.ReactNode }> = ({ em, icone, texto }) => {
  const m = useMola(em);
  return (
    <div style={{ ...cartao, flex: 1, padding: "26px 22px", display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: m, scale: String(0.7 + 0.3 * m) }}>
      <div style={{ width: 150, height: 150, borderRadius: 40, background: DEGRADE, display: "flex", alignItems: "center", justifyContent: "center" }}>{icone}</div>
      <div style={{ fontFamily: TITULO, fontWeight: 800, fontSize: 40, lineHeight: 1.12, letterSpacing: "-0.02em", textAlign: "center", color: COR.tinta }}>{texto}</div>
    </div>
  );
};

// 5. APP E O QUE ACOMPANHA
export const AppCaixa: React.FC<{ duracao: number }> = ({ duracao }) => {
  const saida = useSaida(duracao);
  const fone = useMola(0.05, { damping: 12, stiffness: 130 });
  const vem = useMola(3.15);
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <div style={{ position: "absolute", top: 200, left: 90, right: 90, display: "flex", alignItems: "center", gap: 44 }}>
        <div style={{ opacity: fone, scale: String(0.7 + 0.3 * fone), rotate: `${(1 - fone) * -8}deg` }}>
          <Celular />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24, alignItems: "flex-start" }}>
          <Chip em={1.6}>Android</Chip>
          <Chip em={2.35}>iOS</Chip>
          <Chip em={0.5}>Bluetooth</Chip>
        </div>
      </div>
      <div style={{ ...titulo, top: 790, fontSize: 70, opacity: vem, translate: `0 ${(1 - vem) * 24}px` }}>
        Já vem <span style={destaque}>com</span>
      </div>
      <div style={{ position: "absolute", top: 890, left: 90, right: 90, display: "flex", gap: 26 }}>
        <Item em={3.7} icone={<Pulseira />} texto="Pulseira" />
        <Item em={4.25} icone={<CaboInducao />} texto="Cabo de carga por indução" />
      </div>
    </AbsoluteFill>
  );
};

// 6. PREÇO: cada valor entra junto da fala. Cena começa em 19,6 s.
export const Preco: React.FC<{ duracao: number }> = ({ duracao }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const saida = useSaida(duracao);
  const selo = useMola(0.3, { damping: 9, stiffness: 220 });
  const de = useMola(2.3);
  const risco = interpolate(frame, [4.0 * fps, 4.3 * fps], [0, 100], clamp);
  const por = useMola(4.3, { damping: 10, stiffness: 200 });
  const pix = useMola(5.95);
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <div style={centro(200)}>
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
      <div style={centro(350)}>
        <Foto src="w31-frente.webp" lado={350} estilo={{ opacity: useMola(0.6) }} />
      </div>
      <div style={{ ...titulo, top: 780, fontFamily: TEXTO, fontWeight: 700, fontSize: 60, color: COR.suave, opacity: de }}>
        de{" "}
        <span style={{ position: "relative", display: "inline-block" }}>
          R$ 263,80
          <span style={{ position: "absolute", left: 0, top: "52%", height: 6, width: `${risco}%`, background: COR.alerta, borderRadius: 3 }} />
        </span>
      </div>
      <div style={{ ...titulo, left: 20, right: 20, top: 865, fontSize: 176, lineHeight: 1, opacity: por, scale: String(0.6 + 0.4 * por) }}>
        <span style={destaque}>R$ 237,40</span>
      </div>
      <div style={{ ...titulo, top: 1065, fontFamily: TITULO, fontWeight: 800, fontSize: 62, opacity: pix, scale: String(0.8 + 0.2 * pix) }}>à vista no PIX</div>
      <div style={{ ...titulo, top: 1160, fontFamily: TEXTO, fontWeight: 500, fontSize: 40, color: COR.suave, opacity: pix }}>ou R$ 249,85 em até 12x no cartão</div>
    </AbsoluteFill>
  );
};

// 7. CHAMADA. Cena começa em 26,7 s.
export const Chamada: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logo = useMola(0.05, { damping: 12, stiffness: 140 });
  const validade = useMola(0.25);
  const site = useMola(2.6, { damping: 9, stiffness: 200 });
  const servico = useMola(3.3);
  const respira = 1 + 0.015 * Math.sin(((frame / fps) * Math.PI * 2) / 1.1);
  const easing = Easing.out(Easing.cubic);
  const brilho = interpolate(frame, [2.6 * fps, 3.6 * fps], [0, 1], { ...clamp, easing });
  return (
    <AbsoluteFill>
      <div style={centro(200)}>
        <Img src={staticFile("img/logo-akylla.webp")} style={{ width: 300, height: 300, borderRadius: 40, scale: String(logo), boxShadow: "0 30px 80px rgba(4,8,18,0.3)" }} />
      </div>
      <div style={centro(570)}>
        <div style={{ ...cartao, borderRadius: 999, padding: "20px 42px", fontFamily: TITULO, fontWeight: 800, fontSize: 52, color: COR.laranjaForte, opacity: validade, scale: String(0.8 + 0.2 * validade) }}>
          Promoção até 10/11
        </div>
      </div>
      <div style={{ ...titulo, top: 730, fontSize: 54, fontWeight: 600, color: COR.suave, opacity: site }}>Compre em</div>
      <div style={{ ...titulo, left: 20, right: 20, top: 800, fontSize: 106, lineHeight: 1.1, opacity: site, scale: String((0.6 + 0.4 * site) * (brilho === 1 ? respira : 1)) }}>
        <span style={destaque}>akyllashop.com</span>
      </div>
      <div style={{ ...titulo, top: 1010, fontFamily: TEXTO, fontWeight: 700, fontSize: 44, opacity: servico }}>Garantia de 90 dias</div>
      <div style={{ ...titulo, top: 1070, fontFamily: TEXTO, fontWeight: 700, fontSize: 44, opacity: servico }}>Entrega rápida em Goiânia</div>
    </AbsoluteFill>
  );
};
