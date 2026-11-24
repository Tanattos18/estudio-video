---
name: canal-por-dentro
description: Produz os vídeos do canal "como funciona por dentro" (Akylla Studio) no formato "história com gente" seguindo as políticas do canal, e guarda cada ideia ou correção nova do usuário nessas políticas. Use quando o usuário pedir o próximo vídeo do canal, passar um tema, mexer na lista de temas, ou der uma ideia, crítica ou regra nova sobre o Akylla (visual, nicho, tela, voz, horários). O usuário posta sozinho: a skill não publica nem agenda.
---

# Canal "como funciona por dentro" (Akylla Studio)

O sistema fica em `canais/` (repositório privado `Tanattos18/tik-tok_videos`); o projeto do Akylla em `canais/akylla/`.
Comandos de vídeo (npx, remotion) a partir de `canais/akylla/`; scripts (`node scripts/...`) a partir de `canais/`.

## 1. Sempre primeiro: ler as políticas

```bash
node scripts/politicas.mjs
```

Tudo o que está ali vale para o vídeo, sem o usuário precisar repetir: nicho, roteiro, visual 3D, informação na
tela, som, conferência, publicação, custo zero. O passo a passo técnico está em `canais/akylla/PROCESSO.md`.

## 2. Se o usuário der uma ideia, crítica ou regra nova

Antes de produzir, guarde-a nas políticas, na seção certa (veja `node scripts/politicas.mjs secoes`):

```bash
node scripts/politicas.mjs adicionar 3 "Peças girando sempre com desfoque de movimento"
```

- Escreva a regra em uma frase, no imperativo, do jeito que vale para todos os vídeos seguintes.
- Se ela contradiz uma regra antiga, edite `POLITICAS.md` e troque a antiga (a nova vale).
- Se for um pedido só para um vídeo, não vira política.
- Faça commit (`git add POLITICAS.md && git commit -m "Políticas: ..." && git push`).
- Diga ao usuário em uma linha o que foi registrado.

## 3. Produzir

**Formato desde 24/11/2026: "história com gente"** (`canais/producao/FORMATO-HISTORIA.md`). Copie o modelo
`canais/akylla/videos/catalisador-historia`: conflito com pessoa no 1º segundo, história verdadeira (2 fontes), o "por dentro"
como reviravolta, cenas a cada 1-3 s com o kit `base/kit/boneco3d.ts`, legenda grande, trilha própria do ACE-Step.
**Não publique nem agende**: o usuário posta pelo `.txt` de postagem (`canais/producao/modelo-postagem-akylla.txt`).


Siga `canais/akylla/PROCESSO.md` até o render e a conferência (pule agendar e postar), sem pedir aprovação, aplicando as políticas. Tema fora da lista:
`node scripts/fila.mjs adicionar` e produza esse. Na conferência, use a seção 6 das políticas como lista de checagem.
