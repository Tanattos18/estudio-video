import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import legendas from "../public/legendas.json";
import {
  COR,
  Cena,
  FotoViva,
  LetrasCaindo,
  MANUSCRITO,
  MarcaTexto,
  OFF,
  PalavrasFaladas,
  Particulas,
  Placa,
  Polaroid,
  Raios,
  SERIFA,
  TEXTO,
  TITULO,
  TextoReflexo,
  clamp,
  useMola,
  useT,
} from "./efeitos";

type Fala = { text: string; start: number; end: number };
const GRUPOS = legendas as Fala[][];

const centro: React.CSSProperties = { position: "absolute", left: 60, right: 60, textAlign: "center", margin: 0 };
const escurece = (a: number, b: number) => `linear-gradient(180deg, rgba(0,26,64,${a}) 0%, rgba(0,26,64,${b}) 100%)`;
const sombraTexto = "0 6px 30px rgba(0,0,0,0.55)";

// 1. SALMOS 127:1 (0–5 s): luz se abre e o versículo surge palavra por palavra.
export const Salmo: React.FC<{ dur: number }> = ({ dur }) => {
  const t = useT();
  const luz = interpolate(t, [0, 1.2], [0, 1], clamp);
  const ref = useMola(4.1);
  return (
    <Cena dur={dur} entrada={false}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 35%, #2a2210 0%, ${COR.azulEscuro} 70%)` }} />
      <FotoViva src="fotos/biblia-luz.jpg" dur={dur} de={1.25} ate={1.1} filtro="brightness(0.55) saturate(1.1)" style={{ opacity: 0.55 + 0.3 * luz }} />
      <Raios forca={luz} y="28%" />
      <Particulas n={30} forca={luz} />
      {/* Já há texto no quadro 0 para a miniatura: o selo "Culto da Família". */}
      <div style={{ ...centro, top: 230, fontFamily: TITULO, fontWeight: 700, fontSize: 96, lineHeight: 1, letterSpacing: "0.06em", color: COR.amarelo, textShadow: sombraTexto }}>
        CULTO DA FAMÍLIA
        <div style={{ fontFamily: TEXTO, fontWeight: 800, fontSize: 40, letterSpacing: "0.3em", color: COR.branco, marginTop: 14 }}>DOMINGO · 18H30</div>
      </div>
      <PalavrasFaladas
        palavras={[...GRUPOS[0], ...GRUPOS[1]]}
        inicioCena={0}
        destaque={["senhor", "casa"]}
        style={{ ...centro, top: 560, fontFamily: SERIFA, fontStyle: "italic", fontWeight: 700, fontSize: 92, lineHeight: 1.18, color: COR.branco, textShadow: sombraTexto }}
      />
      <div style={{ ...centro, top: 1130, fontFamily: TEXTO, fontWeight: 800, fontSize: 40, letterSpacing: "0.2em", color: COR.dourado, opacity: ref, translate: `0 ${(1 - ref) * 20}px` }}>
        SALMOS 127:1
      </div>
    </Cena>
  );
};

// 2. FAMÍLIA (5–9,9 s): "FAMÍLIA" cai letra a letra e as fotos cortam no ritmo de "pais, filhos, avós e netos".
export const Familia: React.FC<{ dur: number }> = ({ dur }) => {
  const t = useT();
  const fotos = [
    { src: "fotos/praia-maos.jpg", de: 0 },
    { src: "fotos/pai-filho.jpg", de: 2.64, rot: "Pais" },
    { src: "fotos/mae-filha.jpg", de: 3.06, rot: "Filhos" },
    { src: "fotos/avo-bebe.jpg", de: 3.56, rot: "Avós" },
    { src: "fotos/avo-neta.jpg", de: 4.0, rot: "Netos" },
  ];
  const atual = [...fotos].reverse().find((f) => t >= f.de) ?? fotos[0];
  const corte = interpolate(t - atual.de, [0, 0.18], [1.18, 1], clamp);
  const presente = useMola(0.9);
  return (
    <Cena dur={dur}>
      <AbsoluteFill style={{ scale: String(corte) }}>
        <FotoViva key={atual.src} src={atual.src} dur={dur} filtro="brightness(0.82) saturate(1.1)" />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: escurece(0.15, 0.65) }} />
      <Particulas n={20} forca={0.7} />
      {t < 2.6 ? (
        <>
          <LetrasCaindo
            texto="FAMÍLIA"
            em={0.15}
            style={{ ...centro, top: 640, fontFamily: TITULO, fontWeight: 700, fontSize: 210, letterSpacing: "0.02em", color: COR.branco, textShadow: sombraTexto }}
          />
          <div style={{ ...centro, top: 900, fontFamily: SERIFA, fontStyle: "italic", fontWeight: 700, fontSize: 70, color: COR.amarelo, opacity: presente, textShadow: sombraTexto }}>
            é presente de Deus
          </div>
        </>
      ) : (
        <div
          key={atual.rot}
          style={{
            ...centro,
            top: 1080,
            fontFamily: TITULO,
            fontWeight: 700,
            fontSize: 170,
            color: COR.branco,
            textShadow: sombraTexto,
            scale: String(interpolate(t - atual.de, [0, 0.2], [1.4, 1], clamp)),
            opacity: interpolate(t - atual.de, [0, 0.12], [0, 1], clamp),
          }}
        >
          {atual.rot}
        </div>
      )}
    </Cena>
  );
};

// 3. CULTO DA FAMÍLIA (9,9–16,6 s): Pr. Giorge apontando, título com reflexo, placa com o nome.
export const Culto: React.FC<{ dur: number }> = ({ dur }) => {
  const t = useT();
  const pose = useMola(0.2, { damping: 12, stiffness: 120 });
  const neste = useMola(0.25);
  const titulo = useMola(1.15, { damping: 10, stiffness: 180 });
  const igreja = useMola(2.45);
  const placa = useMola(4.55);
  const halo = 0.7 + 0.3 * Math.sin(t * 3);
  return (
    <Cena dur={dur}>
      <FotoViva src="fotos/igreja.jpg" dur={dur} de={1.15} ate={1.05} filtro="blur(6px) brightness(0.7)" />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,74,173,0.82) 0%, rgba(0,26,64,0.92) 100%)` }} />
      <Raios forca={0.6} y="72%" cor="rgba(248,215,0,0.35)" />
      <Particulas n={30} />
      <div style={{ ...centro, top: 210, fontFamily: TEXTO, fontWeight: 800, fontSize: 46, letterSpacing: "0.3em", color: COR.amarelo, opacity: neste }}>NESTE DOMINGO</div>
      <h1 style={{ ...centro, top: 280, fontFamily: TITULO, fontWeight: 700, fontSize: 170, lineHeight: 0.95, scale: String(0.5 + 0.5 * titulo), opacity: Math.min(1, titulo * 1.5) }}>
        <TextoReflexo em={1.6}>CULTO DA</TextoReflexo>
        <br />
        <TextoReflexo em={1.8} cor={COR.amarelo}>
          FAMÍLIA
        </TextoReflexo>
      </h1>
      <div style={{ ...centro, top: 640, fontFamily: TEXTO, fontWeight: 600, fontSize: 40, color: COR.branco, opacity: igreja }}>na Assembleia de Deus Olinda</div>
      <div
        style={{
          position: "absolute",
          left: 340,
          top: 1060,
          width: 400,
          height: 160,
          borderRadius: "50%",
          background: `radial-gradient(ellipse, rgba(248,215,0,${0.55 * halo}) 0%, transparent 70%)`,
          filter: "blur(10px)",
        }}
      />
      <div style={{ position: "absolute", left: 0, right: 0, top: 720, display: "flex", justifyContent: "center", opacity: pose, translate: `0 ${(1 - pose) * 200}px` }}>
        <Img src={staticFile("poses/aponta.png")} style={{ height: 560, filter: `drop-shadow(0 0 ${30 * halo}px rgba(255,214,120,0.55))` }} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 120,
          right: 120,
          top: 1200,
          padding: "18px 30px",
          borderRadius: 18,
          background: COR.amarelo,
          color: COR.azulEscuro,
          textAlign: "center",
          fontFamily: TITULO,
          fontWeight: 700,
          fontSize: 56,
          letterSpacing: "0.04em",
          opacity: placa,
          translate: `${(1 - placa) * -600}px 0`,
          boxShadow: "0 20px 50px rgba(0,0,0,0.4)",
        }}
      >
        PALAVRA: PR. GIORGE
      </div>
    </Cena>
  );
};

// 4. JOSUÉ 24:15 (16,6–20,8 s): pose orando num círculo de luz, versículo com marca-texto.
export const Josue: React.FC<{ dur: number }> = ({ dur }) => {
  const t = useT();
  const circulo = useMola(0.1, { damping: 12, stiffness: 120 });
  const intro = useMola(0.25);
  const verso = useMola(1.6);
  const ref = useMola(3.4);
  const pulso = 1 + 0.03 * Math.sin(t * 2.5);
  return (
    <Cena dur={dur}>
      <FotoViva src="fotos/oracao-maos.jpg" dur={dur} de={1.2} ate={1.08} filtro="brightness(0.5) saturate(0.9)" />
      <AbsoluteFill style={{ background: escurece(0.35, 0.8) }} />
      <Raios forca={0.8} y="24%" />
      <Particulas n={35} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 200, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            width: 360,
            height: 360,
            borderRadius: "50%",
            overflow: "hidden",
            border: `8px solid ${COR.amarelo}`,
            background: `radial-gradient(circle at 50% 40%, #fff3c4 0%, ${COR.dourado} 60%, #c98a1c 100%)`,
            boxShadow: `0 0 ${80 * pulso}px rgba(255,214,120,0.7)`,
            scale: String(circulo * pulso),
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
          }}
        >
          <Img src={staticFile("poses/orando.png")} style={{ height: 330 }} />
        </div>
      </div>
      <div style={{ ...centro, top: 620, fontFamily: TEXTO, fontWeight: 800, fontSize: 44, letterSpacing: "0.25em", color: COR.dourado, opacity: intro }}>COMO DISSE JOSUÉ</div>
      <div
        style={{
          ...centro,
          top: 720,
          fontFamily: SERIFA,
          fontStyle: "italic",
          fontWeight: 700,
          fontSize: 104,
          lineHeight: 1.15,
          color: COR.branco,
          textShadow: sombraTexto,
          opacity: verso,
          translate: `0 ${(1 - verso) * 40}px`,
        }}
      >
        “Eu e a minha casa <MarcaTexto de={2.6} ate={3.4}>serviremos ao Senhor</MarcaTexto>”
      </div>
      <div style={{ ...centro, top: 1180, fontFamily: TEXTO, fontWeight: 800, fontSize: 40, letterSpacing: "0.2em", color: COR.dourado, opacity: ref }}>JOSUÉ 24:15</div>
    </Cena>
  );
};

// 5. TRAGA QUEM VOCÊ AMA (20,8–25,4 s): polaroids caindo.
export const Traga: React.FC<{ dur: number }> = ({ dur }) => {
  const titulo = useMola(0.2);
  return (
    <Cena dur={dur}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 30%, #1b3f80 0%, ${COR.azulEscuro} 75%)` }} />
      <Particulas n={25} />
      <div style={{ ...centro, top: 190, fontFamily: SERIFA, fontStyle: "italic", fontWeight: 700, fontSize: 64, color: COR.amarelo, opacity: titulo }}>Então...</div>
      <h2 style={{ ...centro, top: 270, fontFamily: TITULO, fontWeight: 700, fontSize: 120, lineHeight: 1, color: COR.branco, opacity: titulo, scale: String(0.7 + 0.3 * titulo), textShadow: sombraTexto }}>
        TRAGA QUEM
        <br />
        VOCÊ AMA
      </h2>
      <Polaroid src="fotos/pai-filha-sol.jpg" legenda="seus filhos" em={2.1} x={40} y={560} giro={-8} />
      <Polaroid src="fotos/familia-sol.jpg" legenda="seus pais" em={2.85} x={570} y={600} giro={7} />
      <Polaroid src="fotos/avo-mulher-bebe.jpg" legenda="seus avós" em={3.6} x={300} y={760} giro={-2} />
    </Cena>
  );
};

// 6. QUANDO E ONDE (25,4–30,9 s): placar de aeroporto + alfinete no mapa.
export const Quando: React.FC<{ dur: number }> = ({ dur }) => {
  const t = useT();
  const dia = useMola(0.25);
  const local = useMola(2.95);
  const pino = useMola(2.95, { damping: 8, stiffness: 180 });
  const logo = useMola(4.4);
  return (
    <Cena dur={dur}>
      <FotoViva src="fotos/familia-sol.jpg" dur={dur} filtro="blur(10px) brightness(0.55)" />
      <AbsoluteFill style={{ background: escurece(0.5, 0.85) }} />
      <Particulas n={20} forca={0.6} />
      <div style={{ ...centro, top: 220, fontFamily: TITULO, fontWeight: 700, fontSize: 150, color: COR.branco, opacity: dia, scale: String(0.6 + 0.4 * dia), textShadow: sombraTexto }}>
        DOMINGO
      </div>
      <div style={{ ...centro, top: 400, fontFamily: TEXTO, fontWeight: 800, fontSize: 48, letterSpacing: "0.3em", color: COR.amarelo, opacity: dia }}>08 DE NOVEMBRO</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 520, display: "flex", justifyContent: "center" }}>
        {"18h30".split("").map((c, i) => (
          <Placa key={i} c={c} em={1.15 + i * 0.09} />
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 850, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <svg width={120} height={150} viewBox="0 0 24 30" style={{ translate: `0 ${(1 - pino) * -400}px`, opacity: Math.min(1, pino * 2), filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.5))" }}>
          <path d="M12 0a10 10 0 0 0-10 10c0 7.5 10 20 10 20s10-12.5 10-20A10 10 0 0 0 12 0zm0 14a4 4 0 1 1 0-8 4 4 0 0 1 0 8z" fill={COR.amarelo} />
        </svg>
        <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 70, color: COR.branco, opacity: local, textAlign: "center", lineHeight: 1.1 }}>
          R. MA-14 · RES. OLINDA
          <br />
          <span style={{ fontFamily: TEXTO, fontWeight: 600, fontSize: 44, color: COR.dourado }}>Goiânia - GO</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1190, display: "flex", justifyContent: "center", opacity: logo, scale: String(0.5 + 0.5 * logo), rotate: `${(1 - logo) * -40}deg` }}>
        <Img src={staticFile("logo-ad-olinda.png")} style={{ width: 120, height: 120, borderRadius: "50%", border: `4px solid ${COR.branco}`, boxShadow: `0 0 ${30 + 10 * Math.sin(t * 4)}px rgba(248,215,0,0.6)` }} />
      </div>
    </Cena>
  );
};

// 7. ATOS 16:31 (30,9–35,2 s): pôr do sol com raios e o versículo surgindo.
export const Atos: React.FC<{ dur: number }> = ({ dur }) => {
  const ref = useMola(3.2);
  return (
    <Cena dur={dur}>
      <FotoViva src="fotos/praia-maos.jpg" dur={dur} de={1.05} ate={1.2} dy={-60} filtro="brightness(0.75) saturate(1.2)" />
      <AbsoluteFill style={{ background: escurece(0.25, 0.75) }} />
      <Raios forca={0.9} y="42%" />
      <Particulas n={35} />
      <PalavrasFaladas
        palavras={[...GRUPOS[15], ...GRUPOS[16]]}
        inicioCena={30.9}
        destaque={["jesus", "casa"]}
        style={{ ...centro, top: 560, fontFamily: SERIFA, fontStyle: "italic", fontWeight: 700, fontSize: 100, lineHeight: 1.18, color: COR.branco, textShadow: sombraTexto }}
      />
      <div style={{ ...centro, top: 1130, fontFamily: TEXTO, fontWeight: 800, fontSize: 40, letterSpacing: "0.2em", color: COR.dourado, opacity: ref }}>ATOS 16:31</div>
    </Cena>
  );
};

// 8. FECHAMENTO (35,2–42 s): Pr. Giorge de joinha, slogan e estouro de luz.
export const Final: React.FC<{ dur: number }> = ({ dur }) => {
  const t = useT();
  const pose = useMola(0.1, { damping: 11, stiffness: 140 });
  const slogan = useMola(0.25);
  const espera = useMola(2.15, { damping: 9, stiffness: 200 });
  const info = useMola(3.0);
  const branco = interpolate(t, [dur - 1.0, dur - 0.2], [0, 1], clamp);
  return (
    <Cena dur={dur + 1} entrada>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 70%, #1f5fd6 0%, ${COR.azul} 40%, ${COR.azulEscuro} 100%)` }} />
      <Raios forca={0.8} y="75%" cor="rgba(248,215,0,0.4)" />
      <Particulas n={45} />
      <h2 style={{ ...centro, top: 200, fontFamily: TITULO, fontWeight: 700, fontSize: 112, lineHeight: 1.0, color: COR.branco, opacity: slogan, translate: `0 ${(1 - slogan) * 40}px`, textShadow: sombraTexto }}>
        UMA CASA PARA
        <br />
        <TextoReflexo em={0.8} cor={COR.amarelo}>
          CHAMAR DE SUA
        </TextoReflexo>
      </h2>
      <div style={{ ...centro, top: 470, fontFamily: MANUSCRITO, fontWeight: 700, fontSize: 96, color: COR.amarelo, opacity: espera, scale: String(0.5 + 0.5 * espera), rotate: "-4deg" }}>
        Te esperamos!
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", opacity: pose, translate: `0 ${(1 - pose) * 260}px` }}>
        <Img src={staticFile("poses/joinha.png")} style={{ height: 480, filter: "drop-shadow(0 0 30px rgba(255,214,120,0.5))" }} />
      </div>
      <div style={{ ...centro, top: 1150, fontFamily: TEXTO, fontWeight: 800, fontSize: 44, color: COR.branco, opacity: info }}>
        DOMINGO · 18H30 · <span style={{ color: COR.amarelo }}>@ad.olinda.oficial</span>
      </div>
      <AbsoluteFill style={{ background: COR.creme, opacity: branco }} />
    </Cena>
  );
};

/** Legendas discretas e baixas; somem quando o versículo já está escrito na tela. */
export const Legendas: React.FC<{ ocultar: [number, number][] }> = ({ ocultar }) => {
  const t = useT();
  if (ocultar.some(([a, b]) => t >= a && t < b)) return null;
  const tt = t - OFF;
  const i = GRUPOS.findIndex((g, k) => {
    const ini = g[0].start - 0.08;
    const prox = k + 1 < GRUPOS.length ? GRUPOS[k + 1][0].start - 0.08 : Infinity;
    const fim = Math.min(Math.max(g[g.length - 1].end + 0.35, ini + 0.6), prox);
    return tt >= ini && tt < fim;
  });
  if (i < 0) return null;
  const g = GRUPOS[i];
  const entrada = interpolate(tt, [g[0].start - 0.08, g[0].start + 0.06], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1420, textAlign: "center" }}>
      <span
        style={{
          display: "inline-block",
          maxWidth: 900,
          padding: "10px 24px",
          borderRadius: 14,
          background: "rgba(0,18,45,0.72)",
          fontFamily: TEXTO,
          fontWeight: 800,
          fontSize: 42,
          lineHeight: 1.25,
          color: COR.branco,
          opacity: entrada,
        }}
      >
        {g.map((p, k) => {
          const ativa = tt >= p.start && tt < Math.max(p.end, p.start + 0.1);
          return (
            <React.Fragment key={k}>
              {k > 0 ? " " : null}
              <span style={{ display: "inline-block", margin: "0 0.06em", color: ativa ? COR.amarelo : COR.branco }}>{p.text}</span>
            </React.Fragment>
          );
        })}
      </span>
    </div>
  );
};
