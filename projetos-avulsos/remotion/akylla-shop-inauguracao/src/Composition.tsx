import { Composition, Sequence, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Abertura, CenaDuo, CenaInfo, CenaProduto, Chamada, Fundo, Gancho, SeloFixo, Varrida } from "./cenas";

// Promoção de inauguração da Akylla Shop (9:16, 61 s). As legendas entram no Concat.
export const MyComposition = () => {
  return <Composition id="ReelsInauguracao" component={ReelsInauguracao} durationInFrames={1830} fps={30} width={1080} height={1920} />;
};

// Instantes dos cortes, em segundos: nas pausas entre as frases de public/transcript.json.
const T = { abertura: 2.75, relogio: 7.85, w31: 11.4, power: 16.1, audio: 19.6, mic: 25.3, drone: 29.25, dia: 32.8, pag: 38.9, ent: 44.2, conf: 48.85, cta: 54.6, fim: 61 };

export const ReelsInauguracao: React.FC = () => {
  const { fps } = useVideoConfig();
  const cena = (nome: string, de: number, ate: number, filho: React.ReactNode) => (
    <Sequence key={nome} name={nome} from={Math.round(de * fps)} durationInFrames={Math.round((ate - de) * fps)}>
      {filho}
    </Sequence>
  );
  const cortes = [T.abertura, T.relogio, T.w31, T.power, T.audio, T.mic, T.drone, T.dia, T.pag, T.ent, T.conf, T.cta];
  return (
    <>
      <Fundo />
      {cena("Gancho", 0, T.abertura, <Gancho />)}
      {cena("Abertura", T.abertura, T.relogio, <Abertura de={T.abertura} />)}
      {cena(
        "Relógios",
        T.relogio,
        T.w31,
        <CenaProduto de={T.relogio} ate={T.w31} categoria="SMARTWATCH" nome="Relógio inteligente" foto="w34-plus-1.webp" preco="R$ 95,20" tPreco={9.26} aPartir />,
      )}
      {cena(
        "W31",
        T.w31,
        T.power,
        <CenaProduto de={T.w31} ate={T.power} categoria="BAZIK" nome="W31 Pro Max" foto="w31-frente.webp" preco="R$ 237,40" tPreco={13.83} antes="R$ 263,80" sentido={-1} />,
      )}
      {cena(
        "Power bank",
        T.power,
        T.audio,
        <CenaProduto de={T.power} ate={T.audio} categoria="CARREGADOR PORTÁTIL" nome="Power bank" foto="power-bank-pocket.webp" preco="R$ 43,70" tPreco={17.33} aPartir />,
      )}
      {cena(
        "Áudio",
        T.audio,
        T.mic,
        <CenaDuo
          de={T.audio}
          a={{ em: 19.7, nome: "Headset Bluetooth", foto: "fone-kapbom-ka9068.webp", preco: "R$ 61,00", tPreco: 21.04 }}
          b={{ em: 22.27, nome: "Fones sem fio", foto: "fone-bluetooth-fon9856.webp", preco: "R$ 77,20", tPreco: 23.26, aPartir: true }}
        />,
      )}
      {cena(
        "Microfone",
        T.mic,
        T.drone,
        <CenaProduto de={T.mic} ate={T.drone} categoria="SEM FIO" nome="Microfone de lapela" foto="microfone-lapela.webp" preco="R$ 165,20" tPreco={27.3} sentido={-1} />,
      )}
      {cena(
        "Drone",
        T.drone,
        T.dia,
        <CenaProduto de={T.drone} ate={T.dia} categoria="COM CÂMERA" nome="Drone" foto="drone-wrj12619.webp" preco="R$ 167,20" tPreco={30.42} aPartir />,
      )}
      {cena(
        "Dia a dia",
        T.dia,
        T.pag,
        <CenaDuo
          de={T.dia}
          a={{ em: 33.9, nome: "Cabos", foto: "cabo-lightning-1m.webp", preco: "R$ 12,40", tPreco: 34.46, aPartir: true }}
          b={{ em: 36.0, nome: "Carregadores", foto: "carregador-iphone-car3248a-1.webp", preco: "R$ 31,50", tPreco: 36.88, aPartir: true }}
        />,
      )}
      {cena(
        "Pagamento",
        T.pag,
        T.ent,
        <CenaInfo
          de={T.pag}
          chamada={<>Como pagar</>}
          linhas={[
            { em: 39.11, tipo: "pix", forte: "Preços no PIX", fraco: "os que você viu aqui" },
            { em: 40.99, tipo: "cartao", forte: "Cartão em até 12x", fraco: "com acréscimo", tFraco: 43.11 },
          ]}
        />,
      )}
      {cena(
        "Entrega",
        T.ent,
        T.conf,
        <CenaInfo
          de={T.ent}
          chamada={<>Como receber</>}
          linhas={[
            { em: 44.38, tipo: "loja", forte: "Retirada grátis", fraco: "na loja" },
            { em: 45.79, tipo: "pino", forte: "Entrega em Goiânia", fraco: "frete calculado pelo CEP", tFraco: 46.86 },
          ]}
        />,
      )}
      {cena(
        "Confiança",
        T.conf,
        T.cta,
        <CenaInfo
          de={T.conf}
          chamada={<>E tem mais</>}
          linhas={[
            { em: 49.03, tipo: "balao", forte: "Atendimento direto", fraco: "WhatsApp (62) 98151-7002", tFraco: 50.21 },
            { em: 51.14, tipo: "escudo", forte: "Garantia de 90 dias", fraco: "legal, nos produtos duráveis", tFraco: 53.01 },
          ]}
        />,
      )}
      {cena("Chamada", T.cta, T.fim, <Chamada de={T.cta} />)}
      <Sequence name="Selo" from={Math.round(T.relogio * fps)} durationInFrames={Math.round((T.cta - T.relogio) * fps)}>
        <SeloFixo />
      </Sequence>
      {cortes.map((em, i) => (
        <Varrida key={em} em={em} sentido={i % 2 === 0 ? 1 : -1} />
      ))}
      {/* Narração: voz neural Francisca (voz/falar_natural.py) */}
      <Audio src={staticFile("narracao.wav")} />
    </>
  );
};
