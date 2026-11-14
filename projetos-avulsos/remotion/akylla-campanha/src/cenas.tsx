import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { COR, GRADIENTE, TEXTO, TITULO, cartao, clamp, textoDegrade, useMola, useSaida } from "./marca";
import legendas from "../public/legendas.json";

const titulo: React.CSSProperties = {
  position: "absolute",
  left: 70,
  right: 70,
  textAlign: "center",
  fontFamily: TITULO,
  fontWeight: 700,
  color: COR.texto,
  margin: 0,
  letterSpacing: "-0.02em",
};

/** Fundo escuro com brilhos da marca que flutuam devagar e uma grade sutil. */
export const Fundo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const x1 = 30 + 12 * Math.sin(t * 0.35);
  const y1 = 22 + 8 * Math.cos(t * 0.3);
  const x2 = 72 + 10 * Math.cos(t * 0.28);
  const y2 = 70 + 10 * Math.sin(t * 0.33);
  return (
    <AbsoluteFill style={{ backgroundColor: COR.fundo }}>
      <AbsoluteFill
        style={{
          backgroundImage: [
            `radial-gradient(circle at ${x1}% ${y1}%, rgba(139,61,255,0.45) 0%, transparent 38%)`,
            `radial-gradient(circle at ${x2}% ${y2}%, rgba(18,214,255,0.28) 0%, transparent 40%)`,
            "radial-gradient(circle at 50% 50%, rgba(59,107,255,0.12) 0%, transparent 60%)",
          ].join(","),
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
          maskImage: "radial-gradient(ellipse 80% 60% at 50% 45%, #000 30%, transparent 85%)",
          WebkitMaskImage: "radial-gradient(ellipse 80% 60% at 50% 45%, #000 30%, transparent 85%)",
        }}
      />
    </AbsoluteFill>
  );
};

/** Palavra que entra no momento em que é falada (tempo em segundos dentro da cena). */
const Palavra: React.FC<{ em: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ em, children, style }) => {
  const m = useMola(em - 0.05, { damping: 12, stiffness: 220 });
  return (
    <span style={{ display: "inline-block", opacity: Math.min(1, m * 1.4), translate: `0 ${(1 - m) * 50}px`, scale: String(0.85 + 0.15 * m), ...style }}>
      {children}
    </span>
  );
};

/** Dois balões de conversa (o "boca a boca") que balançam como se alguém falasse. */
const Baloes: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const a = Math.sin(t * 7) * 4;
  const b = Math.sin(t * 7 + 1.6) * 4;
  return (
    <svg width={260} height={210} viewBox="0 0 260 210">
      <defs>
        <linearGradient id="gbal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={COR.roxo} />
          <stop offset="55%" stopColor={COR.azul} />
          <stop offset="100%" stopColor={COR.ciano} />
        </linearGradient>
      </defs>
      <g style={{ translate: `0 ${a}px` }}>
        <path d="M20 20 h130 a20 20 0 0 1 20 20 v60 a20 20 0 0 1 -20 20 h-80 l-30 26 v-26 h-20 a20 20 0 0 1 -20 -20 v-60 a20 20 0 0 1 20 -20 z" fill="url(#gbal)" />
        <circle cx="55" cy="70" r="9" fill={COR.fundo} />
        <circle cx="85" cy="70" r="9" fill={COR.fundo} />
        <circle cx="115" cy="70" r="9" fill={COR.fundo} />
      </g>
      <g style={{ translate: `0 ${b}px` }}>
        <path d="M110 90 h110 a20 20 0 0 1 20 20 v50 a20 20 0 0 1 -20 20 h-10 v24 l-28 -24 h-72 a20 20 0 0 1 -20 -20 v-50 a20 20 0 0 1 20 -20 z" fill={COR.superficie} stroke={COR.destaque} strokeWidth={5} />
        <circle cx="140" cy="135" r="8" fill={COR.destaque} />
        <circle cx="165" cy="135" r="8" fill={COR.destaque} />
        <circle cx="190" cy="135" r="8" fill={COR.destaque} />
      </g>
    </svg>
  );
};

// 1. GANCHO (0–2,95 s)
export const Gancho: React.FC<{ duracao: number }> = ({ duracao }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const saida = useSaida(duracao);
  const tremor = interpolate(frame, [1.84 * fps, 2.0 * fps, 2.15 * fps, 2.3 * fps], [0, -6, 5, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Baloes />
      </div>
      {/* Frase já visível no quadro 0 (miniatura); as palavras-chave entram com a fala. */}
      <h1 style={{ ...titulo, top: 560, fontSize: 108, lineHeight: 1.08 }}>
        Seu negócio ainda depende só do{" "}
        <span style={{ display: "inline-block", rotate: `${tremor * 0.4}deg`, translate: `${tremor}px 0` }}>
          <Palavra em={1.84} style={textoDegrade}>
            boca a boca?
          </Palavra>
        </span>
      </h1>
    </AbsoluteFill>
  );
};

// 2. DOR (2,95–8,45 s): Google não acha, WhatsApp sem resposta
export const Dor: React.FC<{ duracao: number }> = ({ duracao }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const saida = useSaida(duracao);
  const busca = useMola(0.05);
  const x = useMola(1.6, { damping: 10, stiffness: 260 });
  const zap = useMola(3.0);
  const visto = useMola(4.3);
  const texto = "pizzaria no meu bairro";
  const letras = Math.floor(interpolate(frame, [0.35 * fps, 1.3 * fps], [0, texto.length], clamp));
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <div style={{ ...cartao, position: "absolute", left: 90, right: 90, top: 230, padding: "38px 40px", opacity: busca, translate: `0 ${(1 - busca) * 80}px` }}>
        <div style={{ fontFamily: TEXTO, fontWeight: 700, fontSize: 40, color: COR.suave, marginBottom: 22 }}>Google</div>
        <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "20px 28px", borderRadius: 999, background: "#0e1118", border: `2px solid ${COR.borda}`, fontFamily: TEXTO, fontSize: 40, color: COR.texto }}>
          <span>🔍</span>
          <span>
            {texto.slice(0, letras)}
            <span style={{ opacity: frame % 20 < 10 ? 1 : 0 }}>|</span>
          </span>
        </div>
        <div style={{ marginTop: 26, fontFamily: TEXTO, fontSize: 34, color: COR.suave }}>Seu concorrente · Outro concorrente · …</div>
        <div
          style={{
            position: "absolute",
            right: 30,
            top: 30,
            padding: "10px 24px",
            border: `5px solid ${COR.erro}`,
            borderRadius: 14,
            color: COR.erro,
            fontFamily: TITULO,
            fontWeight: 700,
            fontSize: 44,
            rotate: "-8deg",
            opacity: x,
            scale: String(2 - x),
          }}
        >
          ✕ VOCÊ NÃO APARECE
        </div>
      </div>
      <div style={{ ...cartao, position: "absolute", left: 90, right: 90, top: 690, padding: "34px 40px", opacity: zap, translate: `0 ${(1 - zap) * 80}px` }}>
        <div style={{ fontFamily: TEXTO, fontWeight: 700, fontSize: 40, color: COR.whatsapp, marginBottom: 24 }}>WhatsApp</div>
        <div style={{ display: "inline-block", padding: "20px 28px", borderRadius: "26px 26px 26px 6px", background: "#1f2c34", fontFamily: TEXTO, fontSize: 42, color: COR.texto }}>
          Oi! Vocês fazem entrega hoje? 🙂
        </div>
        <div style={{ marginTop: 22, fontFamily: TEXTO, fontSize: 34, color: COR.suave, opacity: visto }}>
          ✓✓ visualizada · <span style={{ color: COR.erro, fontWeight: 700 }}>sem resposta há 3 horas</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const servicos: { nome: string; icone: string; em: number }[] = [
  { nome: "Sites", icone: "🌐", em: 1.2 },
  { nome: "Lojas virtuais", icone: "🛒", em: 1.84 },
  { nome: "Cardápios digitais", icone: "🍔", em: 3.0 },
  { nome: "Sistemas", icone: "📊", em: 4.48 },
  { nome: "Bots com IA", icone: "🤖", em: 5.07 },
];

// 3. SOLUÇÃO (8,45–16,65 s): marca + serviços
export const Solucao: React.FC<{ duracao: number }> = ({ duracao }) => {
  const saida = useSaida(duracao);
  const logo = useMola(0.05, { damping: 11, stiffness: 150 });
  const nome = useMola(0.3);
  const publico = useMola(6.7);
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <div style={{ position: "absolute", top: 210, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <Img
          src={staticFile("img/logo-marca.png")}
          style={{ width: 170, height: 170, scale: String(logo), rotate: `${(1 - logo) * -90}deg`, filter: "drop-shadow(0 0 40px rgba(139,61,255,0.6))" }}
        />
        <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 92, color: COR.texto, opacity: nome, translate: `0 ${(1 - nome) * 30}px` }}>
          Akylla <span style={textoDegrade}>Studio</span>
        </div>
      </div>
      <div style={{ position: "absolute", top: 560, left: 90, right: 90, display: "flex", flexDirection: "column", gap: 22 }}>
        {servicos.map((s) => (
          <Servico key={s.nome} {...s} />
        ))}
      </div>
      <div
        style={{
          ...titulo,
          top: 1095,
          fontFamily: TEXTO,
          fontWeight: 600,
          fontSize: 44,
          color: COR.suave,
          opacity: publico,
        }}
      >
        para <span style={{ color: COR.texto }}>pequenos negócios</span>
      </div>
    </AbsoluteFill>
  );
};

const Servico: React.FC<{ nome: string; icone: string; em: number }> = ({ nome, icone, em }) => {
  const m = useMola(em - 0.1);
  return (
    <div
      style={{
        ...cartao,
        borderRadius: 22,
        display: "flex",
        alignItems: "center",
        gap: 26,
        padding: "22px 34px",
        fontFamily: TITULO,
        fontWeight: 700,
        fontSize: 54,
        color: COR.texto,
        opacity: m,
        translate: `${(1 - m) * -140}px 0`,
        borderColor: m > 0.5 ? "rgba(92,200,255,0.45)" : COR.borda,
      }}
    >
      <span style={{ fontSize: 56 }}>{icone}</span>
      {nome}
      <span style={{ marginLeft: "auto", fontSize: 44, ...textoDegrade }}>✓</span>
    </div>
  );
};

const telas = ["img/akyllashop.jpg", "img/cardapio-digital.jpg", "img/akylla-bot.jpg", "img/caixeta.jpg"];

// 4. PROVA (16,65–21,25 s): projetos reais + números
export const Prova: React.FC<{ duracao: number }> = ({ duracao }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const saida = useSaida(duracao);
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <div style={{ position: "absolute", top: 210, left: 0, right: 0, height: 560 }}>
        {telas.map((src, i) => {
          // Cada tela passa pela frente uma vez (carrossel em leque).
          const pos = t * 0.95 - i;
          const visivel = interpolate(pos, [-1.2, -0.6, 0.9, 1.5], [0, 1, 1, 0], clamp);
          return (
            <div
              key={src}
              style={{
                position: "absolute",
                left: 140,
                width: 800,
                top: 40,
                borderRadius: 24,
                overflow: "hidden",
                border: `2px solid ${COR.borda}`,
                boxShadow: "0 30px 80px rgba(0,0,0,0.6)",
                background: COR.superficie,
                opacity: visivel,
                translate: `${pos * -360}px ${Math.abs(pos) * 40}px`,
                rotate: `${pos * -6}deg`,
                scale: String(1 - Math.min(0.15, Math.abs(pos) * 0.12)),
                zIndex: 10 - Math.round(Math.abs(pos) * 3),
              }}
            >
              <div style={{ height: 40, display: "flex", alignItems: "center", gap: 10, paddingLeft: 18, background: "#0e1118" }}>
                <span style={{ width: 14, height: 14, borderRadius: 7, background: "#ff5f57" }} />
                <span style={{ width: 14, height: 14, borderRadius: 7, background: "#febc2e" }} />
                <span style={{ width: 14, height: 14, borderRadius: 7, background: "#28c840" }} />
              </div>
              <Img src={staticFile(src)} style={{ width: 800, height: 470, objectFit: "cover", objectPosition: "top" }} />
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 860, left: 70, right: 70, display: "flex", justifyContent: "space-between" }}>
        <Numero valor={4} rotulo="produtos no ar" em={0.45} />
        <Numero valor={8} rotulo="soluções prontas" em={0.8} />
        <Numero valor={4} rotulo="projetos para clientes" em={1.6} />
      </div>
      <div style={{ ...titulo, top: 1110, fontFamily: TEXTO, fontWeight: 600, fontSize: 40, color: COR.suave }}>📍 Goiânia/GO</div>
    </AbsoluteFill>
  );
};

const Numero: React.FC<{ valor: number; rotulo: string; em: number }> = ({ valor, rotulo, em }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const m = useMola(em);
  const n = Math.round(interpolate(frame, [em * fps, (em + 0.6) * fps], [0, valor], clamp));
  return (
    <div style={{ ...cartao, width: 300, padding: "28px 10px", textAlign: "center", opacity: m, translate: `0 ${(1 - m) * 60}px` }}>
      <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 110, lineHeight: 1, ...textoDegrade }}>{n}</div>
      <div style={{ marginTop: 10, fontFamily: TEXTO, fontWeight: 600, fontSize: 30, color: COR.suave }}>{rotulo}</div>
    </div>
  );
};

// 5. OFERTA (21,25–27,8 s)
export const Oferta: React.FC<{ duracao: number }> = ({ duracao }) => {
  const saida = useSaida(duracao);
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <div style={{ ...titulo, top: 210, fontSize: 64, color: COR.suave, fontWeight: 500 }}>Preço justo, sem surpresa</div>
      <Preco top={340} rotulo="Página de vendas" icone="📈" valor={900} em={0.16} contaEm={1.5} />
      <Preco top={720} rotulo="Cardápio digital" icone="🍔" valor={297} em={3.34} contaEm={4.85} />
    </AbsoluteFill>
  );
};

const Preco: React.FC<{ top: number; rotulo: string; icone: string; valor: number; em: number; contaEm: number }> = ({ top, rotulo, icone, valor, em, contaEm }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const m = useMola(em);
  // Conta junto com a entrada do cartão e chega ao valor quando a voz fala o preço (contaEm).
  const n = Math.round(interpolate(frame, [(em + 0.1) * fps, contaEm * fps], [0, valor], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const brilho = interpolate(frame, [contaEm * fps, (contaEm + 0.4) * fps], [0, 1], clamp);
  return (
    <div
      style={{
        ...cartao,
        position: "absolute",
        top,
        left: 90,
        right: 90,
        padding: "40px 46px",
        opacity: m,
        scale: String(0.9 + 0.1 * m),
        boxShadow: `0 30px 80px rgba(0,0,0,0.55), 0 0 ${60 * brilho}px rgba(92,200,255,${0.35 * brilho})`,
      }}
    >
      <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 58, color: COR.texto }}>
        {icone} {rotulo}
      </div>
      <div style={{ marginTop: 14, fontFamily: TEXTO, fontWeight: 600, fontSize: 36, color: COR.suave }}>a partir de</div>
      <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 140, lineHeight: 1.05, ...textoDegrade }}>R$ {n}</div>
    </div>
  );
};

// 6. CHAMADA (27,8 s – fim)
export const Chamada: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const foto = useMola(0.05, { damping: 12, stiffness: 140 });
  const texto = useMola(0.3);
  const botao = useMola(2.75, { damping: 10, stiffness: 200 });
  const pulso = 1 + 0.035 * Math.max(0, Math.sin(((frame / fps - 3.2) * Math.PI * 2) / 1.1));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 200, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ padding: 8, borderRadius: "50%", background: GRADIENTE, scale: String(foto), boxShadow: "0 0 70px rgba(139,61,255,0.55)" }}>
          <Img src={staticFile("img/foto.jpg")} style={{ width: 280, height: 280, borderRadius: "50%", display: "block", border: `6px solid ${COR.fundo}` }} />
        </div>
      </div>
      <div style={{ ...titulo, top: 530, fontFamily: TEXTO, fontWeight: 600, fontSize: 38, color: COR.suave, opacity: texto }}>
        Joás Santana · <span style={{ color: COR.texto }}>Akylla Studio</span>
      </div>
      <h2 style={{ ...titulo, top: 610, fontSize: 116, lineHeight: 1.02, opacity: texto, translate: `0 ${(1 - texto) * 40}px` }}>
        Orçamento <span style={textoDegrade}>grátis</span>
      </h2>
      <div style={{ ...titulo, top: 870, fontFamily: TEXTO, fontWeight: 600, fontSize: 40, color: COR.suave, opacity: texto }}>
        sem compromisso · proposta por escrito
      </div>
      <div style={{ position: "absolute", top: 980, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            padding: "28px 54px",
            borderRadius: 999,
            background: COR.whatsapp,
            color: "#06260f",
            fontFamily: TITULO,
            fontWeight: 700,
            fontSize: 54,
            opacity: botao,
            scale: String(botao * pulso),
            boxShadow: "0 20px 60px rgba(37,211,102,0.45)",
          }}
        >
          💬 (62) 99165-7619
        </div>
      </div>
      <div style={{ ...titulo, top: 1135, fontFamily: TEXTO, fontWeight: 600, fontSize: 36, color: COR.destaque, opacity: botao }}>
        akyllastudio.github.io
      </div>
    </AbsoluteFill>
  );
};

type Fala = { text: string; start: number; end: number };

/** Legendas palavra a palavra; a palavra falada acende com o degradê da marca. */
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
    <div style={{ position: "absolute", left: 0, right: 0, top: 1235, textAlign: "center" }}>
      <span
        style={{
          display: "inline-block",
          maxWidth: 920,
          padding: "14px 28px",
          borderRadius: 18,
          background: "rgba(11,13,18,0.82)",
          border: `2px solid ${COR.borda}`,
          fontFamily: TEXTO,
          fontWeight: 700,
          fontSize: 52,
          lineHeight: 1.25,
          color: COR.texto,
          opacity: entrada,
          scale: String(0.94 + 0.06 * entrada),
        }}
      >
        {grupo.map((p, k) => {
          const ativa = t >= p.start && t < Math.max(p.end, p.start + 0.1);
          return (
            <React.Fragment key={k}>
              {k > 0 ? " " : null}
              <span style={{ display: "inline-block", margin: "0 0.08em", ...(ativa ? textoDegrade : {}), scale: ativa ? "1.08" : "1" }}>{p.text}</span>
            </React.Fragment>
          );
        })}
      </span>
    </div>
  );
};
