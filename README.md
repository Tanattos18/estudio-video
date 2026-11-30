# Estúdio de Vídeo (custo zero)

Estúdio local para criar vídeos com animação 3D, narração, músicas e legendas, sem assinatura e sem marca d'água.
Produz hoje **dois canais** (Akylla Studio, que também recebe o Tamanho de Tudo, e Lumi Bloquinhos) automaticamente, um vídeo por vez (o GitHub é a fonte da verdade; vídeo já postado sai das pastas):

| Canal | O que é | Formato |
| --- | --- | --- |
| **Akylla Studio** | "como funciona por dentro": máquinas do dia a dia em 3D (60% carro, 30% casa, 10% teste) | 9:16, 45 a 60 s, YouTube Shorts + TikTok, formato "história com gente" |
| **Tamanho de Tudo** | comparação de escala com números exagerados ("quantos carros pesam um avião?"). Em produção desde 18/11/2026, postado no Akylla | 9:16, 45 a 60 s, no Akylla Studio |
| **Lumi Bloquinhos** | canal infantil evangélico, série "Lumi na Bíblia": a turma Lumi, Eloá e Miguel visita as histórias da Bíblia como turista, com louvor e o "Versículo da Lumi" | 16:9, episódios de 6 a 8 min, YouTube |

Também tem projetos avulsos (igreja, campanhas da Akylla Shop e da Akylla Studio, demos) em `projetos-avulsos\`.

---

## 1. Como fazer os vídeos (o dia a dia)

Na pasta do estúdio, dê dois cliques em:

| Atalho | Para quê |
| --- | --- |
| **`Fazer video Akylla.bat`** | o próximo tema da fila do Akylla |
| **`Fazer video Lumi.bat`** | o próximo episódio da Lumi |
| **`Fazer video Tamanho.bat`** | o próximo vídeo do Tamanho de Tudo (sem limite; com 5 temas ou menos na fila, entram mais 25) |
| **`Agente diario.bat`** | o **agente**: agenda no Windows para produzir sozinho, toda noite, os vídeos do dia (Akylla, Tamanho e Lumi, um por vez) posta no YouTube do Akylla na data do `.txt` (TikTok continua manual) e deixa o relatório aberto de manhã. Plano em `canais\producao\config.json` (`agente`) |
| **`Atualizar estudio.bat`** | deixa a pasta igual ao GitHub (traz as atualizações, conserta as pastas, instala o que falta). Rode antes de produzir em outro notebook |
| **`Verificar estudio.bat`** | confere se tudo está instalado (não gasta o plano). Use depois de instalar ou se algo falhar |
| **`Abrir painel.bat`** | painel com todos os vídeos (http://127.0.0.1:4173) |

Os dois "Fazer video" mostram um menu:

- **1 a 10**: quantos vídeos fazer agora, um depois do outro. Enter faz 1.
- **V**: só mostra qual seria o próximo vídeo e para que data, sem gastar o plano.
- **C**: só confere os programas.

Nada é publicado: **você posta**. Cada vídeo sai com um **`.txt` de postagem** ao lado, com tudo pronto: data e hora
sugeridas, título, descrição, tags, legenda do TikTok, cada configuração do YouTube e do TikTok e um checklist. Depois de postar, apague o MP4, o `.txt` e a capa: o git acompanha.
Quando termina, a pasta dos vídeos abre sozinha.

| Canal | Onde ficam o vídeo, o .txt e a capa |
| --- | --- |
| Akylla | `videos-prontos\akylla\TEMA.mp4` e `TEMA.txt` |
| Lumi | `videos-prontos\lumi\lumi-epNN-nome.mp4`, `.txt` e `capa-epNN.jpg` |
| Tamanho de Tudo | `videos-prontos\tamanho\TEMA.mp4` e `TEMA.txt` (com as fontes de cada número) |

Leva de 30 min a 2 h por vídeo, com o computador ligado. Os logs ficam em `logs\`.

### O que o .bat faz, e como ele evita erros e gasto à toa

1. **Confere os programas antes de tudo** (Git, Node, ffmpeg, Claude Code, Python das vozes e legendas, pacotes do
   canal e, na Lumi, o ACE-Step e os modelos de música). Se faltar algo, ele para e diz o quê, **sem gastar o plano**.
2. Faz `git pull` nos dois repositórios. Se o git deste computador estiver diferente do GitHub, ele avisa e segue
   com o que tem aqui.
3. Escolhe o vídeo:
   - Akylla: termina o tema que ficou pela metade ou pega o próximo da fila, no próximo horário livre (9h, 13h, 18h, 21h).
   - Lumi: a próxima história da fila (`canais\lumi\temas\historias.json`). Episódio já começado continua **com a história que já tem**.
   - O que já foi feito vem do status da fila no git, nunca do MP4.
4. Chama o Claude Code numa sessão nova e curta, com regras para gastar pouco.
5. **Só tenta de novo se o limite do plano acabou** (espera 30 min e continua). Se a sessão parar por qualquer outro
   motivo, ele **para e mostra o motivo** (as últimas linhas do log) em vez de repetir o mesmo erro.
6. Não deixa abrir duas produções do mesmo canal ao mesmo tempo.

Os códigos de saída aparecem em português no fim da janela: terminou, parou sem terminar, falta instalar algo,
ou já tem outra janela produzindo.

### Mudar o que ele faz (tudo no git dos canais, pasta `canais\producao\`)

| Arquivo | Para quê |
| --- | --- |
| `config.json` | modelo do Claude (`sonnet` gasta menos; `opus` capricha mais), horários, esperas |
| `regras-comuns.md` | regras para economizar o limite e o mapa das pastas para o Claude |
| `pedido-*.md` | o pedido que vai para o Claude em cada vídeo |
| `FORMATO-HISTORIA.md` | o formato "história com gente" do Akylla e do Tamanho (padrão desde 24/11/2026) |
| `modelo-postagem-*.txt` | o formato do `.txt` de postagem |
| `canais\akylla\POLITICAS.md`, `canais\lumi\POLITICAS.md`, `canais\tamanho\POLITICAS.md` | as regras de cada canal (nicho, visual, voz, música) |

---

## 2. Instalar num computador novo (ou atualizar um antigo)

Precisa de Windows 10/11 e uns **15 GB livres** (25 GB com os extras). Tudo é grátis.

1. Instale o Git (`winget install Git.Git`) e clone este repositório numa pasta sua:
   `git clone https://github.com/Tanattos18/estudio-video Vide_Macker`
2. No PowerShell, dentro da pasta:
   ```powershell
   Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
   .\instalar.ps1 -Musica
   ```
   Ele instala Node, Python e ffmpeg, clona os canais em `canais\`, faz os `npm install`, cria os ambientes Python,
   baixa as vozes e os modelos de música e instala o Claude Code. Pode rodar de novo: pula o que já tem.
3. Faça o login do Claude Code uma vez: rode `claude`, digite `/login` e escolha
   **"Claude account with subscription"** (não a "Console account", que cobra à parte).
4. Rode `Verificar estudio.bat`. Se disser "tudo certo" nos dois canais, use os `.bat`.

**Computador com a estrutura antiga** (antes de 14/11/2026, com `canal\`, `renders\` e `voz\` na raiz):
rode `git pull` e depois `.\instalar.ps1 -Musica`. O passo 0 do instalador move sozinho as pastas que ficam fora do git
(ambientes Python, pacotes do Node, vídeos prontos) para os lugares novos e manda as pastas antigas vazias para a Lixeira.

Opções do instalador: `.\instalar.ps1` (sem músicas novas da Lumi), `-Musica` (com ACE-Step), `-Tudo` (+ LivePortrait e clonador de voz).

---

## 3. O que tem em cada pasta

```
Vide_Macker\
  Fazer video Akylla.bat / Fazer video Lumi.bat / Verificar estudio.bat / Abrir painel.bat
  instalar.ps1, README.md, CLAUDE.md (instruções para o Claude)
  canais\            repositório próprio (tik-tok_videos)
    akylla\          projeto do Akylla: videos\TEMA, base, modelo, temas\temas.json, marca, POLITICAS, PROCESSO
    tamanho\         Tamanho de Tudo: temas (100), trilhas, POLITICAS, PROCESSO, README (teste e plano do canal próprio)
    lumi\            projeto da Lumi: src\epN, audio\epN, audio\ace (músicas), personagens, POLITICAS, PROCESSO
    producao\        o que os .bat leem (config, regras, pedidos, modelos do .txt)
    scripts\         fila de temas, políticas, sons da Openverse, ajudas de postagem
    sons\            biblioteca de sons CC0 (créditos em creditos.json)
    fazer-video.ps1  o motor dos .bat
  videos-prontos\    MP4 + .txt de postagem + capas
    akylla\  lumi\  tamanho\  outros\ (Akylla Shop, igreja, demos)
  programas\         voz, legendas, voz-clone, painel, hyperframes, acestep-build, bat (motor dos atalhos)
  projetos-avulsos\  remotion\ (campanhas, igreja, demos), hyperframes\, edicao\ (Concat)
  recursos\          assets (músicas, imagens), temas (paletas), prompts
  logs\              logs das produções (fora do git)
  .claude\skills\    skills do Claude: canal-por-dentro, lumi-bloquinhos, sons-openverse, remotion, hyperframes, design
```

As skills ficam só em `.claude\skills\` (não há mais cópias dentro de `canais\`).

---

## 4. Tamanho do projeto

| Parte | Tamanho | No git? |
| --- | --- | --- |
| Código, roteiros, sons, imagens, skills, scripts (este repositório) | ~110 MB | sim |
| Canais Akylla + Lumi (repositório `tik-tok_videos`, em `canais\`) | ~300 MB | sim, repositório próprio |
| Programas do ACE-Step já compilados (`programas\acestep-build`) | 5 MB | sim |
| Pacotes do Node (`node_modules` de cada projeto) | ~9 GB | não: o instalador baixa (`npm install`) |
| Ambientes Python (vozes e legendas) | ~0,7 GB | não: o instalador recria |
| Vozes do Piper | ~180 MB | não: o instalador baixa do Hugging Face |
| Modelos do ACE-Step (músicas) | ~3,4 GB | não: `instalar.ps1 -Musica` baixa |
| Extras: LivePortrait e clonador de voz | ~7 GB | não: `instalar.ps1 -Tudo` baixa |
| Vídeos prontos (MP4 em `videos-prontos\`) | varia | não: os `.txt` e as capas entram no git, o MP4 não |

**Por que nem tudo vai para o git:** o GitHub grátis recusa arquivos acima de 100 MB e não comporta dezenas de GB.
O que fica de fora se baixa de novo das fontes oficiais, de graça. Os **MP4 prontos** não vão para o git: depois de
postados, mande-os para a Lixeira. Os que ainda não postou, copie para um pendrive antes de trocar de computador.

---

## 5. Gastar menos do plano do Claude

- Produza pelos `.bat`: cada vídeo é uma sessão nova e curta. Conversas longas no app gastam muito mais.
- Use **V** no menu para ver o que vai ser feito antes de começar.
- Deixe `"modelo": "sonnet"` em `canais\producao\config.json` (gasta bem menos que o Opus).
- Postar pelo navegador com o Claude gasta muito (cada tela é uma imagem): poste você mesmo pelo `.txt`.

## 6. Regras do estúdio

- **Custo zero:** nada pago e nada que exija conta ou chave de API (voz do Edge, Whisper local, render local).
- **Pessoas reais:** só clonar voz ou fazer boneco com autorização (Pr. Giorge, AD Olinda: autorizado em 04/11/2026).
  A voz clonada (XTTS) é de uso não comercial.
- **Licenças:** Remotion grátis para pessoa física e empresa de até 3 pessoas; ACE-Step e acestep.cpp MIT;
  sons CC0 com crédito em `creditos.json`; nada do Minecraft na Lumi.
- **Apagar:** só para a Lixeira.

## 7. Repositórios

| Repositório | Conteúdo |
| --- | --- |
| `Tanattos18/estudio-video` (privado) | este estúdio inteiro |
| `Tanattos18/tik-tok_videos` (privado) | os canais Akylla e Lumi (pasta `canais\`) |

## 8. Máquinas com o estúdio

| Máquina | Pasta | Situação |
| --- | --- | --- |
| Notebook pessoal (`DESKTOP-JQJQ2K4`) | `C:\Users\Joás Santana\Documents\1-SaaS\Akylla_Studio\Vide_Macker` | Validado em 18/11/2026 com `prompt-nova-sessao.md`: atualizado pelo GitHub (backup em `backup-desktop-jqjq2k4-20261118-1710`), `instalar.ps1` ok (ACE-Step em `C:\estudio-video`), login do terminal pelo plano (claude.ai), os 3 canais "tudo certo", render de teste ok |
