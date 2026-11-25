# Prompt: levar as melhorias 3D da demo Tacoma para a base (cole no chat do notebook pessoal)

---

Responda em português do Brasil. Leia o CLAUDE.md, `canais/producao/FORMATO-HISTORIA.md` e `canais/producao/regras-comuns.md`.
Regras: custo zero, só CC0/MIT com crédito em arquivo, **um processo pesado por vez** (8 GB), nada instalado em
%APPDATA%/%LOCALAPPDATA% (use C:\estudio-video), nunca `git add -A`, antes de enviar `git pull --rebase --autostash`.
Não rode o `Atualizar estudio.bat` até o fim desta tarefa (ele tiraria as pastas da demo, que não estão no git).

Objetivo: transformar o que deu certo na demo `canais/akylla/videos/demo-tacoma-v2` em peças comuns da base, para o
Akylla e o Tamanho de Tudo usarem, sem mudar o canal Lumi agora.

1. **Peças em `canais/akylla/base/`** (copie da demo, deixe genérico e comentado em PT-BR):
   - `ceu.ts`: `carregarHdri()` (RGBELoader + PMREM, vira `scene.environment` e opcionalmente o fundo) e `criarCeu()` (Sky.js
     com turbidity, rayleigh, mie e elevação do sol; acompanha a câmera; já com os valores que não estouram de branco).
   - `agua.ts`: `criarAgua()` (Water.js, `waternormals.jpg`, `atualizarAgua(t, ventania)`); avisar no comentário que dobra o
     tempo de render e que deve ficar visível só na cena que tem água.
   - `terreno.ts`: `criarTerreno(funcaoAltura, cores)` com cor por vértice, e `criarFloresta(n, area, evitar)` com InstancedMesh.
   - Um gancho de carregamento para o Remotion (`useTexturas()` com delayRender/continueRender), para montar o
     `<ThreeCanvas>` só depois das texturas (senão sai quadro vazio).
   - Arquivos: o HDRI Kloofendal Overcast 2K e o `waternormals.jpg` em `canais/akylla/base/texturas/`, com
     `canais/akylla/base/texturas/CREDITOS.md` (autor, licença, link). Confira se o Tamanho consegue servir esses
     arquivos (staticFile/public de cada projeto ou import); escolha um jeito que funcione nos dois e documente.
2. **Teste curto** (sem render completo): no `catalisador-historia`, troque o `RoomEnvironment` pelo HDRI e uma cena de
   rua pelo `criarCeu()`. Tire 4 stills, de 2 em 2, antes e depois, e me mostre lado a lado. Meça o tempo de 1 still de
   cada versão. Se ficar pior ou muito mais lento, desfaça e me diga.
3. **Documentar** no `FORMATO-HISTORIA.md` (seção Visual): quando usar cada peça (HDRI sempre; céu físico em cena de exterior;
   água só com mar/rio e só naquela cena; terreno e floresta fora da cidade) e as armadilhas da demo (delayRender antes do
   ThreeCanvas; Water e Sky depois do `aplicarVisual3d`; Sky dentro do `camera.far`; exposição ~0,5, rayleigh ~2,4,
   turbidity ~2,5, mie 0,003, névoa ~0,0007; Water ~2x mais lento). Atualize `canais/README.md` (tabela da base) e,
   em uma linha, o pedido do Tamanho (`canais/producao/pedido-tamanho.md`): céu, terreno e floresta nas comparações ao ar livre.
4. **Modelos prontos (Kenney/Quaternius):** não baixe nada sozinho. Se eu já tiver baixado o nature-kit e o car-kit da
   Kenney, me peça a pasta, copie só os `.glb` usados para `canais/akylla/base/modelos/` com crédito e crie `carregarModelo()`
   (GLTFLoader). Se eu ainda não baixei, só me lembre no fim.
5. **Lumi:** não mude nada. Só tire 1 still de uma cena externa do EP 14 com o `Sky.js` no lugar da cor chapada, sem HDRI
   forte e sem água, e me mostre para eu decidir.
6. **Demo:** depois que as peças estiverem na base e funcionando, mande `demo-tacoma` e `demo-tacoma-v2` para a Lixeira
   (os MP4 em `videos-prontos/outros/` ficam até eu ver).
7. **Git:** envie só os arquivos que você criou ou mudou (base, texturas, catalisador se aprovado, FORMATO-HISTORIA, README,
   pedido-tamanho) no repositório `canais/`. Me responda em até 10 linhas: o que entrou na base, o antes/depois, o tempo
   de still, o que ficou pendente.
