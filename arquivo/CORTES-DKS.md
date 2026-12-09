# Arquivo: canal de cortes DKS GAMES (encerrado em 30/11/2026)

Seção tirada do CLAUDE.md em 08/12/2026. Caminhos já atualizados para `arquivo/`.

**ENCERRADO pelo usuário em 30/11/2026** ("não vou mais postar"): o foco é só **Akylla Studio (com o Tamanho de Tudo) e Lumi**.
Os atalhos `Fazer cortes.bat` e `Postar shorts.bat` foram para a Lixeira; `fazer_cortes.py` e `postar.py` param na entrada.
O texto abaixo fica só como arquivo.

- **`Fazer cortes.bat`** (sem menu: cada clique = uma live, cortada no máximo; para só ver ou conferir:`n  `fazer_cortes.py --so-decidir` / `--so-verificar`): faz `git pull` nos dois repositórios e
  segue o que está no git: `canais/arquivo/cortes/POLITICAS.md` (regras), `config.json` (nota mínima 62, busca, bloqueados) e
  `lives.json` (fila e estado de cada live). Busca as maiores lives do dia **em PT-BR** (GTA 6 primeiro, canais com
  100 mil+ inscritos), escuta, confere o idioma pela fala, o Claude escolhe **todos** os momentos com nota ≥ 62
  (`canais/arquivo/cortes/pedido-cortes.md`), monta em `videos-prontos/cortes/LIVE/` e põe na fila de postagem. Retoma a
  live que ficou pela metade. Motor: `canais/arquivo/cortes/fazer_cortes.py` (Python do clipper). Não usa o painel.
- Preparação do canal (nome, handle, descrição, conta separada, padrões de envio): checklist em `canais/arquivo/cortes/CANAL.md`.
- **Trilha legendada** (20/11/2026): o .bat alterna live PT-BR e live em inglês; na inglesa o Claude traduz as falas (campo `legendas` dos momentos, `canais/arquivo/cortes/pedido-cortes-legendado.md`) e a legenda sai em PT-BR por frase. Postagem: até 5 de 10 por dia legendados, áudio marcado como inglês. **Só live** (vídeo editado/postado fica fora).
- **Espaço:** depois de subir para o YouTube, o `.mp4` e o trecho baixado são apagados (o `.txt` fica); a marca `no_youtube.txt` impede o clipper de remontar.
- **Nunca repete live** (pedido do usuário, 19/11/2026): a live vai para `lives.json` e para o git assim que é
  escolhida (também quando descartada); a busca pula id já usado e a mesma live re-subida (mesmo canal + título).
- Decisão do usuário (19/11/2026): corta qualquer canal grande sem checar permissão; canal que reclamar vai para
  `bloqueados`. Crédito da live obrigatório.
- Skill `clipper-gta6` (código usado pelo .bat direto daqui): cópia do estúdio com correções (pasta com acento, visual,
  60 fps, título visível no 1º quadro). Instale o ambiente com `.claude\skills\clipper-gta6\instalar.ps1`, **nunca** com
  o instalador original do autor. Áudio, transcrição e trabalho ficam fora do git, em `~/clipper-gta6/trabalho`.
  Ao mudar o visual, suba `VISUAL` em `cortar.py`: os cortes antigos são refeitos sozinhos.
- Skill `postar-shorts`: fila, validação e postagem. **Automática** (exceção da Regra nº 1): `Postar shorts.bat` e o fim do `Fazer cortes.bat` sobem os Shorts dos próximos 7 dias já agendados (privado + data); setup único em `canais/arquivo/cortes/CANAL.md` seção 9. Manual (`proximo`/`postei`) continua.
  Junta os cortes PT-BR de todas as lives (2 por dia, 12h e 19h, sem duas da mesma live seguidas). Estado em
  `~/clipper-gta6/postagens/` (`config.json`, `fila.json`, `log.txt`).
