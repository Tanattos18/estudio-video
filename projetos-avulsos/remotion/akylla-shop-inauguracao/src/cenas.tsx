import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadSora } from "@remotion/google-fonts/Sora";
import { loadFont as loadDMSans } from "@remotion/google-fonts/DMSans";

// Identidade Akylla Shop, versão clara. Preços conferidos em akyllashop.com em 05/11/2026; fotos do próprio site.
// As legendas são colocadas no Concat: manter a faixa y=1380..1500 livre.
// Os tempos das props são em segundos do vídeo (vêm de public/transcript.json); cada cena desconta o próprio início.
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
const rotulo: React.CSSProperties = { ...titulo, fontFamily: TEXTO, fontWeight: 700, color: COR.laranjaForte, letterSpacing: "0.14em" };
const centro = (top: number): React.CSSProperties => ({ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" });
const MOLA_PRECO = { damping: 10, stiffness: 210 };

const useMola = (atraso = 0, config = { damping: 13, stiffness: 170 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - atraso * fps, fps, config });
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

/** Faixa laranja que atravessa a tela e esconde o corte. `em` é o instante do corte, em segundos. */
export const Varrida: React.FC<{ em: number; sentido: 1 | -1 }> = ({ em, sentido }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(frame, [(em - 0.22) * fps, (em + 0.22) * fps], [1, -1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  if (Math.abs(p) === 1) return null;
  return <div style={{ position: "absolute", top: -200, bottom: -200, left: -420, width: 1920, background: DEGRADE, rotate: "8deg", translate: `${sentido * p * 2100}px 0` }} />;
};

/** Selo fixo no alto durante a parte dos produtos: lembra a oferta e o prazo a qualquer momento do vídeo. */
export const SeloFixo: React.FC = () => {
  const m = useMola(0.15);
  return (
    <div style={centro(168)}>
      <div style={{ padding: "12px 30px", borderRadius: 999, background: DEGRADE, color: COR.branco, fontFamily: TITULO, fontWeight: 800, fontSize: 34, letterSpacing: "0.02em", scale: String(m), boxShadow: "0 12px 30px rgba(255,106,0,0.35)" }}>
        INAUGURAÇÃO · 10% OFF · ATÉ 10/11
      </div>
    </div>
  );
};

const Foto: React.FC<{ src: string; lado: number; zoom?: number; estilo?: React.CSSProperties }> = ({ src, lado, zoom = 1, estilo }) => (
  <div style={{ ...cartao, padding: 16, ...estilo }}>
    <div style={{ width: lado, height: lado, borderRadius: 20, overflow: "hidden" }}>
      <Img src={staticFile(`img/${src}`)} style={{ width: "100%", height: "100%", display: "block", objectFit: "cover", scale: String(zoom) }} />
    </div>
  </div>
);

const Confete: React.FC = () => {
  const frame = useCurrentFrame();
  const cores = [COR.laranja, COR.laranjaForte, COR.laranjaClaro, COR.tinta];
  return (
    <>
      {Array.from({ length: 34 }, (_, i) => {
        const x = random(`x${i}`) * 1080;
        const vel = 5 + random(`v${i}`) * 7;
        const y = ((random(`y${i}`) * 2000 + frame * vel) % 2000) - 40;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + 26 * Math.sin(frame / 12 + i),
              top: y,
              width: 14 + random(`l${i}`) * 14,
              height: 22 + random(`a${i}`) * 14,
              borderRadius: 4,
              background: cores[i % 4],
              opacity: 0.75,
              rotate: `${frame * (4 + i % 5) + i * 40}deg`,
            }}
          />
        );
      })}
    </>
  );
};

// 1. GANCHO: tudo já visível no quadro 0 (miniatura).
export const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const batida = 1 + 0.035 * Math.sin((frame / fps) * Math.PI * 2 * 1.4);
  const flutua = (i: number) => `0 ${10 * Math.sin(frame / 14 + i * 2)}px`;
  return (
    <AbsoluteFill>
      <Confete />
      <div style={{ position: "absolute", top: 175, left: 60, right: 60, display: "flex", justifyContent: "space-between" }}>
        <Foto src="w31-frente.webp" lado={250} estilo={{ padding: 10, rotate: "-6deg", translate: flutua(0) }} />
        <Foto src="drone-wrj12619.webp" lado={250} estilo={{ padding: 10, rotate: "3deg", translate: flutua(1) }} />
        <Foto src="fone-bluetooth-fon9856.webp" lado={250} estilo={{ padding: 10, rotate: "7deg", translate: flutua(2) }} />
      </div>
      <div style={{ ...titulo, left: 0, right: 0, top: 455, fontSize: 390, lineHeight: 1, scale: String(batida) }}>
        <span style={destaque}>10%</span>
      </div>
      <div style={{ ...titulo, top: 860, fontSize: 124, lineHeight: 1.08 }}>
        de desconto
        <br />
        na <span style={destaque}>loja inteira</span>
      </div>
    </AbsoluteFill>
  );
};

// 2. ABERTURA: o 42 chega ao valor junto da fala ("quarenta e dois", 5,58 a 6,01 s).
export const Abertura: React.FC<{ de: number }> = ({ de }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logo = useMola(0.05, { damping: 12, stiffness: 140 });
  const ina = useMola(3.14 - de);
  const cidade = useMola(4.71 - de);
  const num = useMola(5.43 - de, MOLA_PRECO);
  const prod = useMola(6.25 - de);
  const n = Math.round(interpolate(frame, [(5.45 - de) * fps, (6.0 - de) * fps], [1, 42], clamp));
  return (
    <AbsoluteFill>
      <div style={centro(180)}>
        <Img src={staticFile("img/logo-akylla.webp")} style={{ width: 290, height: 290, borderRadius: 40, scale: String(logo), boxShadow: "0 30px 80px rgba(4,8,18,0.3)" }} />
      </div>
      <div style={{ ...titulo, left: 30, right: 30, top: 505, fontSize: 112, opacity: ina, translate: `0 ${(1 - ina) * 30}px` }}>
        <span style={destaque}>Inauguração</span>
      </div>
      <div style={{ ...titulo, top: 645, fontFamily: TEXTO, fontWeight: 700, fontSize: 56, color: COR.suave, opacity: cidade }}>Akylla Shop · Goiânia</div>
      <div style={{ ...titulo, top: 745, fontSize: 300, lineHeight: 1, opacity: num, scale: String(0.6 + 0.4 * num) }}>{n}</div>
      <div style={{ ...titulo, top: 1060, fontSize: 76, lineHeight: 1.1, opacity: prod, translate: `0 ${(1 - prod) * 24}px` }}>
        produtos
        <br />
        em promoção
      </div>
    </AbsoluteFill>
  );
};

const Preco: React.FC<{ valor: string; em: number; tamanho: number; estilo?: React.CSSProperties }> = ({ valor, em, tamanho, estilo }) => {
  const m = useMola(em, MOLA_PRECO);
  return (
    <div style={{ fontFamily: TITULO, fontWeight: 800, fontSize: tamanho, lineHeight: 1, letterSpacing: "-0.03em", opacity: m, scale: String(0.6 + 0.4 * m), ...estilo }}>
      <span style={destaque}>{valor}</span>
    </div>
  );
};

// 3. PRODUTO EM DESTAQUE: foto grande e preço que entra junto da fala.
export const CenaProduto: React.FC<{
  de: number;
  ate: number;
  categoria: string;
  nome: React.ReactNode;
  foto: string;
  preco: string;
  tPreco: number;
  antes?: string;
  aPartir?: boolean;
  sentido?: 1 | -1;
}> = ({ de, ate, categoria, nome, foto, preco, tPreco, antes, aPartir, sentido = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entra = useMola(0.08, { damping: 13, stiffness: 120 });
  const texto = useMola(0.15);
  const em = tPreco - de;
  const rotuloP = useMola(em - 0.25);
  const off = useMola(0.55, { damping: 8, stiffness: 240 });
  const pix = useMola(em + 0.45);
  const zoom = interpolate(frame, [0, (ate - de) * fps], [1, 1.07], clamp);
  const risco = interpolate(frame, [(em - 0.1) * fps, (em + 0.2) * fps], [0, 100], clamp);
  return (
    <AbsoluteFill>
      <div style={{ ...rotulo, top: 262, fontSize: 36, opacity: texto }}>{categoria}</div>
      <h2 style={{ ...titulo, top: 308, fontSize: 86, lineHeight: 1.05, opacity: texto, translate: `0 ${(1 - texto) * 26}px` }}>{nome}</h2>
      <div style={centro(432)}>
        <div style={{ position: "relative", translate: `${sentido * (1 - entra) * 700}px 0`, rotate: `${sentido * (1 - entra) * 10}deg` }}>
          <Foto src={foto} lado={560} zoom={zoom} />
          <div
            style={{
              position: "absolute",
              top: -26,
              [sentido === 1 ? "right" : "left"]: -56,
              width: 158,
              height: 158,
              borderRadius: "50%",
              background: DEGRADE,
              color: COR.branco,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: TITULO,
              fontWeight: 800,
              fontSize: 50,
              rotate: "-10deg",
              scale: String(off),
              boxShadow: "0 14px 34px rgba(255,106,0,0.4)",
            }}
          >
            -10%
          </div>
        </div>
      </div>
      <div style={{ ...titulo, top: 1044, fontFamily: TEXTO, fontWeight: 700, fontSize: 44, color: COR.suave, opacity: rotuloP }}>
        {antes ? (
          <>
            de{" "}
            <span style={{ position: "relative", display: "inline-block" }}>
              {antes}
              <span style={{ position: "absolute", left: 0, top: "52%", height: 5, width: `${risco}%`, background: COR.alerta, borderRadius: 3 }} />
            </span>{" "}
            por
          </>
        ) : aPartir ? (
          "a partir de"
        ) : (
          "por"
        )}
      </div>
      <Preco valor={preco} em={em} tamanho={136} estilo={{ ...titulo, left: 20, right: 20, top: 1098 }} />
      <div style={{ ...titulo, top: 1246, fontFamily: TITULO, fontSize: 48, opacity: pix }}>no PIX</div>
    </AbsoluteFill>
  );
};

const CartaoDuo: React.FC<{ top: number; em: number; nome: string; foto: string; preco: string; tPreco: number; aPartir?: boolean; sentido: 1 | -1 }> = ({ top, em, nome, foto, preco, tPreco, aPartir, sentido }) => {
  const m = useMola(em, { damping: 13, stiffness: 130 });
  const pr = useMola(tPreco - 0.2);
  return (
    <div style={{ ...cartao, position: "absolute", top, left: 64, right: 64, height: 470, padding: 22, display: "flex", alignItems: "center", gap: 30, opacity: m, translate: `${sentido * (1 - m) * 900}px 0` }}>
      <div style={{ width: 400, height: 400, borderRadius: 22, overflow: "hidden", flexShrink: 0 }}>
        <Img src={staticFile(`img/${foto}`)} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, minWidth: 0 }}>
        <div style={{ fontFamily: TITULO, fontWeight: 800, fontSize: 52, lineHeight: 1.08, letterSpacing: "-0.02em", color: COR.tinta }}>{nome}</div>
        <div style={{ fontFamily: TEXTO, fontWeight: 700, fontSize: 36, color: COR.suave, opacity: pr, marginTop: 14 }}>{aPartir ? "a partir de" : "por"}</div>
        <Preco valor={preco} em={tPreco} tamanho={82} estilo={{ transformOrigin: "left center" }} />
        <div style={{ fontFamily: TITULO, fontWeight: 800, fontSize: 36, color: COR.tinta, opacity: pr }}>no PIX</div>
      </div>
    </div>
  );
};

// 4. DOIS PRODUTOS NA MESMA CENA
export const CenaDuo: React.FC<{ de: number; a: Omit<React.ComponentProps<typeof CartaoDuo>, "top" | "sentido" | "em"> & { em: number }; b: Omit<React.ComponentProps<typeof CartaoDuo>, "top" | "sentido" | "em"> & { em: number } }> = ({ de, a, b }) => (
  <AbsoluteFill>
    <CartaoDuo {...a} top={275} em={a.em - de} tPreco={a.tPreco - de} sentido={1} />
    <CartaoDuo {...b} top={775} em={b.em - de} tPreco={b.tPreco - de} sentido={-1} />
  </AbsoluteFill>
);

// Ícones desenhados aqui: emoji complexo sai apagado no Chrome do Remotion.
const Icone: React.FC<{ tipo: "pix" | "cartao" | "loja" | "pino" | "balao" | "escudo" }> = ({ tipo }) => {
  const props = { fill: "none", stroke: COR.branco, strokeWidth: 8, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <div style={{ width: 150, height: 150, flexShrink: 0, borderRadius: 42, background: DEGRADE, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 14px 34px rgba(255,106,0,0.35)" }}>
      {tipo === "pix" ? (
        <span style={{ fontFamily: TITULO, fontWeight: 800, fontSize: 58, color: COR.branco, letterSpacing: "-0.02em" }}>PIX</span>
      ) : (
        <svg width={96} height={96} viewBox="0 0 100 100">
          {tipo === "cartao" ? (
            <>
              <rect x={10} y={22} width={80} height={56} rx={10} {...props} />
              <line x1={10} y1={42} x2={90} y2={42} {...props} />
              <line x1={24} y1={62} x2={46} y2={62} {...props} />
            </>
          ) : null}
          {tipo === "loja" ? (
            <>
              <path d="M14 40 L22 16 L78 16 L86 40 Z" {...props} />
              <path d="M20 42 L20 86 L80 86 L80 42" {...props} />
              <path d="M42 86 L42 60 L60 60 L60 86" {...props} />
            </>
          ) : null}
          {tipo === "pino" ? (
            <>
              <path d="M50 90 C28 62 20 50 20 38 C20 20 34 10 50 10 C66 10 80 20 80 38 C80 50 72 62 50 90 Z" {...props} />
              <circle cx={50} cy={38} r={11} {...props} />
            </>
          ) : null}
          {tipo === "balao" ? <path d="M50 14 C26 14 10 30 10 48 C10 58 15 66 22 72 L18 88 L38 80 C42 81 46 82 50 82 C74 82 90 66 90 48 C90 30 74 14 50 14 Z" {...props} /> : null}
          {tipo === "escudo" ? (
            <>
              <path d="M50 10 L84 22 L84 48 C84 68 70 82 50 90 C30 82 16 68 16 48 L16 22 Z" {...props} />
              <path d="M34 50 L46 62 L68 38" {...props} />
            </>
          ) : null}
        </svg>
      )}
    </div>
  );
};

const LinhaInfo: React.FC<{ em: number; tipo: React.ComponentProps<typeof Icone>["tipo"]; forte: string; fraco: string; tFraco?: number; sentido: 1 | -1 }> = ({ em, tipo, forte, fraco, tFraco, sentido }) => {
  const m = useMola(em);
  const f = useMola(tFraco ?? em + 0.2);
  return (
    <div style={{ ...cartao, padding: "40px 36px", display: "flex", alignItems: "center", gap: 36, opacity: m, translate: `${sentido * (1 - m) * 500}px 0` }}>
      <Icone tipo={tipo} />
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <span style={{ fontFamily: TITULO, fontWeight: 800, fontSize: 56, lineHeight: 1.1, letterSpacing: "-0.02em", color: COR.tinta }}>{forte}</span>
        <span style={{ fontFamily: TEXTO, fontWeight: 700, fontSize: 42, lineHeight: 1.15, color: COR.suave, opacity: f }}>{fraco}</span>
      </div>
    </div>
  );
};

// 5. PAGAMENTO, ENTREGA E CONFIANÇA
export const CenaInfo: React.FC<{ de: number; chamada: React.ReactNode; linhas: Array<Omit<React.ComponentProps<typeof LinhaInfo>, "sentido">> }> = ({ de, chamada, linhas }) => {
  const m = useMola(0.05);
  return (
    <AbsoluteFill>
      <h2 style={{ ...titulo, top: 350, fontSize: 92, lineHeight: 1.06, opacity: m, translate: `0 ${(1 - m) * 24}px` }}>{chamada}</h2>
      <div style={{ position: "absolute", top: 620, left: 70, right: 70, display: "flex", flexDirection: "column", gap: 44 }}>
        {linhas.map((l, i) => (
          <LinhaInfo key={l.forte} {...l} em={l.em - de} tFraco={l.tFraco === undefined ? undefined : l.tFraco - de} sentido={i % 2 === 0 ? 1 : -1} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// 6. CHAMADA
export const Chamada: React.FC<{ de: number }> = ({ de }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logo = useMola(0.05, { damping: 12, stiffness: 140 });
  const ate = useMola(0.15);
  const data = useMola(56.05 - de, MOLA_PRECO);
  const site = useMola(57.2 - de, MOLA_PRECO);
  const extra = useMola(58.8 - de);
  const respira = 1 + 0.015 * Math.sin(((frame / fps) * Math.PI * 2) / 1.1);
  return (
    <AbsoluteFill>
      <div style={centro(175)}>
        <Img src={staticFile("img/logo-akylla.webp")} style={{ width: 230, height: 230, borderRadius: 34, scale: String(logo), boxShadow: "0 24px 70px rgba(4,8,18,0.3)" }} />
      </div>
      <div style={{ ...titulo, top: 435, fontSize: 64, fontWeight: 600, color: COR.suave, opacity: ate }}>Promoção só até</div>
      <div style={{ ...titulo, top: 510, fontSize: 220, lineHeight: 1, opacity: data, scale: String(0.6 + 0.4 * data) }}>
        <span style={destaque}>10/11</span>
      </div>
      <div style={{ ...titulo, top: 765, fontSize: 54, fontWeight: 600, color: COR.suave, opacity: site }}>Compre em</div>
      <div style={{ ...titulo, left: 20, right: 20, top: 835, fontSize: 106, lineHeight: 1.1, opacity: site, scale: String((0.6 + 0.4 * site) * respira) }}>
        <span style={destaque}>akyllashop.com</span>
      </div>
      <div style={{ ...titulo, top: 1000, fontFamily: TEXTO, fontWeight: 700, fontSize: 46, opacity: extra }}>@akylla.shop · (62) 98151-7002</div>
      <div style={{ ...titulo, top: 1275, fontFamily: TEXTO, fontWeight: 500, fontSize: 30, letterSpacing: 0, color: COR.suave, opacity: extra }}>Imagens ilustrativas. Preços sujeitos a alteração.</div>
    </AbsoluteFill>
  );
};
