import { Composition, Sequence, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Casa, Convite, Fundo, Legendas, Palavra, Personagem, Saudacao } from "./cenas";

// Convite do culto de quarta da AD Olinda — mesma versão do HyperFrames (projetos/culto-quarta-live), feita em Remotion.
export const MyComposition = () => {
  return (
    <Composition
      id="CultoQuarta"
      component={CultoQuarta}
      durationInFrames={384}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};

export const CultoQuarta: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      <Fundo />
      <Sequence name="Saudação" from={0} durationInFrames={2.6 * fps}>
        <Saudacao duracao={2.6} />
      </Sequence>
      <Sequence name="Convite" from={2.6 * fps} durationInFrames={2.85 * fps}>
        <Convite duracao={2.85} hora={0.9} />
      </Sequence>
      <Sequence name="Palavra" from={5.45 * fps} durationInFrames={1.75 * fps}>
        <Palavra duracao={1.75} />
      </Sequence>
      <Sequence name="Casa" from={7.2 * fps} durationInFrames={5.6 * fps}>
        <Casa />
      </Sequence>
      <Sequence name="Personagem" layout="none">
        <Personagem />
      </Sequence>
      <Sequence name="Legendas" layout="none">
        <Legendas />
      </Sequence>
      {/* Voz real do Pr. Giorge (trechos do vídeo dele) */}
      <Audio src={staticFile("voz-pastor.wav")} />
    </>
  );
};
