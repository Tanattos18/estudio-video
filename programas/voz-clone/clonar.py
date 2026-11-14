"""Narração com voz clonada (XTTS-v2, local). Usar SÓ com autorização da pessoa dona da voz.

Uso (ambiente próprio, fora do OneDrive por causa do "Ç" no caminho):
    %LOCALAPPDATA%/estudio-video/voz-clone-venv/Scripts/python voz-clone/clonar.py \
        roteiro.txt saida.wav --ref voz-clone/referencias/giorge_a.wav voz-clone/referencias/giorge_b.wav

- Cada linha do roteiro é gerada separadamente e unida com --pausa segundos de silêncio.
- O modelo XTTS-v2 (~1,8 GB) é baixado na primeira vez. Licença: Coqui Public Model
  License (uso não comercial).
- Autorizações registradas: Pr. Giorge (AD Olinda), autorizado em 04/11/2026.
"""

import argparse
import wave
from pathlib import Path

import numpy as np
import torch
from TTS.api import TTS


def main() -> None:
    a = argparse.ArgumentParser(description="Voz clonada com XTTS-v2")
    a.add_argument("roteiro", type=Path)
    a.add_argument("saida", type=Path)
    a.add_argument("--ref", type=Path, nargs="+", required=True, help="trechos limpos da voz (6–30 s cada)")
    a.add_argument("--pausa", type=float, default=0.35)
    a.add_argument("--velocidade", type=float, default=1.0)
    a.add_argument("--semente", type=int, default=7, help="mesma semente = mesma entonação")
    args = a.parse_args()

    torch.manual_seed(args.semente)
    tts = TTS("tts_models/multilingual/multi-dataset/xtts_v2").to("cpu")
    taxa = tts.synthesizer.output_sample_rate
    silencio = np.zeros(int(taxa * args.pausa), dtype=np.float32)

    partes = [silencio[: len(silencio) // 2]]
    for linha in [l.strip() for l in args.roteiro.read_text(encoding="utf-8").splitlines() if l.strip()]:
        audio = tts.tts(text=linha, speaker_wav=[str(r) for r in args.ref], language="pt", speed=args.velocidade)
        partes += [np.asarray(audio, dtype=np.float32), silencio]
        print(f"  ok: {linha}")

    pcm = np.clip(np.concatenate(partes), -1, 1)
    args.saida.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(args.saida), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(taxa)
        w.writeframes((pcm * 32767).astype("<i2").tobytes())
    print(f"ok: {args.saida} ({len(pcm) / taxa:.1f} s)")


if __name__ == "__main__":
    main()
