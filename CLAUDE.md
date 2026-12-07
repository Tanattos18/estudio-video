# Estúdio de vídeo (custo zero)

Estúdio para criar vídeos e imagens de apresentação (projeto pessoal, igreja, vendas, institucional).
Tudo roda localmente. O usuário fala português; responda em PT-BR.

## Regra nº 1: custo zero

Nunca use nada pago ou que exija conta/chave de API, mesmo que uma skill sugira:

- `hyperframes cloud`, `publish`, `templates` (Pro), `billing`, `auth login`, `lambda`/`cloudrun`
- voz HeyGen (`heygen-tts`, `heygen-voice`) ou Gemini TTS da skill `/media-use`
- `snapshot --describe` (Gemini), `locate auto` (Gemini)
- skill `watch` (claude-video, MIT) com motor Gemini ou fallback Groq/OpenAI: ela fica em `WATCH_ENGINE=local` e
  `WATCH_WHISPER_BACKEND=none` (`~/.config/watch/.env`); vídeo sem legenda se transcreve com `programas/legendas/legendar.py`
- ElevenLabs, OpenAI/Groq Whisper API

**Exceção autorizada pelo usuário em 30/11/2026:** a YouTube Data API v3 (grátis) para o agente postar no **YouTube do Akylla Studio**
(vídeos do Akylla e do Tamanho de Tudo): `canais/scripts/postar_youtube.py` (passo a passo e a trava de projeto sem auditoria em
`canais/producao/POSTAGEM-YOUTUBE.md`; acesso em `C:\estudio-video\youtube-akylla`, nunca no git). Não vale para outro canal ou uso.

**Exceção ENCERRADA em 30/11/2026 (o usuário parou o canal DKS GAMES):** era assim: a YouTube Data API v3 (grátis), só para a postagem automática
do canal de cortes DKS GAMES (@dksgames_clips), pela skill `postar-shorts` (`client_secret.json` e `token.json` em
`~/clipper-gta6/postagens/`, nunca no git). Também a YouTube Analytics API (só leitura, comando `metricas`),
autorizada em 19/11/2026, para aprender quais cortes funcionam. Não vale para nenhum outro canal ou uso.

Use no lugar: `programas/voz/falar.py` (Piper), `programas/legendas/legendar.py` (faster-whisper), render local.
Telemetria do HyperFrames está desligada (`npx hyperframes telemetry disable`); mantenha assim.

## Regra nº 2: voz e imagem de pessoas reais

Só clone a voz ou faça boneco de alguém com autorização dessa pessoa, confirmada pelo usuário.
Autorizações: Pr. Giorge (AD Olinda), 04/11/2026, voz + boneco. Licença XTTS-v2 (CPML, uso não
comercial) aceita pelo usuário em 04/11/2026: não usar a voz clonada em anúncio pago ou venda.

## Ferramentas

| Etapa | Comando (rodar a partir desta pasta) |
| --- | --- |
| Narração | `programas/voz/.venv/Scripts/python programas/voz/falar.py ROTEIRO.txt SAIDA.wav --voz faber --velocidade 0.92 --pausa 0.55` |
| Tempos por palavra | `programas/legendas/.venv/Scripts/python programas/legendas/legendar.py NARRACAO.wav assets/transcript.json --roteiro ROTEIRO.txt` |
| Cena de legendas | `python -I programas/legendas/gerar_html.py assets/transcript.json compositions/legendas.html --roteiro ROTEIRO.txt --offset <data-start do audio> --duracao <duração do vídeo>` |
| **Voz natural (padrão)** | `programas/voz/.venv/Scripts/python programas/voz/falar_natural.py NARRACAO.txt assets/narracao.wav --voz antonio\|francisca\|thalita --velocidade +8%` (gera também `assets/transcript.json`; sem pontos finais nas linhas) |
| **Personagem em imagem → marionete** | `programas/voz/.venv/Scripts/python programas/voz/recortar.py ficha.png pasta nome=x0,y0,x1,y1 ...` e depois `python -I programas/voz/marionete.py poses.json assets/narracao.wav compositions/boneco.html --offset <audio> --duracao <video>` |
| Voz clonada (só com autorização) | `COQUI_TOS_AGREED=1 C:/estudio-video/voz-clone-venv/Scripts/python.exe programas/voz-clone/clonar.py NARRACAO.txt SAIDA.wav --ref programas/voz-clone/referencias/giorge_*.wav` |
| Boca do boneco | `python -I programas/voz/boca.py NARRACAO.wav compositions/boneco.html --offset <data-start do audio>` |
| Novo vídeo | `cd projetos-avulsos/hyperframes && npx --prefix ../../programas/hyperframes hyperframes init NOME --example blank --resolution portrait --skip-skills --skip-transcribe --non-interactive` |
| Verificar | `cd projetos-avulsos/hyperframes/NOME && npx --prefix ../../../programas/hyperframes hyperframes check --json` |
| Fotos de conferência | `... hyperframes snapshot --at 1,3,5 --no-end --output <pasta temporária>` |
| Renderizar | `... hyperframes render --fps 30 --quality delivery -o ../../../videos-prontos/outros/NOME.mp4` |
| Efeitos sonoros reais (CC0) | skill `sons-openverse`: `cd canais && python scripts/sons_openverse.py buscar "whoosh"` / `baixar ID --nome x`; na mixagem `Mix.amostra()` e `Mix.fundo()` (créditos em `canais/sons/biblioteca/creditos.json`) |
| Assistir vídeo de referência | skill `watch`: `python .claude/skills/watch/scripts/watch.py URL-ou-arquivo --out-dir <pasta temporária>` (quadros + legendas, tudo local) |

- Vozes PT-BR instaladas: `faber`, `cadu`, `jeff` (masculinas). Amostras em `programas/voz/amostras/`.
- CLI do HyperFrames fixada em 0.9.12 dentro de `programas/hyperframes/` (use `npx --prefix .../estudio`).
- Skills do projeto em `.claude/skills/`: hyperframes, hyperframes-cli, hyperframes-registry, media-use, slideshow, canvas-design, theme-factory, algorithmic-art.
- Sem GPU NVIDIA: Whisper e Piper rodam na CPU (ok para vídeos curtos; use `--modelo small`).

## Personagem com movimento natural (LivePortrait) — o método preferido

Rosto/boca/cabeça naturais copiados de um vídeo real de alguém falando (o "vídeo-guia").
O usuário autorizou rodar o LivePortrait (código do GitHub KwaiVGI) em 04/11/2026.

1. Origem: personagem até a cintura, ampliado 2x, sobre verde `#00B140` (PNG). Ex.: `lp-trabalho/origem.png`.
2. Guia: trechos do vídeo da pessoa (com áudio) juntos com `ffmpeg trim/concat`, 25 fps.
3. Animar (CPU ≈ 10 s por quadro → 11 s de vídeo ≈ 45 min; rodar em segundo plano):
   `cd C:/estudio-video/liveportrait && PYTHONUTF8=1 ../lp-venv/Scripts/python.exe inference.py
   -s origem.png -d guia.mp4 -o saida --flag_force_cpu --no-flag_use_half_precision --flag_crop_driving_video`
   (sem PYTHONUTF8=1 ele quebra no fim tentando imprimir um emoji.)
4. Tirar o verde e segurar o último quadro: `ffmpeg -i saida.mp4 -vf "tpad=stop_mode=clone:stop_duration=N,
   chromakey=0x00B140:0.13:0.06,despill=type=green,format=yuva420p" -c:v libvpx-vp9 -b:v 0 -crf 24 -an personagem.webm`
5. Usar como `<video muted>` (ver `projetos-avulsos/hyperframes/culto-quarta-live/compositions/personagem.html`) e a voz real
   do guia como `<audio>` (`afftdn` + `loudnorm`). Legendas: `legendar.py` na voz + `gerar_html.py --roteiro`.
- Só anima rosto e cabeça; mãos e corpo ficam como na imagem (há respiração leve via GSAP).
- Licença: código MIT; detector de rosto InsightFace só para uso não comercial.

## Remotion (alternativa ao HyperFrames)

Projetos em `projetos-avulsos/remotion/` (skills oficiais `remotion-*` em `.claude/skills/`). Render: `npx remotion render <Id> saida.mp4 --codec=h264 --crf=18`;
conferência: `npx remotion still <Id> q.png --frame=N`. Grátis para pessoa física, igreja e empresa de até 3 pessoas.
- `projetos-avulsos/remotion/akylla-campanha`: campanha da Akylla Studio (empresa do próprio usuário, Joás), 9:16, 34 s.
  Marca: fundo `#0b0d12`, degradê `#8b3dff → #3b6bff → #12d6ff`, Space Grotesk + Inter, WhatsApp (62) 99165-7619.
- Emojis complexos (🗣️) saem apagados no Chrome do Remotion: use SVG próprio. Em legendas com palavra em
  destaque, dê `margin` às palavras (o `scale` cobre o espaço). Números que contam devem chegar ao valor junto da fala.

- `projetos-avulsos/remotion/ad-olinda-familia`: Culto da Família (AD Olinda), estilo cinematográfico; `src/efeitos.tsx` tem
  efeitos reaproveitáveis (foto com Ken Burns, raios, partículas, vazamento de luz nos cortes, granulado,
  palavras surgindo do desfoque, letras caindo 3D, reflexo no texto, marca-texto, polaroid, placar).
- `projetos-avulsos/remotion/motor-por-dentro`: motor em 3D (Three.js via `@remotion/three`), 2min42; todo o movimento deriva de `theta(t)` em `src/cinematica.ts`.
  Render com `--gl=angle` (uns 8 min na CPU). Sons sintetizados em `sons/sintetizar.py`, sincronizados pelo mesmo ângulo.
- `projetos-avulsos/remotion/historia-mentira`: demo de história com bonecos 2D planos (formato "E se você...?", narração em 2ª pessoa,
  referência: tutorial @ia.sobral, sem IA paga). `src/arte.tsx` tem o `Boneco` reaproveitável (Teo, Bia, Rui: altura,
  braços, caminhada, expressões) e cenários; sons em `sons/sintetizar.py` (CC0 + apito sintetizado), trilha em `sons/trilha.py` (ACE-Step).
- `projetos-avulsos/remotion/ilha-ep1`: demo do canal de dorama "Ilha dos Desconhecidos" (sobrevivência, bonecos 2D, 16:9). Personagens
  originais no `Boneco` (`voce`, `hana`, `davi`, `bento`); cenários da ilha em `src/ilha.tsx` (praia por hora do dia, coqueiro,
  fogueira, rocha, pegadas, rádio). Fala da Hana com `[francisca]` na narração.
  **Boneco 2.0** (a versão mais nova, copie daqui): `Boneco` com `t`/`fase` (respiração, troca de peso, cabeça inclinando
  quando parado) e `abre` (boca aberta); `src/anima.ts` com `fala()` (boca sincronizada pelo `src/palavras.ts`, gerado do
  transcript), `pose()`/`valor()` (transição com mola), `estado()` (máquina de estados: parado, falando, surpreso, triste, feliz,
  assustado, comemorando, pensando), `arco()` e `cascata()`. Sem filtros SVG pesados: renderiza na CPU.
- `projetos-avulsos/remotion/predio-timelapse`: **modelo de time-lapse de obra em 3D** (15/11/2026), prédio do zero ao pronto,
  9:16, 90 s em 9 etapas de 10 s, sem narração (trilha ACE-Step + sons sintetizados). Alternativa local à IA de vídeo
  (Veo/YouTube Create): mesma obra e mesma câmera em todas as etapas. Para ponte, casa etc., copie e troque só a obra (ver README).
- Fotos grátis: Unsplash (`?license=free`, baixar `images.unsplash.com/photo-ID?w=1080&h=1920&fit=crop`);
  trilha: Pixabay Music (licença Pixabay). Registre autor/licença no código.
- Dueto de vozes: linhas do roteiro começando com `[francisca]` / `[antonio]` no `falar_natural.py`.
- Granulado de filme deixa o MP4 pesado (~45 MB/42 s): gere também versão WhatsApp com `-crf 27 -maxrate 2.2M`.

## Canal infantil Lumi Bloquinhos

**Desde 16/11/2026 é um canal evangélico: série "Lumi na Bíblia"** (piloto EP 14 "O Mar se Abriu!", aprovado). A turma visita
as histórias da Bíblia como turista (roupa temática) e só observa; fiel ao texto, Deus nunca com rosto; Bíblia + lanterna para entrar;
quadro "Versículo da Lumi"; louvor original no ACE-Step; **sem legenda das falas**; capa com a turma inteira. Regras em
`canais/lumi/POLITICAS.md`, técnica em `PROCESSO.md` seção 10, fila em `canais/lumi/temas/historias.json` (24 histórias).
O `audio/gerar.py` corta a música no máximo 3,5 s depois da última palavra cantada.

`canais/lumi`: Lumi (ep. 1), o sapinho Bubu (ep. 2) e a tartaruga Tuca (ep. 3) em mundo de blocos, 16:9, original (nada do Minecraft: nome, personagens ou texturas). Composições `Lumi`, `LumiBubu`, `LumiTuca`, `CapaEp1`, `CapaEp2`, `CapaEp3`, `Banner`, `Logo`, `LogoNome`. Não publicar sem pedido do usuário. O time cresce um personagem por episódio.
- Canto: ACE-Step 1.5 (acestep.cpp), autorizado pelo usuário em 07/11/2026 e compilado em `C:\estudio-video\acestep`. Músicas: `python -I audio/ace/musicas.py` (5 min cada na CPU, mesma descrição e semente para a voz não mudar); depois `programas/legendas/.venv/Scripts/python audio/ace/alinhar.py` e `programas/voz/.venv/Scripts/python audio/gerar.py [ep2]`. Nome difícil ajuda com acento na letra ("Búbu"). Não afinar voz falada: ele reprovou por distorção.
- `bash folha.sh NOME seg1 seg2 ...` (com `COMP=` e `REBUILD=1`) faz folha de contato. Render: uns 18 min por episódio.

## Concat (editor de vídeo local)

v0.2.8 instalada com autorização do usuário em 05/11/2026 (setup sem assinatura; SHA-256 conferido com o GitHub).
O registro como servidor MCP (`concat.exe --mcp`) depende de o usuário rodar `claude mcp add`; sem isso, fale com ele
por um cliente JSON-RPC via stdio. No estilo das legendas, defina o tamanho: o padrão cobre boa parte do quadro 9:16. Use para vídeo gravado: cortar, legendar, tirar fundo, limpar áudio.
Animação do zero continua no Remotion. Projetos e exportações em `projetos-avulsos/edicao/`; MP4 final vai para `videos-prontos/outros/`.
Edições ficam na memória até `project_save`, e cada processo novo começa do que foi salvo. Só escreve dentro de `C:\Users\jsantana`.
Clonagem de voz só com autorização da pessoa. Licença AGPL-3.0: não distribuir versão modificada sem o código-fonte.

## Vídeo com um comando

`.\canais\fazer-video.ps1 lumi|akylla` (guia em `canais/COMO-USAR.md`): atualiza o git, lê as políticas e a fila, decide o
vídeo e chama o Claude Code de terminal (`claude -p`, instalado via npm em 09/11/2026) numa sessão nova. Deixa o vídeo
em `revisao` no painel, sem publicar. `-SoDecidir` mostra a escolha sem gastar limite. Logs em `logs\`.
`Fazer video Akylla.bat` / `Fazer video Lumi.bat` (13/11/2026): pergunta quantos vídeos, faz um por vez, retoma o que ficou pela metade,
modelo `sonnet` (config em `canais/producao/config.json`); o usuário posta sozinho pelo `.txt` completo ao lado do MP4.
Desde 14/11/2026 os atalhos chamam `programas/bat/produzir.bat` (menu: 1-10, V = ver próximo, C = conferir) e há
`Verificar estudio.bat`. O motor confere os programas antes de gastar o plano (`-SoVerificar`), trava produção dupla
por canal (`logs/producao-CANAL.trava`), só repete quando o limite do plano acaba e mantém o tema de episódio já começado.
**Desde 16/11/2026 o git é a fonte da verdade** (o usuário apaga os MP4 já postados): o que já foi feito vem do status da fila
(`pronto`/`agendado`/`publicado` em `temas.json`; Lumi: `feito` em `lumi/temas/historias.json`, via `scripts/historias.mjs`), nunca do MP4.
No fim de cada vídeo o .bat marca o status e faz commit + push (só arquivos do canal, painel e `videos-prontos/CANAL`).
Com 5 temas pendentes ou menos, ele pede ao Claude mais 25 (Lumi: histórias bíblicas) e envia ao git.
**Agente diário (30/11/2026):** `Agente diario.bat` → `programas/bat/agente.ps1` (roda o plano do dia: Akylla, Tamanho e Lumi em sequência pelo
`fazer-video.ps1`, um canal por vez, relatório em `logs/agente-DATA.txt` aberto no Bloco de Notas) e `agendar-agente.ps1` (tarefa
"Estudio - Agente diario" no Agendador do Windows, com acordar da suspensão; `-Status`, `-Remover`). Plano em `canais/producao/config.json`,
campo `agente` (hora, canais, quantidade, dias). Roda no notebook pessoal. Depois de produzir, envia ao YouTube do Akylla os prontos com data futura (privado + publicação na hora do `.txt`,
`postar_youtube` no config) e confere os enviados; TikTok e comentário fixado continuam com o usuário.
`Atualizar estudio.bat` (`programas/bat/atualizar-pasta.ps1`, `-Simular` só mostra): deixa a pasta igual ao GitHub nos dois repositórios
(o que só existe na máquina vai antes para um ramo `backup-MAQUINA-DATA` no GitHub e para a Lixeira), refaz as junções, roda o
`instalar.ps1` (com `-Musica` se faltar o ACE-Step) e confere o login e os 3 canais. Não roda com produção em andamento (trava).
**Regra do usuário: vídeo já postado sai das pastas** (MP4, `.txt`, capa) e do git: arquivo apagado em `videos-prontos` é de
propósito; o atualizador envia o apagamento ao GitHub em vez de restaurar. Toda atualização os `.bat` pegam do git.

## Formato "história com gente" (Akylla e Tamanho, padrão desde 24/11/2026)

`canais/producao/FORMATO-HISTORIA.md` (aprovado pelo usuário no piloto `canais/akylla/videos/catalisador-historia`, o modelo):
conflito com pessoa no 1º segundo, história verdadeira (2 fontes), o "por dentro" como reviravolta, comparação brasileira, final em loop;
cena nova a cada 1-3 s, gente do kit `canais/akylla/base/kit/boneco3d.ts` (boneco próprio, multidão, quadros), legenda grande no
centro (1-2 palavras), chicote nos cortes, trilha própria do ACE-Step e efeitos em cada ação. Os pedidos dos `.bat` já mandam seguir.
**Receita de retenção (26/11/2026, seção 0 do formato):** o canal travava em 1,2-1,8 mil views (59% continuavam; meta 80%) com
~4 mudanças/10 s e ~12 buracos de som. Agora: 45-60 s, um corte a cada 1,5-2,5 s mostrando algo novo, rosto em close, trilha com
`volumeTrilha` (`base/ritmo.ts`), comentário de uma palavra no fim e loop. **Zoom brusco e flash nos cortes foram reprovados**
(26/11/2026, "não dá pra entender nada"): o ritmo vem de cortes com informação nova. `python -I canais/scripts/medir_video.py VIDEO --conferir --max-dur 65` tem que dar
`ok`: o `.bat` só marca `pronto` assim. Vídeo impulsionado (pago, ex.: o airbag) não entra nas comparações.

## Tamanho de Tudo (em produção desde 18/11/2026)

`canais/tamanho`: comparação de escala com números exagerados, 9:16, 45-60 s. Começou como teste (14/11/2026) e virou
produção sem limite de vídeos em 18/11/2026; posta no Akylla. Com 5 temas pendentes ou menos, o `.bat` pede mais 25.
`Fazer video Tamanho.bat`; fila de 100 temas (`node scripts/fila.mjs --tamanho ...`), políticas (`politicas.mjs --tamanho`).
Números com duas fontes antes do roteiro; tema sem graça vira `descartado`. Música de fundo sutil obrigatória (`trilhas/`),
legendas animadas profissionais palavra a palavra e arte refinada (pedidos do usuário). `node_modules` é junção para o do
Akylla (um React só); as peças 3D vêm de `../akylla/base`. Divide os horários de postagem com o Akylla.

## Suporte de TI (desde 04/12/2026)

`canais/suporte`: dicas rápidas de TI para **pequenas empresas** (impressora, Wi-Fi, PC lento, golpes, senhas, backup), 9:16, **55-65 s**,
o mesmo vídeo para **Instagram Reels, Facebook Reels e YouTube Shorts** (o usuário posta), 1 por dia às 12h (fora dos horários do Akylla).
Formato "dica que resolve": problema com gente no 1º segundo, o "por dentro" em 3D, solução em 3 passos numerados (cada passo em 2 fontes)
e fecho neutro. **Desde 07/12/2026 (pedido do usuário): sem marca e sem número** (nem no vídeo nem no `.txt`), ritmo calmo (corte a cada
2,5-3,5 s, chicote só na troca de bloco) e voz `+5%`; o medidor usa o perfil do canal (`--min-dur 55 --ritmo-min 2.6 --ritmo-max 4.2 --parado-max 4.5`). `Fazer video Suporte.bat`; fila `node scripts/fila.mjs --suporte ...`, políticas
`politicas.mjs --suporte`, pedido `producao/pedido-suporte.md`, `.txt` com legenda de cada rede (`producao/modelo-postagem-suporte.txt`).
Usa o modelo catalisador, a base e o `node_modules` do Akylla.

## Mapa das pastas (reorganizado em 14/11/2026)

`canais/` (repo tik-tok_videos: `akylla/`, `lumi/`, `tamanho/`, `producao/`, `scripts/`, `sons/`), `videos-prontos/` (`akylla/`, `lumi/`, `tamanho/`,
`outros/`: MP4 + .txt + capas), `programas/` (voz, legendas, voz-clone, painel, hyperframes, acestep-build, bat),
`projetos-avulsos/` (remotion, hyperframes, edicao), `recursos/` (assets, temas, prompts), `logs/`.
Comandos antigos com `canal/`, `renders/`, `voz/`, `remotion/` na raiz: troque pelos caminhos acima.

## Painel de vídeos

`Abrir painel.bat` (ou `node programas/painel/servidor.mjs`) abre http://127.0.0.1:4173. O foco do estúdio são vídeos para
as empresas do usuário e para os clientes de TI dele. **Ao criar um vídeo, registre-o em `programas/painel/dados.json`**
e atualize `etapa` (ideia, roteiro, producao, revisao, aprovado, publicado) enquanto avança: o painel atualiza
sozinho a cada 5 s. Caminhos de `arquivos` são relativos a `videos-prontos/`; `roteiro` é relativo à raiz do estúdio.
Vídeo pronto entra em `revisao`; só o usuário move para `aprovado`/`publicado`.
Desde 13/11/2026 **o usuário posta sozinho** pelo `.txt` de postagem (a antiga publicação direta do Akylla acabou); só os Shorts de
cortes (DKS GAMES) são postados pelo `Postar shorts.bat`. Akylla: pasta `canais/akylla/` (repositório `canais/`, fora do Git do estúdio)
e skill `canal-por-dentro`; fila em `canais/akylla/temas/temas.json`; horários sugeridos 9h, 13h, 18h e 21h, YouTube e TikTok
(sem Facebook desde 16/11/2026). Nada de voz ou imagem de terceiros nesse repositório.

## Preferências do usuário

- Voz: prefere a neural natural do Edge (`falar_natural.py`, mesma do Akylla Shop). Piper e a voz clonada
  (XTTS) soaram robóticas para ele. O serviço do Edge é grátis mas não oficial: se cair, avise e use o Piper.
- Personagem precisa ter movimento de verdade (boca, cabeça, respiração), não só trocar de pose.
  `marionete.py` recorta corpo/cabeça/queixo da própria imagem; medidas de cada pose ficam no `poses.json`
  (corte do queixo só na largura da boca, descendo em diagonal pela barba, para esconder a emenda).

## Armadilhas conhecidas

- **O app do Claude no Windows virtualiza o AppData** (app empacotado): o que as sessões gravam em `%LOCALAPPDATA%` vai,
  sem aviso, para `AppData\Local\Packages\Claude_...\LocalCache\Local` e os `.bat` (fora do app) não enxergam. Por isso as
  ferramentas (ACE-Step, LivePortrait, venvs extras, espeak) ficam em **`C:\estudio-video`** desde 14/11/2026. Nunca
  instale ferramenta do estúdio em `%LOCALAPPDATA%` ou `%APPDATA%`.

- O caminho tem "Ç" (OneDrive). O espeak-ng do Piper não abre caminhos com acentos; `falar.py`
  copia os dados dele para `C:\estudio-video\`. Não chame `python -m piper` direto.
- Clonador de voz: venv Python 3.12 em `C:\estudio-video\voz-clone-venv` (torch fixo em 2.8:
  o 2.9 exige torchcodec, que precisa do FFmpeg "shared" no Windows; `six` instalado à parte).
- Boneco do Pr. Giorge: `projetos-avulsos/hyperframes/culto-quarta-pastor/compositions/boneco.html` (SVG com ids para animar).
- Whisper com `--roteiro` como dica pode entrar em loop repetindo frases: transcreva sem dica e
  passe o roteiro só ao `gerar_html.py` (ele alinha por semelhança).
- `av` precisa ser `<17` para o faster-whisper 1.2.1 (ver `programas/legendas/requirements.txt`).
- GSAP não resolve `var(--x)` em tweens de cor: use cores fixas (o gerador de legendas já faz isso).
- Vertical 9:16: texto só entre y=168 e y=1330; legendas em ~1250; nada abaixo de 28 px.
- O primeiro quadro é a miniatura: título já visível em t=0.

## Cortes de lives de games (PT-BR) → Shorts do @dksgames6851

**ENCERRADO pelo usuário em 30/11/2026** ("não vou mais postar"): o foco é só **Akylla Studio (com o Tamanho de Tudo) e Lumi**.
Os atalhos `Fazer cortes.bat` e `Postar shorts.bat` foram para a Lixeira; `fazer_cortes.py` e `postar.py` param na entrada.
O texto abaixo fica só como arquivo.

- **`Fazer cortes.bat`** (sem menu: cada clique = uma live, cortada no máximo; para só ver ou conferir:`n  `fazer_cortes.py --so-decidir` / `--so-verificar`): faz `git pull` nos dois repositórios e
  segue o que está no git: `canais/cortes/POLITICAS.md` (regras), `config.json` (nota mínima 62, busca, bloqueados) e
  `lives.json` (fila e estado de cada live). Busca as maiores lives do dia **em PT-BR** (GTA 6 primeiro, canais com
  100 mil+ inscritos), escuta, confere o idioma pela fala, o Claude escolhe **todos** os momentos com nota ≥ 62
  (`canais/producao/pedido-cortes.md`), monta em `videos-prontos/cortes/LIVE/` e põe na fila de postagem. Retoma a
  live que ficou pela metade. Motor: `canais/cortes/fazer_cortes.py` (Python do clipper). Não usa o painel.
- Preparação do canal (nome, handle, descrição, conta separada, padrões de envio): checklist em `canais/cortes/CANAL.md`.
- **Trilha legendada** (20/11/2026): o .bat alterna live PT-BR e live em inglês; na inglesa o Claude traduz as falas (campo `legendas` dos momentos, `canais/producao/pedido-cortes-legendado.md`) e a legenda sai em PT-BR por frase. Postagem: até 5 de 10 por dia legendados, áudio marcado como inglês. **Só live** (vídeo editado/postado fica fora).
- **Espaço:** depois de subir para o YouTube, o `.mp4` e o trecho baixado são apagados (o `.txt` fica); a marca `no_youtube.txt` impede o clipper de remontar.
- **Nunca repete live** (pedido do usuário, 19/11/2026): a live vai para `lives.json` e para o git assim que é
  escolhida (também quando descartada); a busca pula id já usado e a mesma live re-subida (mesmo canal + título).
- Decisão do usuário (19/11/2026): corta qualquer canal grande sem checar permissão; canal que reclamar vai para
  `bloqueados`. Crédito da live obrigatório.
- Skill `clipper-gta6` (código usado pelo .bat direto daqui): cópia do estúdio com correções (pasta com acento, visual,
  60 fps, título visível no 1º quadro). Instale o ambiente com `.claude\skills\clipper-gta6\instalar.ps1`, **nunca** com
  o instalador original do autor. Áudio, transcrição e trabalho ficam fora do git, em `~/clipper-gta6/trabalho`.
  Ao mudar o visual, suba `VISUAL` em `cortar.py`: os cortes antigos são refeitos sozinhos.
- Skill `postar-shorts`: fila, validação e postagem. **Automática** (exceção da Regra nº 1): `Postar shorts.bat` e o fim do `Fazer cortes.bat` sobem os Shorts dos próximos 7 dias já agendados (privado + data); setup único em `canais/cortes/CANAL.md` seção 9. Manual (`proximo`/`postei`) continua.
  Junta os cortes PT-BR de todas as lives (2 por dia, 12h e 19h, sem duas da mesma live seguidas). Estado em
  `~/clipper-gta6/postagens/` (`config.json`, `fila.json`, `log.txt`).

## Referência de estilo

`projetos-avulsos/hyperframes/demo/` é o modelo "planta baixa" (fundo azul com grade, Oswald + Inter, amarelo #f6c445,
cabeçalho PASSO N, ilustrações em CSS). Copie a pasta para começar um vídeo novo no mesmo estilo.
