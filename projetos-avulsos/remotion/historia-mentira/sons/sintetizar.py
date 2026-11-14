"""Efeitos da demo "E se cada mentira te deixasse mais baixo?".
Sons reais CC0 da Openverse (canal/sons/biblioteca, créditos em creditos.json) + sintetizados.
Uso (da raiz do estúdio): PYTHONPATH=canal/base voz/.venv/Scripts/python remotion/historia-mentira/sons/sintetizar.py"""
from pathlib import Path

import numpy as np
from sons import Mix

DUR = 64.5
m = Mix(DUR, 5)


def apito(t, f0, f1, d=0.55, g=0.5):
    """Apito de desenho animado: tom deslizando de f0 a f1 (encolher desce, crescer sobe)."""
    n = int(d * m.sr)
    q = np.arange(n) / m.sr
    fr = np.geomspace(f0, f1, n) * (1 + 0.012 * np.sin(2 * np.pi * 7 * q))
    s = np.sin(2 * np.pi * np.cumsum(fr) / m.sr) * np.hanning(n)
    m.bate(t, s, g)


# Ambientes, cada um só no trecho da sua cena (envoltória de volume).
m.fundo("noite-decbf6f4.mp3", [(0, 0), (0.1, 0.25), (16.4, 0.25), (16.6, 0), (32.3, 0), (32.6, 0.35), (44.3, 0.35), (44.6, 0), (DUR, 0)])
m.fundo("onibus-764213b2.mp3", [(0, 0), (27.5, 0), (27.7, 0.5), (30.0, 0.5), (30.2, 0), (DUR, 0)], ini=5)
m.fundo("escritorio-79e0c185.mp3", [(0, 0), (30.0, 0), (30.2, 0.45), (32.2, 0.45), (32.4, 0), (51.0, 0), (51.3, 0.45), (56.4, 0.45), (56.7, 0), (DUR, 0)])

# Pontuais, no segundo da palavra (public/transcript.json).
m.bate(0.0, m.amostra("despertador-b9196238.mp3", dur=2.6), 0.55)
m.bate(3.28, m.amostra("notificacao-8688d011.mp3"), 0.6)
apito(7.82, 900, 380)
apito(12.43, 900, 380)
apito(21.27, 1000, 300, d=0.8)
m.bate(22.6, m.amostra("pop-7b1f829e.mp3"), 0.6)
m.bate(26.16, m.amostra("pop-7b1f829e.mp3"), 0.4)
apito(42.2, 950, 260, d=1.2)
apito(54.97, 380, 900)
m.bate(56.6, m.amostra("correndo-40db5408.mp3", dur=2.6), 0.5)
m.bate(59.27, m.amostra("notificacao-8688d011.mp3"), 0.6)
m.bate(60.6, m.amostra("aplausos-baf7990c.mp3", fade=0.6), 0.55)

m.salvar(Path(__file__).resolve().parent.parent)
