import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Composition, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Sky } from "three/examples/jsm/objects/Sky.js";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { DURACAO, construir, drone, liso } from "./cena";

const OSWALD = loadOswald("normal", { weights: ["600"], subsets: ["latin"] }).fontFamily;
const INTER = loadInter("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily;

const Cena3D: React.FC<{ t: number }> = ({ t }) => {
  const { gl, scene, camera } = useThree();
  const w = useMemo(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    // Reflexo do céu no vidro e no metal
    const pm = new THREE.PMREMGenerator(gl);
    const sc = new THREE.Scene();
    const s2 = new Sky();
    s2.scale.setScalar(1000);
    s2.material.uniforms.sunPosition.value.set(-0.4, 0.7, 0.55);
    s2.material.uniforms.turbidity.value = 3.2;
    s2.material.uniforms.rayleigh.value = 2.2;
    sc.add(s2);
    scene.environment = pm.fromScene(sc).texture;
    return construir();
  }, [gl, scene]);
  const c = drone(t);
  const pc = camera as THREE.PerspectiveCamera;
  pc.position.copy(c.pos);
  pc.lookAt(c.alvo);
  pc.fov = c.fov;
  pc.near = 0.5;
  pc.far = 6000;
  pc.updateProjectionMatrix();
  const noite = w.atualizar(t, pc);
  gl.toneMappingExposure = 0.52 + 0.12 * noite;
  scene.environmentIntensity = 0.55 - 0.3 * noite;
  scene.fog = new THREE.Fog(new THREE.Color().setRGB(0.66 - 0.36 * noite, 0.76 - 0.42 * noite, 0.9 - 0.4 * noite), 450, 1500);
  return <primitive object={w.raiz} />;
};

// Título curto (o primeiro quadro é a miniatura) e frase final, sem mais textos na tela
const Titulo: React.FC<{ t: number }> = ({ t }) => {
  const op = 1 - liso(t, 2.6, 3.4);
  if (op <= 0) return null;
  return (
    <div style={{ position: "absolute", top: 230, left: 0, right: 0, textAlign: "center", opacity: op, transform: `translateY(${-30 * liso(t, 2.6, 3.4)}px)` }}>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 40, letterSpacing: 10, color: "#ffd36b", textShadow: "0 3px 18px rgba(0,0,0,.55)" }}>DO ZERO AO PRONTO</div>
      <div style={{ fontFamily: OSWALD, fontWeight: 600, fontSize: 124, lineHeight: 1.02, color: "#fff", marginTop: 12, textShadow: "0 6px 30px rgba(0,0,0,.55)" }}>COMO UM PRÉDIO<br />É CONSTRUÍDO</div>
    </div>
  );
};
const LINHAS = [
  { de: 81.5, texto: "Grandes construções começam com uma ideia." },
  { de: 84.6, texto: "A engenharia transforma essa ideia em realidade." },
];
const Frase: React.FC<{ t: number }> = ({ t }) => {
  if (t < LINHAS[0].de) return null;
  return (
    <div style={{ position: "absolute", top: 190, left: 80, right: 80, textAlign: "center" }}>
      {LINHAS.map((l, i) => {
        const palavras = l.texto.split(" ");
        return (
          <div key={i} style={{ fontFamily: i ? INTER : OSWALD, fontWeight: i ? 500 : 600, fontSize: i ? 54 : 84, lineHeight: 1.15, color: i ? "#ffe2a8" : "#fff", marginTop: i ? 34 : 0, textShadow: "0 4px 26px rgba(0,0,0,.6)" }}>
            {palavras.map((p, k) => {
              const u = liso(t, l.de + k * 0.16, l.de + k * 0.16 + 0.55);
              return <span key={k} style={{ display: "inline-block", margin: "0 0.14em", opacity: u, filter: `blur(${(1 - u) * 14}px)`, transform: `translateY(${(1 - u) * 22}px)` }}>{p}</span>;
            })}
          </div>
        );
      })}
    </div>
  );
};

const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ background: "#9cc6f5" }}>
      <ThreeCanvas width={width} height={height} style={{ position: "absolute" }} shadows gl={{ antialias: true }}>
        <Cena3D t={t} />
      </ThreeCanvas>
      {/* Vinheta leve, cara de câmera */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.32) 100%)" }} />
      {/* Sombra no alto só durante a frase final, para ler bem */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.5) 0%, rgba(0,0,0,0) 34%)", opacity: liso(t, 81, 82.5) }} />
      <Titulo t={t} />
      <Frase t={t} />
      <AbsoluteFill style={{ background: "#000", opacity: liso(t, DURACAO - 0.7, DURACAO) }} />
      {/* Trilha: ACE-Step local (sons/trilha.py); obra: sintetizada (sons/sons.py) */}
      <Audio src={staticFile("trilha.mp3")} volume={(f) => 0.6 * liso(f / fps, 0, 1.2) * (1 - liso(f / fps, DURACAO - 2.5, DURACAO))} />
      <Audio src={staticFile("sons.wav")} volume={0.32} />
    </AbsoluteFill>
  );
};
export const RemotionRoot: React.FC = () => <Composition id="Predio" component={Video} durationInFrames={DURACAO * 30} fps={30} width={1080} height={1920} />;
