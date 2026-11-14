import { Composition, Sequence, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { AppCaixa, Chamada, Fundo, Gancho, Preco, Produto, Recursos, Saude } from "./cenas";

// Reels da Akylla Shop: Smartwatch W31 Pro Max (9:16, 32 s). As legendas entram no Concat.
export const MyComposition = () => {
  return <Composition id="ReelsW31" component={ReelsW31} durationInFrames={960} fps={30} width={1080} height={1920} />;
};

const CENAS = [
  { nome: "Gancho", de: 0, ate: 2.4 },
  { nome: "Produto", de: 2.4, ate: 7.4 },
  { nome: "Saúde", de: 7.4, ate: 10.0 },
  { nome: "Recursos", de: 10.0, ate: 13.3 },
  { nome: "App e caixa", de: 13.3, ate: 19.6 },
  { nome: "Preço", de: 19.6, ate: 26.7 },
] as const;

const COMPONENTES = [Gancho, Produto, Saude, Recursos, AppCaixa, Preco];

export const ReelsW31: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const inicioChamada = Math.round(26.7 * fps);
  return (
    <>
      <Fundo />
      {CENAS.map((c, i) => {
        const Cena = COMPONENTES[i];
        return (
          <Sequence key={c.nome} name={c.nome} from={Math.round(c.de * fps)} durationInFrames={Math.round((c.ate - c.de) * fps)}>
            <Cena duracao={c.ate - c.de} />
          </Sequence>
        );
      })}
      <Sequence name="Chamada" from={inicioChamada} durationInFrames={durationInFrames - inicioChamada}>
        <Chamada />
      </Sequence>
      {/* Narração: voz neural Francisca (voz/falar_natural.py) */}
      <Audio src={staticFile("narracao.wav")} />
    </>
  );
};
