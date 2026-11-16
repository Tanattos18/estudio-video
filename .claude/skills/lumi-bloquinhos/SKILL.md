---
name: lumi-bloquinhos
description: Cria, renderiza e faz a capa e o texto de postagem dos episódios do canal infantil evangélico "Lumi Bloquinhos", série "Lumi na Bíblia" (YouTube, 16:9, mundo de blocos, a turma Lumi, Eloá e Miguel visita as histórias da Bíblia como turista, louvores originais no ACE-Step). Use quando o usuário pedir um episódio novo, uma história bíblica, um louvor, uma capa ou o texto de postagem desse canal, ou mexer nos personagens dele.
---

# Canal Lumi Bloquinhos

Projeto em `canais/lumi`. O passo a passo completo, com comandos, padrões e armadilhas, está em
`canais/lumi/PROCESSO.md`: leia e siga do início ao fim.

**Sempre primeiro:** `node scripts/politicas.mjs --lumi` (a partir de `canais/`). As políticas valem para todo
episódio e Short sem o usuário precisar repetir. Se ele der uma ideia, crítica ou regra nova, registre antes de
produzir: `node scripts/politicas.mjs --lumi adicionar SEÇÃO "regra"` (seções: `--lumi secoes`), troque a regra
antiga se houver conflito, faça commit e diga em uma linha o que ficou registrado.

**Desde 16/11/2026 o canal é a série "Lumi na Bíblia"** (POLITICAS.md e PROCESSO.md seção 10; modelo: EP 14; fila: `canais/lumi/temas/historias.json`).
A turma visita a história como turista e só observa; fiel ao texto; Versículo da Lumi; sem legenda das falas.

Estratégia anterior, de 09/11/2026 (`canais/lumi/ESTRATEGIA-2.md`, aprovada): nada de vídeo só de música; 1 episódio
longo por dia + 4 Shorts dele; turma em foco; músicas mais animadas. Nada é publicado antes da revisão do usuário.

Resumo do que nunca muda:
- Um vídeo por vez, do roteiro à revisão, e só então o próximo.
- 16:9 e só a versão grande do MP4 (historinha com mínimo de 5 minutos; clipe de 2 a 3).
- Trio principal fixo: Lumi, Eloá (7 anos) e Miguel (9 anos, irmão mais velho). Bubu e Tuca são coadjuvantes.
  Personagem novo só se o usuário pedir.
- Música nova e original por episódio (andamento: ver políticas), gerada com `audio/ace/musica.py`. Referências que o usuário
  mandar servem só para medir números (velocidade, tom, equilíbrio de frequências); nunca copiar letra,
  melodia ou voz, nem usar a gravação como referência de timbre.
- Nada do Minecraft (nome, personagens, texturas) no vídeo, no título ou nas tags.
- Antes de mexer no YouTube, confirmar que o canal ativo é o Lumi Bloquinhos.
