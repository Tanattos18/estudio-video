import { Composition, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Atos, Culto, Familia, Final, Josue, Legendas, Quando, Salmo, Traga } from "./cenas";
import { Filme, OFF, VazamentosDeLuz } from "./efeitos";

// Convite AD Olinda: Culto da Família, domingo 08/11 às 18h30 (9:16, 42 s), estilo cinematográfico.
export const MyComposition = () => {
  return <Composition id="CultoFamilia" component={CultoFamilia} durationInFrames={42 * 30} fps={30} width={1080} height={1920} />;
};

// Início de cada cena (s). Os cortes recebem um vazamento de luz.
const CENAS = [0, 5.0, 9.9, 16.6, 20.8, 25.4, 30.9, 35.2, 42];

export const CultoFamilia: React.FC = () => {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const t = frame / fps;
  // Trilha: sobe na abertura, abaixa sob a narração e cresce no final.
  const volTrilha = interpolate(t, [0, 0.8, 1.4, 38.2, 39.2, 40.5, 42], [0, 0.45, 0.16, 0.16, 0.42, 0.42, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dur = (i: number) => CENAS[i + 1] - CENAS[i];
  const seq = (i: number) => ({ from: Math.round(CENAS[i] * fps), durationInFrames: Math.round(dur(i) * fps) });
  return (
    <>
      <Sequence name="1 · Salmos 127:1" {...seq(0)}>
        <Salmo dur={dur(0)} />
      </Sequence>
      <Sequence name="2 · Família" {...seq(1)}>
        <Familia dur={dur(1)} />
      </Sequence>
      <Sequence name="3 · Culto da Família" {...seq(2)}>
        <Culto dur={dur(2)} />
      </Sequence>
      <Sequence name="4 · Josué 24:15" {...seq(3)}>
        <Josue dur={dur(3)} />
      </Sequence>
      <Sequence name="5 · Traga quem você ama" {...seq(4)}>
        <Traga dur={dur(4)} />
      </Sequence>
      <Sequence name="6 · Quando e onde" {...seq(5)}>
        <Quando dur={dur(5)} />
      </Sequence>
      <Sequence name="7 · Atos 16:31" {...seq(6)}>
        <Atos dur={dur(6)} />
      </Sequence>
      <Sequence name="8 · Fechamento" {...seq(7)}>
        <Final dur={dur(7)} />
      </Sequence>
      <Sequence name="Luz nos cortes" layout="none">
        <VazamentosDeLuz cortes={CENAS.slice(1, -1)} />
      </Sequence>
      <Sequence name="Granulado e vinheta" layout="none">
        <Filme />
      </Sequence>
      <Sequence name="Legendas" layout="none">
        <Legendas ocultar={[[0, 5.0], [18.2, 20.8], [30.9, 35.2]]} />
      </Sequence>
      {/* Narração em dueto (Francisca + Antônio, voz/falar_natural.py) */}
      <Sequence name="Narração" from={Math.round(OFF * fps)} layout="none">
        <Audio src={staticFile("narracao.wav")} />
      </Sequence>
      {/* Trilha: "Peaceful Piano Worship Instrumental Gratitude Hope", Denis-Pavlov-Music (Pixabay Content License) */}
      <Audio src={staticFile("trilha.mp3")} volume={volTrilha} />
    </>
  );
};
