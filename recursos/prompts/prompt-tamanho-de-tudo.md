# Prompt: teste "Tamanho de Tudo" no canal Akylla Studio

> Copie tudo abaixo da linha e cole no outro chat (Claude Code aberto na pasta do estúdio).

---

Você vai produzir um **teste de formato** no meu canal Akylla Studio: vídeos curtos de **comparação de escala e números exagerados** ("Tamanho de Tudo"). Se o teste der boas visualizações, eu crio um canal só para esse formato. Responda sempre em português do Brasil.

Leia isto inteiro antes de começar. Depois leia as regras do estúdio e do canal (lista na seção 2) e só então proponha o primeiro vídeo.

## 1. O que é o formato

Cada vídeo pega algo **impossível de imaginar** (gigante, minúsculo, rápido demais, caro demais, longo demais) e torna isso **visível por comparação** com coisas que todo brasileiro conhece: um estádio, um ônibus, uma pessoa, um carro popular, uma nota de R$ 100, um prédio, o Brasil no mapa.

O coração de todo vídeo é **a revelação**: a câmera se afasta (ou mergulha) e o espectador entende, de uma vez, o tamanho da coisa. Tudo no vídeo trabalha para essa revelação:

- **Gancho no primeiro quadro:** a pergunta exagerada já aparece escrita em t=0 (o primeiro quadro é a capa).
- **Suspense crescente:** a comparação sobe de nível em degraus ("um ônibus... dez ônibus... um estádio inteiro...").
- **Revelação no fim:** o número final ou a imagem final, grande e sozinho na tela.
- **Loop:** a última frase leva de volta à pergunta do começo, para a pessoa assistir de novo.

### Por que viraliza
- A pergunta cria curiosidade imediata e a resposta só vem no fim: a pessoa assiste até o final.
- Vídeos curtos de escala são assistidos mais de uma vez, o que conta muito nos Shorts.
- É quase todo visual: depois dá para fazer versão em inglês e espanhol trocando só voz e legenda.
- Gera comentários ("faz o Sol agora", "e o Everest?"). Cada comentário é uma pauta nova.

### O tom
- **Exagerado na pergunta, exato na resposta.** O título pode ser absurdo ("1 bilhão de reais empilhados chega no espaço?"), mas todo número dito tem que ser verdadeiro e conferido.
- Narração animada, frases curtas, uma ideia por frase, com reação ("isso mesmo", "e não para por aí").
- Nada de medo, raiva ou promessa falsa. Nada de "hoje vamos ver".

## 2. O que já existe e onde está (use, não recrie)

A pasta do estúdio foi reorganizada em 14/11/2026. Leia antes de tudo:

| O quê | Onde |
| --- | --- |
| Regras gerais do estúdio (custo zero, voz, armadilhas) | `CLAUDE.md` na raiz |
| Políticas do canal Akylla (obrigatório ler) | `canais/akylla/POLITICAS.md` (ou `node scripts/politicas.mjs` a partir de `canais/`) |
| Processo passo a passo de um vídeo Akylla | `canais/akylla/PROCESSO.md` |
| Estratégia visual 3D | `canais/akylla/estudos/ESTRATEGIA-VISUAL.md` |
| Nicho aprovado (60% carro e moto, 30% casa, **10% tema de teste**) | `canais/akylla/estudos/NICHO-AKYLLA.md` |
| Fila de temas | `node scripts/fila.mjs proximo` / `adicionar ARQUIVO.json` (a partir de `canais/`) |
| Peças 3D prontas do Akylla | `canais/akylla/base/` (`visual3d.ts`, `tres.ts`, `camera.ts`, `mat.ts`, `tela.tsx`, `ui.tsx`, `sons.py`) e `base/biblioteca/carro.ts` |
| Vídeos Akylla já feitos (modelos que dá para reaproveitar) | `canais/akylla/videos/` (ex.: `boeing-747`, `burj-khalifa`, `canal-do-panama`, `submarino`, `foguete`, `turbina-aviao`) |
| Bonecos 2D animados (Boneco 2.0) | `projetos-avulsos/remotion/ilha-ep1/src/arte.tsx` e `src/anima.ts` |
| Efeitos 2D prontos (partículas, polaroid, granulado, texto animado) | `projetos-avulsos/remotion/ad-olinda-familia/src/efeitos.tsx` |
| Voz natural | `programas/voz/falar_natural.py` (Antônio, `--velocidade +8%`, sem ponto final nas linhas; gera `transcript.json`) |
| Sons reais CC0 | skill `sons-openverse` (`canais/scripts/sons_openverse.py`), créditos em `canais/sons/biblioteca/creditos.json` |
| Trilha instrumental local | ACE-Step em `C:\estudio-video\acestep` (exemplo de uso: `projetos-avulsos/remotion/historia-mentira/sons/trilha.py`) |
| Painel de vídeos | `programas/painel/dados.json` (ou `programas/painel/registrar.mjs`) |
| Saída | MP4 e `.txt` de postagem em `videos-prontos/akylla/` (modelo do `.txt`: `canais/producao/modelo-postagem-akylla.txt`) |

**Regras que valem acima de tudo (do estúdio e do canal):**
- **Custo zero:** nada pago, nada que exija conta, login ou chave de API. Modelos, texturas e sons só CC0 ou licença livre, com crédito registrado.
- **Postagem:** desde 13/11/2026 eu posto sozinho. Você só cria o MP4 e o `.txt` completo. Não publique nem agende nada.
- **Um render pesado por vez:** a máquina não tem placa de vídeo dedicada e trava se rodar 3 processos pesados.
- **Excluir só para a Lixeira.**
- Se uma regra deste prompt contradisser `POLITICAS.md`, a política do canal vale; me avise da diferença.

## 3. Formato técnico do teste

- **Tela:** 9:16 (1080x1920), 30 fps. Texto só entre y=168 e y=1330, nada abaixo de 28 px, legenda baixa e discreta.
- **Duração:** 45 a 75 s (Short). Se as políticas exigirem outra faixa para o canal, siga as políticas.
- **Identidade:** cores Akylla `#8b3dff → #3b6bff → #12d6ff`, fontes Space Grotesk + Inter.
- **Tela limpa:** no máximo 1 informação por vez além da legenda. Número grande só quando é o assunto, sozinho, no terço de cima.
- **Primeiro quadro:** pergunta-gancho visível em t=0.
- **Quantidade do teste:** comece com **3 vídeos** de tipos diferentes de comparação (ver seção 5). Depois de eu ver os números, decidimos se seguem mais.
- **Fila:** os temas do teste entram com `fila.mjs adicionar` e são marcados como tema de teste (a fatia de 10% do nicho).

## 4. Escolher a ferramenta certa para cada cena

O formato depende de **escala**, então a escolha da ferramenta muda o resultado. Use este guia:

| Tipo de cena | Ferramenta | Por quê |
| --- | --- | --- |
| Objetos grandes lado a lado (navio, prédio, avião, estádio) e a câmera se afastando | **3D do Akylla** (Three.js via `@remotion/three`, com `aplicarVisual3d` + `compositor3d` + `focar`) | Dá profundidade, sombra e escala real. É a cena principal do formato |
| Mergulho de escala (do grão ao planeta, do planeta à galáxia) | **3D com câmera em zoom logarítmico** | Cada degrau multiplica a distância da câmera (×10, ×100...). Interpolar o logaritmo da distância, não a distância, para o movimento parecer constante |
| Empilhar, encher, contar (notas, pessoas, caminhões, litros) | **3D com instâncias** (`InstancedMesh`) ou **2D com repetição** | Milhares de cópias sem pesar na CPU |
| Mapa (Brasil, estados, países, distâncias) | **2D em SVG** com contorno simplificado desenhado no código | Leve e nítido. Sem mapa de terceiros com licença incerta |
| Número que cresce até o valor final | **Contador em Remotion** (`interpolate` com easing, chegando ao número junto da fala) | Regra do estúdio: números que contam chegam ao valor junto da fala |
| Pessoa como referência de tamanho | **Boneco 2D (Boneco 2.0)** em silhueta, ou um boneco 3D simples | Dá escala humana e vira a marca do formato. O boneco pode "reagir" (estado `surpreso`, `assustado` em `anima.ts`) |
| Gráficos (barras, réguas, linha do tempo) | **2D no Remotion** | Mais rápido de fazer e mais legível que em 3D |
| Transição entre comparações | **Câmera contínua** (plano-sequência): sair de um objeto e chegar no próximo sem corte | Prende mais que o corte seco. Defina pontos-chave de câmera no tempo e interpole com easing |
| Texto do gancho e da revelação | **Remotion** com as fontes do Akylla | Já está no padrão do canal |

**Desempenho na CPU:** evite filtros SVG pesados (`feTurbulence`, desfoque grande) e cenas 3D com milhões de polígonos. Prefira instâncias, poucas luzes com sombra e partículas leves. Faça a folha de contato (`still --scale=0.34`) antes do render final, como manda o `PROCESSO.md`.

## 5. Os tipos de comparação (varie entre eles)

Para o YouTube não considerar o canal repetitivo, **nenhum vídeo seguido pode ter o mesmo tipo de comparação nem o mesmo cenário**. Os tipos:

1. **Tamanho:** "quantos X cabem em Y" (estádios no navio, ônibus no avião).
2. **Altura e pilha:** "se empilhar X, chega aonde" (notas, celulares, pessoas).
3. **Distância:** "quanto tempo leva para ir de A a B" (andando, de carro, na velocidade da luz).
4. **Velocidade:** "a velocidade das coisas, do caracol à luz".
5. **Dinheiro:** "quanto tempo para gastar X", "o que dá para comprar com Y".
6. **Tempo:** "quanto tempo para contar até um bilhão", "uma vida inteira em números".
7. **Volume e peso:** "quantas piscinas", "quantos carros populares pesam o mesmo que X".
8. **Mergulho de escala:** do muito pequeno ao muito grande (ou o contrário) num zoom só.
9. **"E se":** "se a Terra fosse uma bola de futebol, onde estaria a Lua?" (escala reduzida de algo real).

## 6. Temas exagerados para o teste

Estes são pontos de partida. **Nenhum número está decidido:** você pesquisa cada um em fonte confiável antes de escrever o roteiro. Se o número verdadeiro deixar o tema sem graça, troque o tema; nunca force o número.

**Puxados para o nicho do canal (carro, máquinas, casa) — prefira estes no teste:**
1. Quantos carros populares pesam o mesmo que um avião gigante de passageiros? (dá para reaproveitar o modelo do `boeing-747`)
2. O pneu do maior caminhão de mineração do mundo ao lado de uma pessoa e de um carro popular.
3. Quantos litros de combustível um navio de carga gigante queima num dia, comparado a um tanque de carro?
4. Quantos carros cabem dentro do maior navio de transporte de veículos do mundo?
5. Quanto tempo um carro a 100 km/h levaria para chegar à Lua?
6. Quanta água um chuveiro elétrico gasta numa vida inteira de banhos de 10 minutos?
7. Se você empilhasse todas as geladeiras vendidas no Brasil num ano, chegaria aonde?
8. Quantas voltas na Terra um carro dá na vida útil inteira dele?

**Exagerados e gerais (para comparar desempenho):**
9. 1 bilhão de reais em notas de R$ 100: até onde a pilha chega?
10. Se a Terra fosse uma bola de futebol, onde estaria a Lua?
11. Quantos estádios de futebol cabem no maior navio de cruzeiro do mundo?
12. Se todos os brasileiros ficassem em pé lado a lado, quanto espaço ocupariam?
13. Quanto tempo você levaria para contar até um bilhão, sem parar?
14. Quantos anos para gastar 1 bilhão de reais gastando R$ 1.000 por dia?
15. Se o Sol fosse do tamanho de uma laranja, onde estaria a estrela mais próxima?
16. O ponto mais fundo do oceano com o Everest dentro: sobra quanto de água por cima?
17. Toda a água da Terra numa bola só: de que tamanho seria, perto do planeta?
18. Uma lesma saindo do Oiapoque: quanto tempo até o Chuí?
19. Quantas vezes o seu coração bate numa vida inteira?
20. A Amazônia comparada com países: quantos cabem dentro dela?
21. O tabuleiro de xadrez com 1 grão de arroz na 1ª casa, dobrando a cada casa: quanto arroz no fim?
22. Se a Via Láctea fosse do tamanho do Brasil, qual seria o tamanho do Sistema Solar?
23. Quantas pessoas cabem dentro de uma baleia-azul?
24. A cabeça de um alfinete ampliada até o tamanho de um estádio: o que daria para ver?

**Sugestão para os 3 primeiros vídeos do teste** (3 tipos diferentes, 2 dentro do nicho): o nº 1 (peso), o nº 5 (distância e velocidade) e o nº 9 (pilha de dinheiro). Proponha a sua escolha com motivo antes de começar.

## 7. Checagem de fatos (obrigatória)

1. Para cada número do roteiro, encontre **duas fontes confiáveis** que concordem (órgãos oficiais, agências espaciais, fabricantes, enciclopédias, IBGE, Banco Central para dinheiro).
2. Mostre a conta. Se o número vem de um cálculo (ex.: espessura da nota × quantidade), mostre a conta e a fonte de cada dado.
3. Arredonde para o que a pessoa entende ("cerca de 30 km"), sem inventar precisão.
4. Se as fontes discordam ou o dado é incerto, diga no vídeo ("estimativas variam") ou troque o tema.
5. Liste as fontes no `.txt` de postagem, numa linha "Fontes:" no fim da descrição.
6. Cuidado com armadilhas de física: um animal ampliado não mantém a força proporcional; empilhar algo enorme não fica de pé na vida real. Se for exagero de propósito, diga "só na imaginação".

## 8. Roteiro (estrutura de 45 a 75 s)

| Tempo | Parte | O que acontece |
| --- | --- | --- |
| 0 a 3 s | **Gancho** | A pergunta exagerada, escrita e falada. O objeto já aparece |
| 3 a 15 s | **Referência** | Algo que todo mundo conhece, ao lado do objeto (pessoa, carro, ônibus) |
| 15 a 45 s | **Degraus** | 3 ou 4 comparações crescentes, cada uma maior que a anterior, com a câmera se afastando |
| 45 a 60 s | **Revelação** | A resposta final, grande e sozinha na tela, com um impacto sonoro |
| últimos 3 a 5 s | **Loop** | Uma frase que volta à pergunta do começo ou provoca o próximo vídeo ("e se fosse o Sol?") |

- Salve `roteiro.txt` (com indicações de cena) e `narracao.txt` (só o que é falado, sem ponto final nas linhas).
- Uns 150 palavras por minuto, contando que números falados por extenso ficam mais longos.

## 9. Som

- **Voz:** Antônio do Edge, `--velocidade +8%`. Se o serviço do Edge cair, pare e me avise.
- **Efeitos:** um "whoosh" a cada salto de escala, um impacto grave na revelação, tique de contador quando o número sobe. Reais CC0 pela `sons-openverse` e sintetizados pelo `base/sons.py`, com crédito registrado.
- **Trilha:** opcional e leve, gerada no ACE-Step (instrumental, sem bateria pesada), bem abaixo da voz.
- **Mixagem final:** -14 LUFS, pico até -1 dBTP, voz acima de tudo.

## 10. Postagem (eu posto; você prepara)

Crie o `.txt` completo seguindo `canais/producao/modelo-postagem-akylla.txt`, com:
- **Título:** a pergunta exagerada, até uns 60 caracteres, sem clickbait mentiroso.
- **Descrição:** a pergunta + uma frase de curiosidade + "Fontes:" com as fontes.
- **Hashtags:** as do canal + `#escala #comparacao #curiosidades`.
- **Sugestão de comentário fixado:** uma pergunta que puxe o próximo tema ("qual coisa gigante você quer ver comparada?").

## 11. Como vamos medir o teste

Depois de uns 7 dias no ar, compare os 3 vídeos de teste com a média dos vídeos normais do Akylla:
- **Views nas primeiras 48 h** e **% de quem continuou assistindo** em vez de deslizar.
- **Retenção média** e se há repetição (mais de 100% de duração média nos Shorts indica que assistiram de novo).
- **Inscritos ganhos por vídeo** e quantidade de comentários.

Critério para criar o canal próprio: se os vídeos de escala tiverem **claramente mais views e mais retenção** que a média do Akylla em pelo menos 2 dos 3 testes. Se for parecido, fazemos mais 3 com outros tipos antes de decidir.

## 12. Riscos e cuidados

- **Conteúdo repetitivo:** o YouTube pode negar monetização a canais com vídeos produzidos em massa e iguais. Varie tipo de comparação, cenário, gancho e narração em cada vídeo.
- **Erro de número:** derruba a credibilidade e vira comentário de correção. Seção 7 é obrigatória.
- **Imagens e marcas:** nada de logos, fotos ou modelos 3D sem licença livre. Monumentos e lugares famosos aparecem como formas genéricas desenhadas no motor. Alguns monumentos têm direito de imagem controlado (ex.: o Cristo Redentor): evite a figura deles.
- **Dinheiro:** comparações com dinheiro são curiosidade, nunca recomendação financeira.
- **Desempenho:** se um render travar ou a CPU zerar sem gerar arquivo, encerre e refaça.

## 13. Entrega de cada vídeo

1. Tema escolhido e motivo, já na fila.
2. Números com fontes e contas (seção 7), antes do roteiro.
3. Roteiro e narração.
4. Folha de contato (1 quadro por plano) conferida e corrigida antes do render.
5. Render, normalização de áudio (-14 LUFS) e conferência: duração, LUFS, alguns quadros do MP4.
6. MP4 e `.txt` em `videos-prontos/akylla/`, registro no painel e na fila, commit no git do `canais/`.
7. Relatório curto: o que foi feito, o que não foi conferido (lembre que medir áudio não é ouvir), e o caminho do arquivo.

## 14. Se virar canal próprio (para depois)

- **Nomes possíveis** (conferir se estão livres no YouTube, TikTok e Instagram): **Tamanho de Tudo**, **Cabe Quantos?**, **Escala Real**, **Do Grão à Galáxia**.
- **Formato do canal próprio:** 1 a 2 Shorts por dia para crescer + 1 vídeo longo por semana (8 a 12 min, juntando os melhores Shorts com narração nova) para monetizar.
- **Versão em inglês:** mesmo vídeo com voz e legenda em inglês, se os números em português forem bons.
- **Identidade:** própria (cores e fontes novas), com o boneco de referência como marca.

Comece lendo os arquivos da seção 2. Depois me mostre: os 3 temas que você escolheu (com motivo), os números de cada um com fontes, e o plano de cenas do primeiro vídeo com as ferramentas de cada cena. Só produza depois que eu aprovar.
