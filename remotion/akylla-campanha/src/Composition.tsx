import { Composition, Sequence, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Chamada, Dor, Fundo, Gancho, Legendas, Oferta, Prova, Solucao } from "./cenas";

// Campanha Akylla Studio (9:16, ~34 s): gancho → dor → solução → prova → oferta → chamada.
export const MyComposition = () => {
  return (
    <Composition id="AkyllaCampanha" component={AkyllaCampanha} durationInFrames={34 * 30} fps={30} width={1080} height={1920} />
  );
};

export const AkyllaCampanha: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      <Fundo />
      <Sequence name="Gancho" from={0} durationInFrames={2.95 * fps}>
        <Gancho duracao={2.95} />
      </Sequence>
      <Sequence name="Dor" from={2.95 * fps} durationInFrames={5.5 * fps}>
        <Dor duracao={5.5} />
      </Sequence>
      <Sequence name="Solução" from={8.45 * fps} durationInFrames={8.2 * fps}>
        <Solucao duracao={8.2} />
      </Sequence>
      <Sequence name="Prova" from={16.65 * fps} durationInFrames={4.6 * fps}>
        <Prova duracao={4.6} />
      </Sequence>
      <Sequence name="Oferta" from={21.25 * fps} durationInFrames={6.55 * fps}>
        <Oferta duracao={6.55} />
      </Sequence>
      <Sequence name="Chamada" from={27.8 * fps} durationInFrames={6.2 * fps}>
        <Chamada />
      </Sequence>
      <Sequence name="Legendas" layout="none">
        <Legendas />
      </Sequence>
      {/* Narração: voz neural Antônio (voz/falar_natural.py) */}
      <Audio src={staticFile("narracao.wav")} />
    </>
  );
};
