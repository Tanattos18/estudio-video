---
name: postar-shorts
description: ENCERRADO em 30/11/2026 (o usuário parou o canal DKS GAMES; não use para cortar nem postar). Prepara e controla a postagem dos cortes do Clipper do GTA 6 como YouTube Shorts no canal @dksgames6851 (modo manual, custo zero) — fila com horários fixos, validação de cada corte e registro do que já foi postado. Use quando a pessoa disser "posta os shorts", "qual o próximo short", "agenda os cortes", "como está a fila de postagem", "aprova o corte X", "já postei o corte X" ou quiser mudar a estratégia de postagem.
---

# Postar Shorts (cortes do GTA 6)

Fale com a pessoa em português simples. Ela não é programadora.

**Automático (exceção da Regra nº 1, autorizada em 19/11/2026, só para o canal DKS GAMES @dksgames_clips):**
`enviar --real` (ou o `Postar shorts.bat`) sobe os Shorts dos próximos 7 dias **privados com data de publicação**; o
YouTube publica sozinho. Configuração única do Google Cloud: `canais/cortes/CANAL.md`, seção 9 (a pessoa faz; você
nunca entra na conta nem digita senha). Antes de um envio real pedido por você, rode `enviar` (teste) e mostre a lista.
`conferir` atualiza `agendado → publicado` e mostra recusas. O modo manual (`proximo`/`postei`) continua valendo.

Todo comando é:
`& "$HOME\clipper-gta6\ambiente\Scripts\python.exe" "<pasta desta skill>\scripts\postar.py" COMANDO`

Os dados ficam em `~/clipper-gta6/postagens/`: `config.json` (a estratégia), `fila.json` (o que sai e quando) e
`log.txt` (tudo que aconteceu).

## A estratégia

- **Canal:** @dksgames6851. **Vídeos:** todas as lives em `videos-prontos/cortes/` do estúdio (`pasta_cortes` no config) cuja fala é PT-BR (as outras ficam fora sozinhas).
- **Ritmo:** 2 Shorts por dia, **12:00 e 19:00** (horário de Brasília).
- **Ordem:** os de nota maior primeiro, sem dois cortes da mesma live seguidos. Cortes novos do `Fazer cortes.bat` entram sozinhos.
- **Legendados** (lives em inglês com legenda traduzida para PT-BR): no máximo `max_legendados_por_dia` (5) por dia;
  sobem com áudio marcado como inglês. Corte de live em inglês sem tradução fica `sem_legenda` e não posta.
- **Espaço:** depois de enviar, o script apaga o `.mp4` e o trecho baixado (`limpar` faz o mesmo para os antigos).
- **Como sai:** a pessoa sobe no YouTube Studio e usa **Agendar** com a data/hora da fila. Dá pra subir vários de uma
  vez (ex.: a semana toda num domingo); o YouTube publica sozinho em cada horário.
- **Título:** o gancho do corte + `#Shorts`. **Descrição:** legenda + crédito da live + `#Shorts`.
  **No Studio:** não é conteúdo para crianças; categoria Jogos.

Para mudar horários ou quantidade por dia: edite `config.json` (`horarios`, `por_dia`) e rode `fila`. Os cortes são chamados `live/corte_XX`.

## As regras (o script confere sozinho)

| Regra | Bloqueia se… |
| --- | --- |
| Arquivo | falta o `.mp4` ou o `.txt`, ou o vídeo não abre |
| Formato | não é 1080×1920, não é 60 fps (corte antigo) ou dura fora de 15–60 s |
| Título | vazio, mais de 100 caracteres, ou tem `<` `>` |
| Descrição | mais de 5000 bytes, tem `<` `>`, ou **falta o crédito da live** |
| Hashtags | menos de 3 ou mais de 15 |
| Repetido | o mesmo arquivo (mesmo código SHA-256) já foi registrado como postado |
| Revisão | o corte está em `revisar` (spoiler/palavrão) e ainda não foi aprovado |
| Horário | o horário da fila já passou (rode `fila` pra refazer a agenda) |

Cortes em revisão: os que o Claude marcou com `"revisar"` ao escolher (spoiler, palavrão, assunto sexual) e os do `revisar` no config (hoje `corte_01`, `corte_12` e `corte_22` do Gameplayrj).
**Nunca aprove por conta própria**: mostre o motivo à pessoa e só rode `aprovar live/corte_XX` se ela disser que sim.
Canal que reclamar ou der reivindicação: avise a pessoa para pôr em `bloqueados` (`canais/cortes/config.json`).

## Passo a passo

1. `fila` → monta a fila com os horários. `agenda` → mostre a lista à pessoa.
2. `validar` → mostre o que está OK e o que está bloqueado, com o motivo.
3. `proximo 2` (ou `proximo 14` pra semana) → mostra, pra cada Short: o arquivo, a data/hora de agendar, o título,
   a descrição e as tags. Passe isso à pessoa e abra a pasta dos vídeos:
   `explorer "<pasta_cortes do config>\<live>"`.
4. Quando a pessoa disser que agendou: `postei live/corte_XX LINK` (o link é opcional). Isso evita postar repetido e tira
   o corte da frente da fila.
5. Se ela pulou um dia e os horários passaram: rode `fila` de novo (refaz a agenda a partir de agora).

## Problemas comuns

- Corte "em 30 fps": é um vídeo antigo. Refaça com o clipper (`fazer`) antes de postar.
- Reivindicação de direitos autorais (música do jogo) aparece no YouTube Studio depois do envio: avise a pessoa para
  conferir lá antes do horário de publicar.
