import { Composition, Sequence, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Beneficio1, Beneficio2, Beneficio3, Fechamento, Fundo, Gancho, Legendas, Promessa } from "./cenas";

// Vídeo de demonstração da Akylla Studio para cliente de refrigeração: 3 benefícios da manutenção do ar-condicionado (9:16, 35,5 s).
export const MyComposition = () => {
  return (
    <Composition id="ManutencaoAr" component={ManutencaoAr} durationInFrames={1065} fps={30} width={1080} height={1920} />
  );
};

export const ManutencaoAr: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      <Fundo />
      <Sequence name="Gancho" from={0} durationInFrames={3.35 * fps}>
        <Gancho duracao={3.35} />
      </Sequence>
      <Sequence name="3 motivos" from={3.35 * fps} durationInFrames={3.1 * fps}>
        <Promessa duracao={3.1} />
      </Sequence>
      <Sequence name="1 · Economia de energia" from={6.45 * fps} durationInFrames={7.35 * fps}>
        <Beneficio1 duracao={7.35} />
      </Sequence>
      <Sequence name="2 · Ar mais saudável" from={13.8 * fps} durationInFrames={7.6 * fps}>
        <Beneficio2 duracao={7.6} />
      </Sequence>
      <Sequence name="3 · Dura mais" from={21.4 * fps} durationInFrames={7.7 * fps}>
        <Beneficio3 duracao={7.7} />
      </Sequence>
      <Sequence name="Fechamento Akylla Studio" from={29.1 * fps} durationInFrames={6.4 * fps}>
        <Fechamento />
      </Sequence>
      <Sequence name="Legendas" layout="none">
        <Legendas />
      </Sequence>
      {/* Narração: voz neural Antônio (voz/falar_natural.py) */}
      <Audio src={staticFile("narracao.wav")} />
    </>
  );
};
