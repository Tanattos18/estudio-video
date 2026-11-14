import { Composition, Sequence, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Chamada, Display, Ficha3, Fundo, Gancho, Legendas, Preco, Produto } from "./cenas";

// Reels de teste da Akylla Shop: Power Bank Kapbom KA-9923 (9:16, 25,5 s).
export const MyComposition = () => {
  return (
    <Composition id="ReelsPowerBank" component={ReelsPowerBank} durationInFrames={765} fps={30} width={1080} height={1920} />
  );
};

export const ReelsPowerBank: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      <Fundo />
      <Sequence name="Gancho" from={0} durationInFrames={2.75 * fps}>
        <Gancho duracao={2.75} />
      </Sequence>
      <Sequence name="Produto" from={2.75 * fps} durationInFrames={4.55 * fps}>
        <Produto duracao={4.55} />
      </Sequence>
      <Sequence name="Ficha técnica" from={7.3 * fps} durationInFrames={5.1 * fps}>
        <Ficha3 duracao={5.1} />
      </Sequence>
      <Sequence name="Display" from={12.4 * fps} durationInFrames={2.9 * fps}>
        <Display duracao={2.9} />
      </Sequence>
      <Sequence name="Preço" from={15.3 * fps} durationInFrames={5.9 * fps}>
        <Preco duracao={5.9} />
      </Sequence>
      <Sequence name="Chamada" from={21.2 * fps} durationInFrames={4.3 * fps}>
        <Chamada />
      </Sequence>
      <Sequence name="Legendas" layout="none">
        <Legendas />
      </Sequence>
      {/* Narração: voz neural Francisca (voz/falar_natural.py) */}
      <Audio src={staticFile("narracao.wav")} />
    </>
  );
};
