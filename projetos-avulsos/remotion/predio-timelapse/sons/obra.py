"""Sons da obra do prédio, sintetizados (nada externo), sutis por baixo da trilha.
Uso (na pasta do projeto): PYTHONPATH=../../../canais/akylla/base python sons/obra.py"""
from pathlib import Path

import numpy as np
from sons import Mix

D = 90
m = Mix(D, 7)
# Cidade ao fundo o tempo todo (trânsito distante); mais calma na obra, volta forte no fim
m.ruido(60, 700, [(0, .16), (10, .1), (80, .12), (D, .16)])
m.ruido(900, 3000, [(0, .02), (D, .02)])
# Etapa 2: motores de escavadeira e caminhões (ronco grave que oscila)
ronco = 48 + 6 * np.sin(m.tt * 2.4)
m.tom(ronco, [(0, 0), (11, 0), (12, .1), (21, .1), (22, 0), (D, 0)])
m.ruido(40, 220, [(0, 0), (11, 0), (12, .12), (21, .12), (22, 0), (D, 0)])
for s in np.arange(12.4, 21, .55):
    m.bate(float(s + m.rng.random() * .1), m.tiro(.25, 110, 10, .7, 70), .25)  # terra caindo na caçamba
# Etapa 3: perfuratriz e bate-estaca
m.tom(np.full(m.n, 85.0), [(0, 0), (20.5, 0), (21, .07), (25.8, .07), (26.2, 0), (D, 0)])
for s in np.arange(20.8, 26, .42):
    m.bate(float(s), m.tiro(.18, 75, 14, .5, 45), .5)
# Concretagem (betoneira girando)
m.ruido(120, 600, [(0, 0), (26, 0), (26.5, .08), (28.5, .08), (29, 0), (D, 0)])
# Etapas 4 e 5: marteladas, ferro batendo e a grua trabalhando
for s in np.arange(30, 50, .23):
    if m.rng.random() < .55:
        f = 1800 + m.rng.random() * 1600
        m.bate(float(s + m.rng.random() * .1), m.tiro(.06, f, 60, .3), .1 + .06 * m.rng.random())
for s in np.arange(30.5, 50, 1.9):
    m.bate(float(s), m.tiro(.5, 260, 5, .2, 180), .12)
m.tom(np.interp(m.tt, [29, 50], [140, 150]), [(0, 0), (29, 0), (30, .03), (59, .03), (60, 0), (D, 0)])
# Etapa 6: painéis de vidro encaixando (cliques)
for s in np.arange(50.2, 59.8, .36):
    m.bate(float(s), m.tiro(.04, 2600, 90, .2), .14)
# Etapa 7: grua desmontando e plantio
for s in [60.3, 61.1, 62, 63, 64]:
    m.bate(s, m.tiro(.6, 140, 4, .4, 90), .22)
# Viradas de etapa: sopro leve
for s in [10, 20, 30, 40, 50, 60, 70, 80]:
    m.sopro(s - .35, .07)
# Fim: luzes acendendo (brilho suave)
m.tom(np.interp(m.tt, [74, 86], [880, 990]), [(0, 0), (74, 0), (78, .015), (86, .02), (D, 0)])
m.salvar(Path(__file__).parent.parent)
