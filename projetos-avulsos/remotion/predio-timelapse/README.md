# Modelo: time-lapse de construção em 3D (prédio)

É o vídeo "do zero ao pronto" feito todo no notebook, sem IA paga: 9:16, 90 s, 9 etapas de 10 s.
A câmera de drone fica no mesmo lugar e a mesma obra cresce. Como é sempre o mesmo modelo 3D,
não há o problema da IA de vídeo, que desenha "nove prédios diferentes".

| Etapa | Tempo | O que acontece |
| --- | --- | --- |
| 1 | 0-10 s | Lote vazio com árvores no meio da cidade; título na tela até 3 s |
| 2 | 10-20 s | Tapume, limpeza, escavadeiras e caminhões; a cava afunda |
| 3 | 20-30 s | Perfuratrizes, estacas, ferragem, concretagem do radier; a grua é montada |
| 4 | 30-40 s | Pilares, lajes e núcleo sobem andar por andar (fôrma e tela verde no topo) |
| 5 | 40-50 s | Continua até o 18º andar e a cobertura; a grua sobe junto |
| 6 | 50-60 s | A pele de vidro é instalada de baixo para cima |
| 7 | 60-70 s | A grua é desmontada, o tapume sai, entram a praça, as árvores e a marquise |
| 8 | 70-80 s | Vistoria; o dia acaba e as luzes começam a acender |
| 9 | 80-90 s | Prédio pronto e aceso; o drone se afasta; aparece a frase final |

## Arquivos

- `src/cena.ts`: todo o 3D, ou seja, cidade, lote, máquinas, estrutura, vidro, grua, operários, trânsito, sol e nuvens.
  - No topo ficam as medidas (`ANDARES`, `H`, `PREDIO`, `CAVA`).
  - A linha do tempo está em `atualizar(t)`, separada por etapa.
  - A câmera é `POS`/`ALVO`/`FOV`, com um ponto a cada 10 s.
- `src/Root.tsx`: o título inicial, a frase final, a vinheta e o áudio.
- `sons/trilha.py` gera a trilha orquestral crescente no ACE-Step (local, uns 15 min na CPU), em `sons/trilha.mp3`. Copie para `public/`.
- `sons/obra.py` gera os sons da obra sintetizados em `public/sons.wav`. Rode com:
  `PYTHONPATH=../../../canais/akylla/base ../../../programas/voz/.venv/Scripts/python sons/obra.py`
- `node_modules` é uma junção para `canais/akylla/node_modules`. Se faltar, recrie com:
  `mklink /J node_modules ..\..\..\canais\akylla\node_modules`

## Comandos (nesta pasta)

```
npx remotion still src/index.ts Predio foto.png --frame=900 --scale=0.3 --gl=angle
npx remotion render src/index.ts Predio ../../../videos-prontos/outros/predio-timelapse.mp4 --codec=h264 --crf=18 --gl=angle --concurrency=4
```

## Para fazer outra obra (ponte, casa, estádio...)

1. Copie esta pasta com outro nome e recrie a junção do `node_modules`.
2. Em `cena.ts`, troque só o que é da obra, mantendo cidade, céu, sol, trânsito, operários, máquinas e grua.
   - O que é da obra: o bloco "estrutura", o bloco "fachada" e o terreno do lote.
   - Para uma ponte: um rio no lugar das quadras do meio, pilares no lugar dos pilares do prédio, vigas no lugar das lajes e asfalto no lugar do vidro.
3. Ajuste os pontos da câmera (`POS`/`ALVO`) para enquadrar a obra nova e confira com uma folha de fotos antes do render.
4. A narração é opcional: `falar_natural.py` e depois `legendar.py`, como nos vídeos do Akylla.
