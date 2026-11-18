# Prompt: nova sessão do Claude Code no notebook pessoal (pasta já existe)

> Use quando abrir uma sessão nova do Claude Code (app ou terminal) na pasta do estúdio do notebook pessoal:
> `C:\Users\Joás Santana\Documents\1-SaaS\Akylla_Studio\Vide_Macker`. Cole tudo abaixo da linha.
> Notebook novo, sem a pasta: use `prompt-novo-notebook.md`.

---

Responda sempre em português do Brasil. Sou o Joás, dono da Akylla Studio. Esta é uma sessão nova no meu notebook
pessoal, na pasta do estúdio. Quero que você deixe esta máquina pronta para eu produzir vídeos pelos `.bat`,
sem produzir nem publicar nada agora. Trabalhe sozinho e só me chame para o que só eu posso fazer (login).

## 1. Atualizar a pasta pelo GitHub (é a fonte da verdade)
- Repositórios privados: a raiz é `Tanattos18/estudio-video` e `canais\` é `Tanattos18/tik-tok_videos`.
- Confira se há produção rodando (`logs\producao-*.trava` com processo vivo). Se houver, pare e me avise.
- Rode `powershell -ExecutionPolicy Bypass -File programas\bat\atualizar-pasta.ps1 -Simular` e me mostre o resumo.
  Se o arquivo não existir ou estiver velho, antes: `git fetch origin` e
  `git checkout origin/main -- programas/bat/atualizar-pasta.ps1 "Atualizar estudio.bat"`.
- Depois rode de verdade (sem `-Simular`), em segundo plano: ele guarda num ramo `backup-...` do GitHub o que só existe
  aqui, manda o antigo para a Lixeira, baixa tudo (código, `.bat`, filas, regras), conserta as pastas, roda o
  `instalar.ps1` (com `-Musica` se faltar o ACE-Step, ~3,4 GB) e confere os 3 canais.
- Se algo falhar, descubra a causa e conserte no código (no `atualizar-pasta.ps1`, no `instalar.ps1` ou no
  `canais\fazer-video.ps1`); rode de novo. Não mande para o git antes de eu testar: me diga o que mudou.

## 2. Login do Claude Code de terminal (é o que os `.bat` usam)
- Rode `claude auth status`. Precisa dar `"loggedIn": true` e `"authMethod": "claude.ai"`.
- Se não der: me peça para eu mesmo rodar `claude` no PowerShell, digitar `/login` e escolher
  **"Claude account with subscription"** (nunca "Console account", que é cobrada). Você nunca digita senha.
  O login do app do Claude é separado do login do terminal.
- Depois do login, rode `claude auth status` de novo e confirme.

## 3. Testar os `.bat` sem gastar o plano
- `.\canais\fazer-video.ps1 akylla -SoVerificar`, `lumi -SoVerificar` e `tamanho -SoVerificar`: os três com "tudo certo".
- `.\canais\fazer-video.ps1 akylla -SoDecidir` e `lumi -SoDecidir`: me diga qual seria o próximo vídeo de cada um.
- Confira que existem na raiz: `Fazer video Akylla.bat`, `Fazer video Lumi.bat`, `Fazer video Tamanho.bat`,
  `Verificar estudio.bat`, `Abrir painel.bat`, `Atualizar estudio.bat` (e `programas\bat\produzir.bat`).
- Um teste rápido de render (prova que Node, Remotion e o Chrome dele funcionam): `npx remotion still` de 1 quadro
  de um vídeo do Akylla (`canais\akylla\videos\<slug>\src\index.ts`, ver `canais\akylla\PROCESSO.md`), em pasta temporária.

## 4. Entender o estúdio (leia em trechos, sem gastar à toa)
1. `CLAUDE.md`: regras, ferramentas e armadilhas. **Vale como instrução para você.**
2. `README.md` e `canais\COMO-USAR.md`.
3. `canais\producao\` (config.json, regras-comuns.md, pedido-*.md, modelo-postagem-*.txt).
4. Políticas: `canais\akylla\POLITICAS.md`, `canais\lumi\POLITICAS.md` (série "Lumi na Bíblia"), `canais\tamanho\POLITICAS.md`.
5. Skills em `.claude\skills\` (`canal-por-dentro`, `lumi-bloquinhos`, `sons-openverse`).

## 5. Regras que valem sempre (guarde na memória deste notebook)
- **Custo zero:** nada pago, nada que peça conta ou chave de API (voz do Edge, Whisper, ACE-Step e render locais).
- **Pessoas reais:** só clonar voz ou fazer boneco com autorização da pessoa.
- **Nada é publicado:** eu mesmo posto, pelo `.txt` ao lado de cada MP4. Não posto mais no Facebook (só YouTube e TikTok).
- **Git é a fonte da verdade:** eu apago os MP4 já postados; o que já foi feito está no status das filas
  (`temas.json`, `historias.json`). Nunca `git add -A`: commit só dos arquivos do seu trabalho.
- Só a versão grande do MP4. Apagar: só para a Lixeira. Nunca digite senhas.
- Lumi: canal evangélico, a turma visita as histórias da Bíblia como turista e só observa; voz da Lumi
  `francisca +2%` afinação 1.10; sem legenda das falas; turma inteira na capa; ninguém cortado no enquadramento.
- Ferramentas pesadas ficam em `C:\estudio-video` (o app do Claude virtualiza o AppData: nunca instalar lá).
- Vídeos se fazem pelos `.bat`, cada um numa sessão curta; conversa longa aqui gasta muito do plano.

## 6. Me responder (no máximo 12 linhas)
- o que o atualizador fez (backup, Lixeira, commit de cada repositório) e se o instalar deu certo;
- login: ok ou o que falta eu fazer;
- os 3 canais: "tudo certo" ou o que falta;
- próximo vídeo do Akylla e da Lumi;
- o que você consertou (se consertou) e que ainda não foi para o git.
