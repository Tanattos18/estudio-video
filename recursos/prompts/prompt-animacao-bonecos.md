# Prompt: animação de bonecos 2D com código (Boneco 2.0)

> Copie tudo abaixo da linha e cole no outro chat.

---

Você vai me ajudar a melhorar a animação de personagens "boneco de palito" 2D para vídeos de história (16:9 para YouTube e 9:16 para Shorts). Responda sempre em português do Brasil.

## Contexto do meu projeto
- Os vídeos são feitos com código no **Remotion** (React + TypeScript), renderizados no meu computador, sem placa de vídeo dedicada.
- Cada personagem é um componente React que desenha um **SVG**: cabeça redonda preta, olhos brancos retangulares, boca como linha branca, tronco com roupa de uma cor só, pernas pretas finas, braços em dois segmentos (ombro e cotovelo), mãos como bolinhas pretas e contorno creme em volta de tudo.
- O componente recebe propriedades como `x`, `y`, `h` (altura), `expr` (normal, feliz, triste, surpreso, cansado, determinado), `piscar`, `bracoE` e `bracoD` (ângulos de ombro e cotovelo), `passo` (fase da caminhada), `olhar` (direção dos olhos) e `flip`.
- A narração é gerada por voz neural e eu tenho o **tempo de cada palavra** em JSON (`{ text, start, end }`), além de saber qual personagem fala em cada linha.
- Os vídeos têm uns 60 s, a 30 fps, em 1920x1080.

## Regras obrigatórias
1. **Custo zero:** nada pago, nada que exija conta, login ou chave de API. Só bibliotecas abertas que rodam localmente.
2. **Personagens originais:** não copie nem imite personagens, mascotes ou estilos registrados de outras pessoas ou empresas. Use só as técnicas.
3. **Código que eu possa colar:** TypeScript para Remotion, usando `useCurrentFrame`, `interpolate`, `spring` e `Easing`. Não use APIs de navegador que dependam de tempo real (`setTimeout`, `requestAnimationFrame`, `Math.random()` sem semente). Tudo precisa ser determinístico a partir do número do quadro.
4. **Uma melhoria por vez:** entregue o código, explique onde encaixar e diga como testar com `npx remotion still` num quadro específico.
5. **Renderizo na CPU:** evite filtros SVG pesados (`feTurbulence`, `feDisplacementMap`, desfoque grande), porque eles podem dobrar o tempo de render. Para o traço tremido, desloque os pontos do contorno a cada 3 quadros.
6. **Reaproveite o que já tenho** em vez de recriar:
   - `Polaroid`: foto com borda branca, sombra e rotação.
   - `Filme`: granulado e vinheta.
   - `FotoViva`: foto com Ken Burns.
   - `Particulas`: partículas e brilhos.
   - `LetrasCaindo`, `PalavrasFaladas`, `TextoReflexo` e `MarcaTexto`: texto animado.
   - `useMola`: atalho de `spring`.

   Se precisar ver algum deles, me peça o código.

Junto com este prompt vou colar o arquivo `arte.tsx` com o componente `Boneco` atual. Use-o como base e mantenha o formato das propriedades.

## As ferramentas de referência e o que cada uma faz
Vi essas ferramentas em dois vídeos curtos sobre animação com código. Não quero necessariamente instalar todas: quero **a técnica de cada uma, adaptada ao meu Boneco no Remotion**.

### 1. HyperFrames (HeyGen)
Framework que transforma HTML, CSS e JavaScript em vídeo: você escreve a cena como uma página web, com animações GSAP, e ele renderiza quadro a quadro. Serve para gráficos animados, texto animado, títulos e transições. **Para mim:** já tenho instalado. Só me interessa como referência de transições e texto animado.

### 2. OneTake (github.com/feitangyuan/onetake)
Ideia de **vídeo inteiro sem cortes**: a câmera continua se movendo e uma cena se transforma na outra, como um plano-sequência. **Para mim:** quero um cenário comprido, como uma praia panorâmica, com a câmera deslizando entre os momentos da história, em vez de cortes secos. Explique como montar isso no Remotion com uma "câmera" (translate/scale de um grupo SVG) guiada por pontos-chave no tempo, com easing suave entre eles. (Não usei o código do repositório; confira a licença antes de aproveitar qualquer trecho.)

### 3. Colagem de B-roll
Transforma uma frase do roteiro numa **colagem animada de recortes de papel e fotos**: imagens com borda branca, sombra e leve rotação entram e saem no ritmo da fala. A versão original usa o Gemini, que é pago e exige chave, então **não quero o Gemini**. **Para mim:** quero só o estilo visual, com imagens livres (CC0) que eu já tenha, e com o recorte, a sombra, a rotação e a entrada em cascata feitos em código.

### 4. ClaudeAnimationBase
Base para animar **desenhos com cara de feitos à mão**, usando p5.js e um personagem pronto que muda de expressão, roupa e animação. **Para mim:** não quero o personagem dela. Quero a técnica do **traço à mão ("line boil")**: o contorno treme levemente e muda a cada 2 ou 3 quadros, como animação artesanal. Faça isso **deslocando levemente os pontos dos contornos** com uma semente que muda a cada 3 quadros (sem `feTurbulence`, que pesa na CPU). Ajuste para não ficar enjoativo.

### 5. Pacote de "51 estilos de filme"
Biblioteca de estilos visuais (da animação experimental ao visual de cinema) aplicados com código, e não com um gerador de vídeo por IA. Não consegui o nome nem o link. **Para mim:** sugira 3 ou 4 "acabamentos" de cena que eu possa aplicar por cima do vídeo, como textura de papel, vinheta, granulado leve e uma paleta de cor por clima. Cada um precisa ser fácil de ligar e desligar e pesar pouco na renderização.

### 6. Three.js Animation
Animação 3D no navegador: personagens em GLTF, **morph targets** (formas do rosto que se misturam, como sorriso e boca aberta), **blend de movimentos** (misturar "parado" e "correndo" aos poucos) e câmera orbitando. **Para mim**, levando para 2D:
- **Mistura de poses:** passar de uma pose para outra suavemente, em vez de trocar de uma vez. Por exemplo, ir dos braços parados para os braços erguidos em 0,25 s.
- **Formas de boca:** algumas bocas (fechada, aberta, "o", sorriso) que se misturam por interpolação.

### 7. Física de mola (spring: rigidez e amortecimento)
Movimentos que **passam um pouco do ponto e voltam**, como uma mola, e por isso parecem naturais. O vídeo mostrava algo como rigidez 140 e amortecimento 11. **Para mim:** aplique nos membros e na cabeça. O braço que sobe passa do ângulo e acomoda, e a cabeça "atrasa" um pouco quando o corpo para ou pula (follow-through). Explique os valores de `spring()` do Remotion para cada caso: gesto rápido, gesto calmo e susto.

### 8. GSAP: caminho de movimento e cascata (`motionPath`, `stagger`)
- **motionPath:** um objeto segue uma **curva**, e não uma linha reta.
- **stagger:** vários elementos fazem a mesma animação **um depois do outro**, com pequeno atraso.

**Para mim:** objetos voando em arco (um coco arremessado, um peixe pulando), personagens andando por um caminho curvo, e um grupo de personagens reagindo em cascata (virando a cabeça um depois do outro). Quero isso sem GSAP, com Bézier calculada no Remotion.

### 9. Personagem que reage a eventos (estilo Rive, máquina de estados)
O personagem tem **estados** (parado, falando, surpreso, assustado, comemorando) e passa de um para outro com transições automáticas quando acontece um evento. O vídeo mostrava um robô mudando de expressão ao ser clicado. O editor do Rive pede conta, então **não quero o Rive**. **Para mim:** quero uma "máquina de estados" simples no meu Boneco. Eu passo uma lista `[{ em: segundos, estado: "surpreso" }]` e ele cuida sozinho de expressão, postura, transição e microgestos de cada estado.

### 10. Lottie
Animações vetoriais prontas em JSON (fogo, estrelas, ícones), tocadas por um player leve. Muitas das animações boas da biblioteca oficial pedem conta para baixar, então **não vou usar a biblioteca**. Se fizer sentido, explique como eu mesmo poderia gerar pequenos efeitos (faísca, estrelinhas, poeira) em código no lugar dos arquivos Lottie.

### 11. Wiggle (animar logotipos)
Transforma um logo estático em animação: tremida, quique, entrada e saída. **Para mim:** quero só uma vinheta curta (2 a 3 s) para abrir e fechar os episódios, feita em código com o nome do canal.

## O que eu quero no final: "Boneco 2.0"
Juntando as técnicas acima, quero que o componente do boneco passe a ter:
1. **Respiração e peso parado:** sobe e desce de leve, troca o peso de perna, inclina a cabeça de vez em quando. Tudo determinístico pelo quadro, com fase diferente para cada personagem.
2. **Transição entre poses:** qualquer mudança de braço ou postura acontece com interpolação e mola.
3. **Exagero e acomodação:** cabeça e braços atrasam e balançam depois dos movimentos.
4. **Boca sincronizada com a fala:** usando o JSON de tempos das palavras, a boca do personagem que fala abre e fecha no ritmo das sílabas, com 3 ou 4 formas de boca. Quem não está falando fica com a boca da expressão.
5. **Traço à mão (line boil)** opcional, ligado por uma propriedade.
6. **Trajetórias em arco e reações em cascata** como funções auxiliares reaproveitáveis.
7. **Máquina de estados** simples, recebendo a lista de eventos com tempo.

Ordem que eu prefiro (da que mais muda o visual para a que menos muda):
1. Boca sincronizada com a fala.
2. Molas e transição de poses.
3. Respiração e troca de peso.
4. Máquina de estados.
5. Arco e cascata.
6. Câmera em plano-sequência.
7. Traço à mão (opcional).

Comece me perguntando o que precisar sobre o `arte.tsx` que eu colar, confirme a ordem e entregue a primeira.
