# Prompt: montar o estúdio num notebook novo

> Antes, no notebook novo: instale o Git (`winget install Git.Git`) e o Claude Code
> (`winget install OpenJS.NodeJS.LTS` e depois `npm install -g @anthropic-ai/claude-code`).
> Faça o login uma vez: rode `claude`, digite `/login` e escolha "Claude account with subscription".
> Pasta do estúdio já existe neste notebook? Use `prompt-nova-sessao.md`.
> Abra o Claude Code numa pasta vazia (ex.: `C:\Estudio`) e cole tudo abaixo da linha.

---

Responda sempre em português do Brasil. Sou o Joás, dono da Akylla Studio. Este notebook é meu, pessoal, e vai
passar a ser onde eu faço os vídeos. Quero que você baixe o meu estúdio de vídeo, instale e entenda tudo o que
ele faz, sem produzir nem publicar nada por enquanto.

## 1. Baixar
- Clone o repositório privado `https://github.com/Tanattos18/estudio-video` numa pasta `Vide_Macker` aqui.
  Se o Git pedir login do GitHub, abre uma janela no navegador: eu mesmo entro, você só espera.
- O instalador clona o segundo repositório privado, `Tanattos18/tik-tok_videos` (os canais), dentro de `canais\`.

## 2. Instalar
- No PowerShell, dentro de `Vide_Macker`: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` e depois
  `.\instalar.ps1 -Musica`. Demora (npm, Python, vozes, ~3,4 GB de modelos de música): rode em segundo plano
  e me avise do andamento só quando terminar ou se der erro.
- Se algo falhar, conserte no `instalar.ps1`, rode de novo (ele pula o que já tem) e me diga o que mudou.

## 3. Entender (leia nesta ordem, em trechos, sem gastar à toa)
1. `README.md`: visão geral, tamanhos, pastas.
2. `CLAUDE.md`: regras do estúdio, ferramentas, armadilhas. **Ele vale como instrução para você.**
3. `canais\COMO-USAR.md` e `canais\producao\` (config, regras, pedidos e modelos do `.txt` de postagem).
4. `canais\akylla\POLITICAS.md`, `canais\lumi\POLITICAS.md` e `canais\tamanho\POLITICAS.md`.
5. As skills em `.claude\skills\` (principalmente `canal-por-dentro`, `lumi-bloquinhos`, `sons-openverse`).

## 4. Regras que valem sempre
- **Custo zero:** nada pago, nada que peça conta ou chave de API (voz do Edge, Whisper e render locais).
- **Pessoas reais:** só clonar voz ou fazer boneco com autorização da pessoa.
- Nada é publicado sem eu pedir. Hoje **eu mesmo posto**, pelo `.txt` que fica ao lado de cada MP4.
- Entregue só a versão grande do MP4 (não gere versão leve).
- Apagar arquivo: só para a Lixeira.
- Nunca digite senhas; login é comigo.
- Use efeitos sonoros reais CC0 (skill `sons-openverse`) junto dos sintetizados.
- Para gastar pouco do plano: os vídeos se fazem pelos `.bat` (`Fazer video Akylla.bat` e
  `Fazer video Lumi.bat`), cada um numa sessão curta. Conversa longa aqui gasta muito.

## 5. Conferir e me responder
- Rode `.\canais\fazer-video.ps1 akylla -SoDecidir` e `.\canais\fazer-video.ps1 lumi -SoDecidir`
  (só mostram qual vídeo seria o próximo, sem gastar limite).
- Faça um teste rápido de render: `npx remotion still` de um quadro de um vídeo pronto do Akylla, para provar
  que o Node, o Remotion e o Chrome dele funcionam.
- Guarde na sua memória deste notebook as regras da seção 4.
- No fim, me mande em no máximo 15 linhas:
  - o que instalou e o que falhou;
  - em poucas palavras, o que é cada canal e como um vídeo nasce (do tema ao MP4 + `.txt`);
  - qual seria o próximo vídeo de cada canal;
  - o que eu ainda preciso fazer à mão.
