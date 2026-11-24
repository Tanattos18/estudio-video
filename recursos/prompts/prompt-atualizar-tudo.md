# Prompt: atualizar tudo no notebook pessoal (cole no chat do Claude, na pasta do estúdio)

---

Responda em português do Brasil. Estou no meu notebook pessoal, na pasta do estúdio
(`C:\Users\Joás Santana\Documents\1-SaaS\Akylla_Studio\Vide_Macker`). Quero esta máquina igual ao GitHub e os `.bat`
funcionando, sem produzir vídeo agora. O GitHub é a fonte da verdade: atualize daqui, não envie nada de volta sem eu pedir
(exceto o que o próprio atualizador envia: backup e apagamento de vídeos postados).

1. **Nada rodando:** confira `logs\producao-*.trava` com processo vivo e processos `ace-synth`, `remotion`, `chrome-headless`.
   Se houver produção rodando, pare e me avise.
2. **Atualizar:** rode `git fetch origin` e `git checkout origin/main -- programas/bat/atualizar-pasta.ps1 "Atualizar estudio.bat"`
   nos arquivos do estúdio; depois `powershell -ExecutionPolicy Bypass -File programas\bat\atualizar-pasta.ps1 -Simular` e
   me mostre o resumo. Em seguida rode sem `-Simular` (em segundo plano; pode demorar com o `instalar.ps1`).
3. **Conferir o que chegou** (os dois repositórios em `main...origin/main`, sem diferença):
   - `canais\producao\FORMATO-HISTORIA.md` (formato novo do Akylla e do Tamanho) e o modelo `canais\akylla\videos\catalisador-historia`;
   - `canais\producao\regras-comuns.md` com "UM processo pesado por vez" (8 GB: ACE-Step nunca junto com render/still/Whisper);
   - `canais\fazer-video.ps1` com o log passo a passo (`--output-format stream-json --verbose`);
   - `canais\sons\biblioteca\*.mp3` (52 efeitos CC0) e `canais\akylla\base\kit\boneco3d.ts`;
   - que saíram: `canais\akylla\modelo`, `canais\scripts\servir_arquivo.mjs`, as skills `.claude\skills\ig-*`.
4. **Login e programas:** `claude auth status` precisa dar `"loggedIn": true` e `"authMethod": "claude.ai"` (se não, me peça
   para eu fazer `claude` → `/login` → "Claude account with subscription"; você nunca digita senha). Depois rode
   `.\canais\fazer-video.ps1 akylla -SoVerificar`, `tamanho -SoVerificar` e `lumi -SoVerificar`: os três "tudo certo".
5. **A produção que caiu** (`motor-moto`, 24/11/2026 10h38, 19 min, sem log): veja `canais\akylla\videos\motor-moto` (o que
   ficou pronto) e o status na fila (`cd canais; node scripts/fila.mjs status`). Não apague o que já foi feito: na próxima
   rodada o `.bat` retoma. Rode `.\canais\fazer-video.ps1 akylla -SoDecidir` e confirme que ele diz "(retomando)".
6. **Me responda em até 10 linhas:** o que o atualizador fez, o estado dos dois repositórios, login, os 3 canais, o que ficou
   do motor-moto e se posso abrir o `Fazer video Akylla.bat` de novo. Se precisar consertar algo, me diga antes o que vai mudar.
