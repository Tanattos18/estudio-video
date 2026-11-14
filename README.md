# Estúdio de Vídeo (custo zero)

Estúdio local para criar vídeos com animação 3D, narração, músicas e legendas, sem assinatura e sem marca d'água.
Produz hoje dois canais automaticamente, um vídeo por vez:

| Canal | O que é | Formato |
| --- | --- | --- |
| **Akylla Studio** | "como funciona por dentro": máquinas do dia a dia em 3D (60% carro, 30% casa, 10% teste) | 9:16, 60 a 90 s, YouTube Shorts + TikTok + Reels do Facebook |
| **Lumi Bloquinhos** | canal infantil (3 a 6 anos): a turma Lumi, Eloá e Miguel num mundo de blocos, com música e "Lumi ensina" (inglês) | 16:9, episódios de 6 a 8 min, YouTube |

Também tem projetos avulsos (igreja, campanhas da Akylla Shop e da Akylla Studio, demos) em `remotion/` e `projetos-avulsos/hyperframes/`.

---

## 1. Como fazer os vídeos (o dia a dia)

Na pasta do estúdio, dê dois cliques em:

- **`Fazer video Akylla.bat`**: o próximo tema da fila do Akylla
- **`Fazer video Lumi.bat`**: o próximo episódio da Lumi (pelo rodízio da semana)

Ele pergunta **quantos vídeos** e faz **um por vez**. Nada é publicado: **você posta**.
Cada vídeo sai com um **`.txt` de postagem** ao lado, com tudo pronto: data e hora sugeridas, título, descrição,
tags, legenda do TikTok, texto do Facebook, cada configuração das redes e um checklist.

| Canal | Onde ficam o vídeo e o .txt |
| --- | --- |
| Akylla | `videos-prontos\akylla\TEMA.mp4` e `TEMA.txt` |
| Lumi | `videos-prontos\lumi\lumi-epNN-nome.mp4` e `.txt` (capa em `videos-prontos\lumi\capa-epNN.jpg`) |

O que ele faz sozinho:
1. `git pull` antes de cada vídeo (o que estiver no git vale na hora).
2. Retoma o que ficou pela metade.
3. Escolhe o próximo horário livre: Akylla 9h, 13h, 18h e 21h; Lumi pelo dia do episódio, às 14h.
4. Chama o Claude Code numa sessão nova e curta, com regras para gastar pouco do plano.
5. Se o limite do plano acabar, espera 30 min e continua. Pode fechar a janela: na próxima vez ele retoma.

Leva de 30 min a 2 h por vídeo, com o computador ligado. Logs em `logs\`.
Painel com todos os vídeos: **`Abrir painel.bat`** (http://127.0.0.1:4173).
Guia detalhado da produção: `canais\COMO-USAR.md`.

### Mudar o que ele faz (tudo no git do canal, pasta `canais\producao\`)

| Arquivo | Para quê |
| --- | --- |
| `config.json` | modelo do Claude (`sonnet` gasta menos; `opus` capricha mais), horários, tentativas |
| `regras-comuns.md` | regras para economizar o limite do plano |
| `pedido-akylla.md`, `pedido-lumi.md` | o pedido que vai para o Claude em cada vídeo |
| `modelo-postagem-akylla.txt`, `modelo-postagem-lumi.txt` | o formato do `.txt` de postagem |
| `canais\akylla\POLITICAS.md`, `canais\lumi\POLITICAS.md` | as regras de cada canal (nicho, visual, voz, música) |

---

## 2. Instalar num computador novo

Precisa de Windows 10/11 e uns **15 GB livres** (25 GB com os extras). Tudo é grátis.

1. Instale o Git (`winget install Git.Git`) e clone este repositório numa pasta sua:
   `git clone https://github.com/Tanattos18/estudio-video Vide_Macker`
2. No PowerShell, dentro da pasta:
   ```powershell
   Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
   .\instalar.ps1 -Musica
   ```
   Ele instala Node, Python e ffmpeg, clona o canal em `canal\`, faz os `npm install`, cria os ambientes Python,
   baixa as vozes e os modelos de música e instala o Claude Code. Pode rodar de novo: pula o que já tem.
3. Faça o login do Claude Code uma vez: rode `claude`, digite `/login` e escolha
   **"Claude account with subscription"** (não a "Console account", que cobra à parte).
4. Use os `.bat`.

Opções do instalador: `.\instalar.ps1` (sem músicas novas da Lumi), `-Musica` (com ACE-Step), `-Tudo` (+ LivePortrait e clonador de voz).

---

## 3. Tamanho do projeto

| Parte | Tamanho | No git? |
| --- | --- | --- |
| Código, roteiros, sons, imagens, skills, scripts (este repositório) | ~110 MB | sim |
| Canal Akylla + Lumi (repositório `tik-tok_videos`, em `canal\`) | ~300 MB | sim, repositório próprio |
| Programas do ACE-Step já compilados (`programas\acestep-build`) | 5 MB | sim |
| Pacotes do Node (`node_modules` de cada projeto) | ~9 GB | não: o instalador baixa (`npm install`) |
| Ambientes Python (vozes e legendas) | ~0,7 GB | não: o instalador recria |
| Vozes do Piper | ~180 MB | não: o instalador baixa do Hugging Face |
| Modelos do ACE-Step (músicas) | ~3,4 GB | não: `instalar.ps1 -Musica` baixa |
| Extras: LivePortrait e clonador de voz | ~7 GB | não: `instalar.ps1 -Tudo` baixa |
| Vídeos prontos (`renders\`, `videos-prontos\akylla\`) | ~1 GB | não (ver abaixo) |

**Por que nem tudo vai para o git:** o GitHub grátis recusa arquivos acima de 100 MB e não comporta dezenas de GB.
O que fica de fora se baixa de novo das fontes oficiais, de graça. A exceção são os **vídeos prontos**: depois de postados,
não fazem falta (refazem-se a partir do código). Os que ainda não postou, copie para um pendrive ou HD antes de trocar de computador.

---

## 4. O que tem em cada pasta

| Pasta | O que é |
| --- | --- |
| `canal\` | Akylla Studio e Lumi Bloquinhos (repositório próprio): fila de temas, políticas, código dos vídeos 3D, sons, produção |
| `remotion\` | projetos Remotion avulsos (Akylla Shop, campanha Akylla Studio, culto AD Olinda, motor por dentro, demos) |
| `projetos-avulsos\hyperframes\` | projetos HyperFrames (HTML → vídeo). `demo\` é o modelo de estilo "planta baixa" |
| `programas\hyperframes\` | motor HyperFrames (CLI 0.9.12) |
| `programas\voz\` | narração: `falar_natural.py` (voz do Edge, padrão), `falar.py` (Piper), boneco e marionete |
| `programas\legendas\` | legendas palavra a palavra (Whisper local) |
| `programas\voz-clone\` | clonador de voz (só com autorização da pessoa) |
| `programas\painel\` | painel dos vídeos (`dados.json`) |
| `assets\`, `temas\`, `projetos-avulsos\edicao\` | músicas, imagens, paletas, projetos do editor Concat |
| `ferramentas\` | programas prontos (ACE-Step) |
| `.claude\skills\` | skills do Claude: canal-por-dentro, lumi-bloquinhos, sons-openverse, remotion, hyperframes, design |
| `CLAUDE.md` | instruções do estúdio para o Claude (regras, ferramentas, armadilhas) |

---

## 5. Gastar menos do plano do Claude

- Produza pelos `.bat`: cada vídeo é uma sessão nova e curta. Conversas longas no app gastam muito mais.
- Deixe `"modelo": "sonnet"` em `canais\producao\config.json` (gasta bem menos que o Opus).
- Postar pelo navegador com o Claude gasta muito (cada tela é uma imagem): poste você mesmo pelo `.txt`.

## 6. Regras do estúdio

- **Custo zero:** nada pago e nada que exija conta ou chave de API (voz do Edge, Whisper local, render local).
- **Pessoas reais:** só clonar voz ou fazer boneco com autorização (Pr. Giorge, AD Olinda: autorizado em 04/11/2026).
  A voz clonada (XTTS) é de uso não comercial.
- **Licenças:** Remotion grátis para pessoa física e empresa de até 3 pessoas; ACE-Step e acestep.cpp MIT;
  sons CC0 com crédito em `creditos.json`; nada do Minecraft na Lumi.

## 7. Repositórios

| Repositório | Conteúdo |
| --- | --- |
| `Tanattos18/estudio-video` (privado) | este estúdio inteiro |
| `Tanattos18/tik-tok_videos` (privado) | os canais Akylla e Lumi (pasta `canal\`) |
