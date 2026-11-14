"""Efeitos do "Ilha dos Desconhecidos", episódio 1.
Sons reais CC0 da Openverse (canal/sons/biblioteca, créditos em creditos.json) + sintetizados (passos na areia, coco, tensão).
Uso (da raiz do estúdio): PYTHONPATH=canal/base voz/.venv/Scripts/python remotion/ilha-ep1/sons/sintetizar.py"""
from pathlib import Path

import numpy as np
from sons import Mix

DUR = 60.8
m = Mix(DUR, 9)


def passo_areia(t, g=0.25):
    n = int(0.16 * m.sr)
    m.bate(t, m.faixa(300, 4000, n) * np.hanning(n) ** 0.6, g)


def batida_coco(t, g=0.6):
    m.bate(t, m.tiro(0.18, 180, 28, ruido=0.35), g)


# Ambientes por trecho (envoltória de volume).
m.fundo("ondas-42a94c71.mp3", [(0, 0.55), (22.9, 0.45), (31.0, 0.45), (31.3, 0.15), (37.0, 0.15), (37.3, 0.45), (43.6, 0.45), (44.0, 0.2), (57.4, 0.2), (DUR, 0.1)])
m.fundo("fogueira-dfdd1294.mp3", [(0, 0), (31.0, 0), (31.4, 0.6), (37.0, 0.6), (37.3, 0), (DUR, 0)])
m.tom(48, [(0, 0), (48.8, 0), (50.5, 0.12), (57.0, 0.16), (58.5, 0), (DUR, 0)])  # zumbido grave de tensão
m.tom(51.5, [(0, 0), (48.8, 0), (50.5, 0.08), (57.0, 0.12), (58.5, 0), (DUR, 0)])

# Pontuais, no segundo da palavra (public/transcript.json).
m.bate(0.6, m.amostra("gaivotas-cdb7c546.mp3"), 0.35)
m.bate(16.0, m.amostra("gaivotas-cdb7c546.mp3", ini=1.5), 0.3)
for g in (25.3, 25.6, 25.9):
    batida_coco(g)
m.bate(28.05, m.amostra("splash-bce7f4bc.mp3"), 0.55)
for k in range(10):
    passo_areia(40.9 + k * 0.18)
m.bate(46.1, m.amostra("radio-chiado-9882c390.mp3", dur=2.6, fade=0.3), 0.35)
m.bate(51.0, m.amostra("radio-chiado-9882c390.mp3", ini=2.0, dur=3.0, fade=0.3), 0.25)

m.salvar(Path(__file__).resolve().parent.parent)
