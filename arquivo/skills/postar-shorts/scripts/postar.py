"""Fila, validação e postagem dos cortes como YouTube Shorts no canal DKS GAMES.

Automático (exceção da Regra nº 1, autorizada em 19/11/2026): `enviar --real` sobe cada Short PRIVADO com data de
publicação; o próprio YouTube publica no horário. Manual: `proximo` mostra o que colar no Studio e `postei` registra.

Comandos:
  fila                    monta/atualiza a fila com data e hora de cada Short
  agenda                  mostra a fila (o que vai sair e quando)
  validar                 confere todos os cortes e mostra o que está ok e o que bloqueia
  autorizar               liga o script ao canal (abre o navegador; a pessoa entra e aceita)
  enviar [--real]         sobe os Shorts dos próximos dias já agendados. Sem --real é só teste.
  conferir                pergunta ao YouTube o status dos enviados (agendado, publicado, recusado)
  metricas                views, % assistida e inscritos por Short e por tipo de momento (YouTube Analytics)
  reagendar [--real]      junta os já enviados nos primeiros horários da agenda atual (ex.: mudou para 10/dia)
  limpar                  apaga .mp4 e trecho dos cortes que já estão no YouTube (o enviar já faz isso sozinho)
  proximo [N]             (manual) mostra os próximos N Shorts com arquivo, horário, título e descrição
  postei live/corte_XX [LINK]  (manual) registra que esse corte foi agendado/postado no Studio
  aprovar live/corte_XX   libera um corte marcado pra revisão (spoiler, palavrão…)
  autoteste               testa as regras do próprio script

Tudo fica em ~/clipper-gta6/postagens (config.json, fila.json, log.txt, client_secret.json, token.json).
Estados na fila: pendente → agendado (enviado, esperando o horário) → publicado; postado = feito à mão no Studio.
"""
import hashlib
import json
import subprocess
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

CASA = Path.home() / "clipper-gta6"
DADOS = CASA / "postagens"
CONFIG, FILA, LOG = DADOS / "config.json", DADOS / "fila.json", DADOS / "log.txt"
TOKEN, SEGREDO = DADOS / "token.json", DADOS / "client_secret.json"  # acesso ao canal: nunca vai pro git
# youtube = gerenciar os próprios vídeos (mudar a data de publicação dos já agendados: comando reagendar)
ESCOPOS = ["https://www.googleapis.com/auth/youtube.upload", "https://www.googleapis.com/auth/youtube",
           "https://www.googleapis.com/auth/yt-analytics.readonly"]
FEITOS = ("postado", "agendado", "publicado")  # já está no YouTube: nunca sobe de novo
# shortcut: horário de Brasília fixo (UTC-3, sem horário de verão desde 2019); se voltar o horário de verão, trocar por zoneinfo
BRT = timezone(timedelta(hours=-3))

PADRAO = {
    "canal": "@dksgames_clips",
    "pasta_cortes": str(CASA / "cortes"),
    "horarios": ["12:00", "19:00"],
    "por_dia": 2,
    "dias_adiantados": 7,
    "envios_por_dia": 10,  # o YouTube aceita ~10 envios a cada 24 h num canal novo; suba quando ele liberar mais
    "max_legendados_por_dia": 0,  # cortes de lives em inglês (legendados) por dia: 0 até o canal pegar visualizações
    "visual_minimo": "v4",  # só posta corte montado com gancho, zoom e áudio nivelado
    "tags_padrao": ["cortes de games", "cortes gamer", "shorts gamer", "gameplay", "games", "jogos", "clips gamer",
                    "melhores momentos games", "cortes de lives", "streamer", "GTA 6", "GTA VI", "reações gamer",
                    "momentos engraçados", "gaming shorts"],
    "revisar": {},
}


def nome(i):
    """'live/corte_XX': o mesmo corte_01 existe em várias lives."""
    return f"{Path(i['mp4']).parent.name}/{Path(i['mp4']).stem}"


def escolhido(i):
    """O momento que o clipper escolheu pra esse corte (nota, revisar…)."""
    cortes = ler(CASA / "trabalho" / Path(i["mp4"]).parent.name / "escolhidos.json", {}).get("cortes") or []
    k = int(Path(i["mp4"]).stem.split("_")[1]) - 1
    return cortes[k] if k < len(cortes) else {}


def motivo_revisao(i, cfg):
    return cfg["revisar"].get(nome(i)) or str(escolhido(i).get("revisar") or "").strip()


# ---------------------------------------------------------------- arquivos de estado
def ler(arq, padrao):
    try:
        return json.loads(arq.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return padrao


def gravar(arq, dados):
    DADOS.mkdir(parents=True, exist_ok=True)
    tmp = arq.with_suffix(".tmp")
    tmp.write_text(json.dumps(dados, ensure_ascii=False, indent=1), encoding="utf-8")
    tmp.replace(arq)  # grava inteiro ou nada: a fila nunca fica pela metade


def log(msg):
    DADOS.mkdir(parents=True, exist_ok=True)
    linha = f"[{datetime.now(BRT):%Y-%m-%d %H:%M}] {msg}"
    with LOG.open("a", encoding="utf-8") as f:
        f.write(linha + "\n")
    print(linha)


def config():
    c = {**PADRAO, **ler(CONFIG, {})}
    if not CONFIG.exists():
        gravar(CONFIG, c)
    return c


# ---------------------------------------------------------------- ler um corte
def ler_post(txt):
    """O .txt do clipper: título / legenda com hashtags / crédito, separados por linha em branco."""
    partes = [p.strip() for p in Path(txt).read_text(encoding="utf-8").split("\n\n") if p.strip()]
    titulo = partes[0] if partes else ""
    legenda = partes[1] if len(partes) > 1 else ""
    credito = next((p for p in partes if p.startswith("Corte da live de")), "")
    tags = [w.lstrip("#") for w in legenda.split() if w.startswith("#")]
    return titulo, legenda, credito, tags


def montar(titulo, legenda, credito, tags, padrao=()):
    """Título e descrição como vão pro YouTube. O título fica só com o gancho (o YouTube reconhece o Short sozinho;
    #Shorts vai na descrição). Tags = as do corte + as padrão do canal (o Studio NÃO aplica os "padrões de envio"
    em vídeo enviado pela API), sem repetir e dentro dos 500 caracteres do YouTube."""
    descricao = f"{legenda}\n\n{credito}\n\n#Shorts"
    todas, vistas = [], set()
    for t in [t for t in tags if t] + list(padrao):
        if t.lower() not in vistas and sum(len(x) + 3 for x in todas) + len(t) + 3 <= 480:
            vistas.add(t.lower())
            todas.append(t)
    return titulo, descricao, todas


def sonda(mp4):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                        "stream=width,height,r_frame_rate:format=duration", "-of", "json", str(mp4)],
                       capture_output=True, text=True)
    try:
        j = json.loads(r.stdout)
        s = j["streams"][0]
        n, d = s["r_frame_rate"].split("/")
        return {"w": s["width"], "h": s["height"], "fps": float(n) / float(d), "dur": float(j["format"]["duration"])}
    except (ValueError, KeyError, IndexError, ZeroDivisionError):
        return None


def hash_arquivo(arq):
    h = hashlib.sha256()
    with open(arq, "rb") as f:
        for bloco in iter(lambda: f.read(1 << 20), b""):
            h.update(bloco)
    return h.hexdigest()


# ---------------------------------------------------------------- as regras
def problemas(item, cfg, postados, info=None):
    """Lista do que impede postar esse corte. Vazia = pode postar."""
    p = []
    mp4, txt = Path(item["mp4"]), Path(item["mp4"]).with_suffix(".txt")
    # arquivo
    if not mp4.exists() or not txt.exists():
        return ["falta o .mp4 ou o .txt"]
    info = info or sonda(mp4)
    if not info:
        return ["o vídeo não abre"]
    if (info["w"], info["h"]) != (1080, 1920):
        p.append(f"não é vertical 1080x1920 ({info['w']}x{info['h']})")
    if info["fps"] < 59:
        p.append(f"está em {info['fps']:.0f} fps (corte antigo? refaça com o clipper)")
    if not 15 <= info["dur"] <= 60:
        p.append(f"duração {info['dur']:.0f}s fora de 15–60s")
    # texto
    titulo, legenda, credito, tags = ler_post(txt)
    yt_titulo, descricao, _ = montar(titulo, legenda, credito, tags)
    if not titulo:
        p.append("título vazio")
    if len(yt_titulo) > 100:
        p.append("título com mais de 100 caracteres")
    if any(c in yt_titulo + descricao for c in "<>"):
        p.append("título ou descrição com < ou > (o YouTube recusa)")
    if len(descricao.encode("utf-8")) > 5000:
        p.append("descrição com mais de 5000 bytes")
    if not credito:
        p.append("sem a linha de crédito da live")
    if len(tags) < 3:
        p.append("menos de 3 hashtags")
    if len(tags) > 15:
        p.append("mais de 15 hashtags")
    # estado
    if hash_arquivo(mp4) in postados:
        p.append("esse vídeo já foi postado")
    # montagem: só a nova (gancho no 1º segundo, zoom na reação, áudio -14 LUFS)
    feito = CASA / "trabalho" / mp4.parent.name / mp4.stem / "feito.txt"
    versao = feito.read_text(encoding="utf-8").rsplit("-", 1)[-1] if feito.exists() else ""
    if not (versao[:1] == "v" and versao[1:].isdigit()) or int(versao[1:]) < int(cfg["visual_minimo"][1:]):
        p.append("montagem antiga (sem gancho, zoom e áudio nivelado): remonte com o clipper (fazer)")
    # idioma: legendado só quando liberado (max_legendados_por_dia > 0)
    if legendado(item) and not cfg["max_legendados_por_dia"]:
        p.append("legendado (live em inglês): só depois que o canal pegar visualizações")
    # conteúdo
    motivo = motivo_revisao(item, cfg)
    if motivo and not item.get("aprovado"):
        p.append(f"precisa de aprovação ({motivo}): rode 'aprovar {nome(item)}'")
    return p


def proximos_horarios(cfg, ocupados, agora, n):
    """Os n próximos horários livres a partir de agora (com folga de 1 h pra subir e agendar no Studio)."""
    livres, dia = [], agora.date()
    while len(livres) < n:
        for h in cfg["horarios"][:cfg["por_dia"]]:
            hh, mm = map(int, h.split(":"))
            t = datetime(dia.year, dia.month, dia.day, hh, mm, tzinfo=BRT)
            if t > agora + timedelta(hours=1) and t.isoformat() not in ocupados and len(livres) < n:
                livres.append(t.isoformat())
        dia += timedelta(days=1)
    return livres


def postados_de(fila):
    return {i["sha256"] for i in fila if i["status"] in FEITOS and i.get("sha256")}


# ---------------------------------------------------------------- comandos
def intercalar(itens):
    """Os de nota maior primeiro, mas sem dois cortes da mesma live seguidos (quando dá)."""
    resto, saida = sorted(itens, key=lambda i: -i["nota"]), []
    while resto:
        ultima = Path(saida[-1]["mp4"]).parent.name if saida else None
        k = next((n for n, i in enumerate(resto) if Path(i["mp4"]).parent.name != ultima), 0)
        saida.append(resto.pop(k))
    return saida


def idioma_da_live(i):
    """'pt' (fala em PT-BR) ou 'en' (live em inglês, corte legendado em PT-BR)."""
    return ler(CASA / "trabalho" / Path(i["mp4"]).parent.name / "transcricao.json", {}).get("idioma")


def legendado(i):
    return idioma_da_live(i) == "en"


def distribuir(prontos, horarios, fixos_legendados, cap):
    """Põe cada corte num horário, na ordem, sem passar de `cap` legendados por dia (o resto do dia fica PT-BR)."""
    por_dia, resto, saida = dict(fixos_legendados), list(prontos), []
    for h in horarios:
        if not resto:
            break
        dia = h[:10]
        k = next((n for n, i in enumerate(resto) if not i["_leg"] or por_dia.get(dia, 0) < cap), None)
        if k is None:
            continue  # só sobraram legendados e o dia já tem o máximo: esse horário fica para PT-BR de outra live
        i = resto.pop(k)
        por_dia[dia] = por_dia.get(dia, 0) + i["_leg"]
        saida.append((i, h))
    return saida


def cmd_fila(cfg):
    por_mp4 = {i["mp4"]: i for i in ler(FILA, [])}
    for live in sorted(p for p in Path(cfg["pasta_cortes"]).iterdir() if p.is_dir()):
        idioma = ler(CASA / "trabalho" / live.name / "transcricao.json", {}).get("idioma")
        if idioma not in ("pt", "en"):
            print(f"(fora da fila: {live.name} é idioma '{idioma}')")
            continue
        for mp4 in sorted(live.glob("corte_*.mp4")):
            if ".parcial" in mp4.name:
                continue  # ainda sendo montado pelo clipper
            i = por_mp4.setdefault(str(mp4), {"mp4": str(mp4), "status": "pendente"})
            i["nota"] = escolhido(i).get("nota", 0)
            if idioma == "en" and not escolhido(i).get("legendas"):
                i["status"] = "sem_legenda"  # live em inglês sem tradução: não posta (ninguém entenderia)
    fila = list(por_mp4.values())
    # horários de quem ainda não foi postado são refeitos: os melhores primeiro, sem buracos na agenda
    pend = [i for i in fila if i["status"] == "pendente"]
    for i in pend:
        i.pop("quando", None)
    ocupados = {i["quando"] for i in fila if i.get("quando")}
    prontos = intercalar([i for i in pend if Path(i["mp4"]).exists() and (not motivo_revisao(i, cfg) or i.get("aprovado"))])
    for i in prontos:
        i["_leg"] = int(legendado(i))
    fixos = {}
    for i in fila:  # legendados já no YouTube contam no limite do dia
        if i["status"] in FEITOS and i.get("quando") and legendado(i):
            fixos[i["quando"][:10]] = fixos.get(i["quando"][:10], 0) + 1
    horarios = proximos_horarios(cfg, ocupados, datetime.now(BRT), len(prontos) * 2)
    for i, q in distribuir(prontos, horarios, fixos, cfg.get("max_legendados_por_dia", 5)):
        i["quando"] = q
    for i in prontos:
        i.pop("_leg", None)
    gravar(FILA, fila)
    print(f"Fila com {len(fila)} cortes ({len(prontos)} com horário). Veja com: agenda")


def _fila_ou_sai():
    fila = ler(FILA, [])
    if not fila:
        sys.exit("Fila vazia. Rode: fila")
    return fila


def cmd_agenda(cfg):
    for i in sorted(_fila_ou_sai(), key=lambda i: i.get("quando") or "9"):
        quando = datetime.fromisoformat(i["quando"]).strftime("%d/%m %H:%M") if i.get("quando") else "sem horário"
        txt = Path(i["mp4"]).with_suffix(".txt")
        titulo = ler_post(txt)[0] if txt.exists() else "?"
        print(f"{quando:>12}  {i['status']:<9} {nome(i)}  nota {i.get('nota', 0):.0f}  {titulo}"
              + (f"  {i['link']}" if i.get("link") else ""))


def cmd_validar(cfg):
    fila = _fila_ou_sai()
    postados = postados_de(fila)
    ok = 0
    for i in fila:
        if i["status"] != "pendente":
            continue
        p = problemas(i, cfg, postados)
        ok += not p
        print(f"{'OK ' if not p else 'BLOQUEADO'}  {nome(i)}" + ("" if not p else "  -> " + "; ".join(p)))
    print(f"\n{ok} cortes prontos pra postar.")


def cmd_proximo(cfg, n):
    fila = _fila_ou_sai()
    postados = postados_de(fila)
    agora = datetime.now(BRT)
    vez = sorted([i for i in fila if i["status"] == "pendente" and i.get("quando")], key=lambda i: i["quando"])
    atrasados = [i for i in vez if datetime.fromisoformat(i["quando"]) <= agora]
    if atrasados:
        print(f"{len(atrasados)} horário(s) já passaram sem postar: rode 'fila' pra refazer a agenda.\n")
    mostrados = 0
    for i in vez:
        if mostrados >= n:
            break
        p = problemas(i, cfg, postados)
        if p:
            print(f"PULADO {nome(i)}: " + "; ".join(p) + "\n")
            continue
        titulo, descricao, tags = montar(*ler_post(Path(i["mp4"]).with_suffix(".txt")))
        quando = datetime.fromisoformat(i["quando"])
        print(f"===== {nome(i)}  →  agendar para {quando:%d/%m/%Y às %H:%M} (horário de Brasília)")
        print(f"ARQUIVO: {i['mp4']}")
        print(f"TÍTULO:\n{titulo}\n\nDESCRIÇÃO:\n{descricao}\n\nTAGS: {', '.join(tags)}")
        print("NO STUDIO: Público → Agendar | Não é conteúdo para crianças | Categoria: Jogos\n")
        mostrados += 1
    if not mostrados:
        print("Nada pronto pra postar agora. Rode 'validar' pra ver o motivo.")


def _achar(fila, qual):
    """Aceita 'live/corte_XX' ou só 'corte_XX' (quando só uma live tem esse número)."""
    alvo = [i for i in fila if qual in (nome(i), Path(i["mp4"]).stem)]
    if not alvo:
        sys.exit(f"{qual} não está na fila.")
    if len(alvo) > 1:
        sys.exit(f"Mais de uma live tem {qual}. Use o nome completo: " + ", ".join(nome(i) for i in alvo))
    return alvo[0]


def cmd_postei(cfg, nome, link):
    fila = _fila_ou_sai()
    i = _achar(fila, nome)
    if i["status"] in FEITOS:
        sys.exit(f"{nome} já está no YouTube ({i['status']}, {i.get('postado_em') or i.get('enviado_em', '?')}).")
    i.update(status="postado", sha256=hash_arquivo(i["mp4"]), postado_em=datetime.now(BRT).isoformat())
    if link:
        i["link"] = link
    gravar(FILA, fila)
    log(f"POSTADO {nome} (agendado para {i.get('quando', '?')}) {link}")


def cmd_aprovar(cfg, nome):
    fila = _fila_ou_sai()
    _achar(fila, nome)["aprovado"] = True
    gravar(FILA, fila)
    log(f"aprovado {nome}")
    cmd_fila(cfg)


# ---------------------------------------------------------------- envio automático (YouTube Data API v3)
def youtube(api="youtube", versao="v3"):
    try:
        from google.auth.transport.requests import Request
        from google.oauth2.credentials import Credentials
        from google_auth_oauthlib.flow import InstalledAppFlow
        from googleapiclient.discovery import build
    except ImportError:
        sys.exit(f"Faltam as bibliotecas do Google. Rode uma vez:\n  \"{sys.executable}\" -m pip install "
                 "google-api-python-client google-auth-oauthlib")
    cred = Credentials.from_authorized_user_file(str(TOKEN)) if TOKEN.exists() else None
    if cred and not cred.has_scopes(ESCOPOS):  # pediu permissão nova (ex.: métricas): autoriza de novo
        cred = None
    if cred and cred.expired and cred.refresh_token:
        try:
            cred.refresh(Request())
        except Exception:  # autorização revogada ou vencida: pede de novo
            cred = None
    if not cred or not cred.valid:
        if not SEGREDO.exists():
            sys.exit(f"Falta o client_secret.json do Google Cloud em {DADOS} (passo a passo: canais/cortes/CANAL.md, seção 9).")
        cred = InstalledAppFlow.from_client_secrets_file(str(SEGREDO), ESCOPOS).run_local_server(port=0)
    DADOS.mkdir(parents=True, exist_ok=True)
    TOKEN.write_text(cred.to_json(), encoding="utf-8")
    return build(api, versao, credentials=cred)


def handle_do_canal(yt):
    itens = yt.channels().list(part="snippet", mine=True).execute().get("items", [])
    return itens[0]["snippet"].get("customUrl", "") if itens else ""


def cmd_autorizar(cfg):
    h = handle_do_canal(youtube())
    log(f"autorizado no canal {h or '?'}")
    if h.lower() != cfg["canal"].lower():
        print(f"ATENÇÃO: o canal autorizado é {h or '?'}, não {cfg['canal']}. Apague {TOKEN} e rode 'autorizar' "
              "de novo escolhendo a conta/canal certo.")


def publish_at(quando):
    return quando.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")


def cmd_enviar(cfg, real):
    cmd_fila(cfg)  # refaz a agenda: horário que passou sem enviar ganha um novo
    fila = _fila_ou_sai()
    postados = postados_de(fila)
    agora = datetime.now(BRT)
    limite = agora + timedelta(days=cfg["dias_adiantados"])
    vez = sorted([i for i in fila if i["status"] == "pendente" and i.get("quando")
                  and agora + timedelta(minutes=30) < datetime.fromisoformat(i["quando"]) <= limite],
                 key=lambda i: i["quando"])
    if not vez:
        print("Nada pra enviar agora: tudo dos próximos dias já está agendado (ou a fila está vazia).")
        return
    yt = None
    if real:
        yt = youtube()
        h = handle_do_canal(yt)
        if h.lower() != cfg["canal"].lower():
            sys.exit(f"Bloqueado: a autorização é do canal {h or '?'}, não de {cfg['canal']}. Rode 'autorizar' de novo.")
        from googleapiclient.errors import HttpError
        from googleapiclient.http import MediaFileUpload
    enviados = 0
    for i in vez:
        if real and enviados >= cfg["envios_por_dia"]:
            print(f"Enviei {enviados} (limite de envios_por_dia): o resto vai na próxima vez.")
            break
        p = problemas(i, cfg, postados)
        if p:
            log(f"PULADO {nome(i)}: " + "; ".join(p))
            continue
        quando = datetime.fromisoformat(i["quando"])
        titulo, descricao, tags = montar(*ler_post(Path(i["mp4"]).with_suffix(".txt")), padrao=cfg["tags_padrao"])
        if not real:
            print(f"[TESTE] {quando:%d/%m %H:%M}  {nome(i)}  {titulo}  ({len(tags)} tags)")
            continue
        corpo = {"snippet": {"title": titulo, "description": descricao, "tags": tags, "categoryId": "20",
                             # título/descrição em PT-BR; o áudio é o da live (inglês nos legendados)
                             "defaultLanguage": "pt-BR", "defaultAudioLanguage": "en" if legendado(i) else "pt-BR"},
                 # incorporável e com estatísticas públicas (antes ficava desligado: o campo não era enviado)
                 "status": {"privacyStatus": "private", "publishAt": publish_at(quando),
                            "selfDeclaredMadeForKids": False, "embeddable": True, "publicStatsViewable": True,
                            "license": "youtube"}}
        print(f"Enviando {nome(i)} (publica {quando:%d/%m %H:%M})…", flush=True)
        try:
            r = yt.videos().insert(part="snippet,status", body=corpo, media_body=MediaFileUpload(
                i["mp4"], mimetype="video/mp4", chunksize=-1, resumable=True)).execute()
        except HttpError as e:
            log(f"ERRO ao enviar {nome(i)}: {e}")
            if "quota" in str(e).lower() or "uploadLimitExceeded" in str(e):
                # limite diário de envios (da API ou do próprio canal; canal novo tem limite baixo): o resto fica pendente
                print("O YouTube não aceita mais envios hoje (limite diário): o resto vai na próxima vez.")
                break
            continue
        i.update(status="agendado", video_id=r["id"], sha256=hash_arquivo(i["mp4"]),
                 enviado_em=datetime.now(BRT).isoformat(), link=f"https://youtube.com/shorts/{r['id']}")
        postados.add(i["sha256"])
        gravar(FILA, fila)  # salva a cada envio: se cair no meio, nunca sobe o mesmo de novo
        enviados += 1
        log(f"AGENDADO {nome(i)} -> {i['link']} (publica {quando:%d/%m %H:%M})")
        liberar_espaco(i)  # já está no YouTube: libera espaço para os próximos cortes
    if not real:
        print("\nIsso foi um TESTE: nada foi enviado. Pra enviar de verdade: enviar --real")
    else:
        print(f"\n{enviados} Short(s) enviados e agendados. O YouTube publica sozinho em cada horário.")


def liberar_espaco(i):
    """Já está no YouTube: apaga o .mp4 e o trecho baixado da live (o .txt fica, é pequeno e vai pro git) e deixa a
    marca no_youtube.txt para o clipper nunca remontar esse corte."""
    mp4 = Path(i["mp4"])
    tdir = CASA / "trabalho" / mp4.parent.name / mp4.stem
    livre = 0
    for arq in (mp4, tdir / "trecho.mp4"):
        if arq.exists():
            livre += arq.stat().st_size
            arq.unlink()
    if tdir.exists():
        (tdir / "no_youtube.txt").write_text(i.get("video_id", ""), encoding="utf-8")
    return livre


def cmd_limpar(cfg):
    """Apaga os arquivos grandes de todos os cortes que já estão no YouTube."""
    fila = _fila_ou_sai()
    total = sum(liberar_espaco(i) for i in fila if i["status"] in FEITOS)
    log(f"LIMPEZA: {total / 1024 ** 2:.0f} MB liberados (cortes já no YouTube)")


def cmd_reagendar(cfg, real):
    """Junta os Shorts já enviados (e ainda não publicados) nos primeiros horários da agenda atual (ex.: virou 10/dia)."""
    fila = _fila_ou_sai()
    agora = datetime.now(BRT)
    mover = sorted([i for i in fila if i["status"] == "agendado" and i.get("quando")
                    and datetime.fromisoformat(i["quando"]) > agora + timedelta(minutes=30)], key=lambda i: i["quando"])
    fixos = {i["quando"] for i in fila if i["status"] in FEITOS and i.get("quando") and i not in mover}
    novos = proximos_horarios(cfg, fixos, agora, len(mover))
    yt = youtube() if real else None
    for i, q in zip(mover, novos):
        if q == i["quando"]:
            continue
        quando = datetime.fromisoformat(q)
        if not real:
            print(f"[TESTE] {datetime.fromisoformat(i['quando']):%d/%m %H:%M} → {quando:%d/%m %H:%M}  {nome(i)}")
            continue
        yt.videos().update(part="status", body={"id": i["video_id"], "status": {
            "privacyStatus": "private", "publishAt": publish_at(quando), "selfDeclaredMadeForKids": False}}).execute()
        log(f"REAGENDADO {nome(i)}: {datetime.fromisoformat(i['quando']):%d/%m %H:%M} → {quando:%d/%m %H:%M}")
        i["quando"] = q
        gravar(FILA, fila)
    if real:
        cmd_fila(cfg)  # os pendentes ganham os horários seguintes
    else:
        print("\nIsso foi um TESTE. Pra mudar de verdade no YouTube: reagendar --real")


def cmd_conferir(cfg):
    fila = _fila_ou_sai()
    por_id = {i["video_id"]: i for i in fila if i.get("video_id")}
    if not por_id:
        sys.exit("Nenhum Short enviado pelo script ainda.")
    yt, ids = youtube(), list(por_id)
    for k in range(0, len(ids), 50):
        for v in yt.videos().list(part="status,snippet", id=",".join(ids[k:k + 50])).execute().get("items", []):
            s, i = v["status"], por_id[v["id"]]
            if s["privacyStatus"] == "public" and i["status"] == "agendado":
                i["status"] = "publicado"
            alerta = s.get("rejectionReason") or s.get("failureReason") or ""
            print(f"{i['status']:<10} {s['uploadStatus']:<10} {nome(i)}  {i.get('link', '')}  {'!! ' + alerta if alerta else ''}")
    gravar(FILA, fila)
    print("\nReivindicação de direitos autorais só aparece no YouTube Studio (Conteúdo → Restrições): confira lá.")


def agrupar(linhas, chave):
    """Soma views e inscritos e tira a média da % assistida por grupo (tipo de momento, live…)."""
    g = {}
    for l in linhas:
        k = l.get(chave) or "?"
        a = g.setdefault(k, {"shorts": 0, "views": 0, "inscritos": 0, "pct": []})
        a["shorts"] += 1
        a["views"] += l["views"]
        a["inscritos"] += l["inscritos"]
        a["pct"].append(l["pct_assistida"])
    return sorted(((k, a["shorts"], a["views"], a["inscritos"], sum(a["pct"]) / len(a["pct"])) for k, a in g.items()),
                  key=lambda r: -r[2] / r[1])


def cmd_metricas(cfg):
    """Views, % assistida e inscritos de cada Short enviado, e o resumo por tipo de momento (o que funciona)."""
    fila = _fila_ou_sai()
    por_id = {i["video_id"]: i for i in fila if i.get("video_id") and i["status"] in ("agendado", "publicado")}
    if not por_id:
        sys.exit("Nenhum Short enviado pelo script ainda.")
    yta = youtube("youtubeAnalytics", "v2")
    hoje = datetime.now(BRT).date()
    r = yta.reports().query(ids="channel==MINE", startDate=str(hoje - timedelta(days=90)), endDate=str(hoje),
                            metrics="views,averageViewPercentage,averageViewDuration,subscribersGained,likes,shares",
                            dimensions="video", filters="video==" + ",".join(por_id), maxResults=200,
                            sort="-views").execute()
    linhas = []
    for vid, views, pct, dur, inscritos, likes, shares in r.get("rows", []):
        i = por_id[vid]
        linhas.append({"corte": nome(i), "tipo": escolhido(i).get("tipo", ""), "live": Path(i["mp4"]).parent.name,
                       "views": int(views), "pct_assistida": float(pct), "seg_assistidos": float(dur),
                       "inscritos": int(inscritos), "likes": int(likes), "shares": int(shares)})
    gravar(DADOS / "metricas.json", {"em": datetime.now(BRT).isoformat(), "shorts": linhas})
    if not linhas:
        print("Ainda sem números (o YouTube Analytics leva 1–2 dias para mostrar um Short publicado).")
        return
    print(f"{'views':>7} {'% assist.':>9} {'inscr.':>6}  corte")
    for l in linhas:
        print(f"{l['views']:>7} {l['pct_assistida']:>8.0f}% {l['inscritos']:>6}  {l['corte']}  ({l['tipo']})")
    print("\nPor tipo de momento (média de views por Short):")
    for k, n, v, ins, pct in agrupar(linhas, "tipo"):
        print(f"  {k:<18} {n} Shorts | {v // n:>6} views/Short | {pct:.0f}% assistido | {ins} inscritos")
    print("\nUse isso para ajustar as notas em canais/cortes/POLITICAS.md (o tipo que segura mais sobe).")


def cmd_autoteste():
    cfg = {**PADRAO, "horarios": ["12:00", "19:00"], "por_dia": 2}
    agora = datetime(2026, 1, 1, 11, 30, tzinfo=BRT)
    h = proximos_horarios(cfg, set(), agora, 3)
    assert h[0].startswith("2026-01-01T19:00"), h  # 12:00 está a menos de 1 h: pula
    assert h[1].startswith("2026-01-02T12:00") and h[2].startswith("2026-01-02T19:00"), h
    assert proximos_horarios(cfg, {h[0]}, agora, 1)[0] == h[1]
    t, d, _ = montar("X" * 95, "legenda #gta6", "Corte da live de Fulano: link", ["gta6"])
    assert len(t) <= 100 and "#Shorts" in d
    assert montar("CURTO", "a #gta6", "Corte da live de F", ["gta6"])[0] == "CURTO"  # sem #Shorts no título
    _, _, tg = montar("T", "a", "c", ["gta6", "cortes"], padrao=PADRAO["tags_padrao"])
    assert tg[:2] == ["gta6", "cortes"] and "GTA 6" in tg and sum(len(x) + 3 for x in tg) <= 480
    fila = [{"mp4": f"x/{l}/corte_0{k}.mp4", "nota": n} for l, k, n in (("a", 1, 90), ("a", 2, 80), ("b", 1, 70))]
    assert [nome(i) for i in intercalar(fila)] == ["a/corte_01", "b/corte_01", "a/corte_02"]
    assert publish_at(datetime(2026, 1, 1, 19, 0, tzinfo=BRT)) == "2026-01-01T22:00:00.000Z"
    linhas = [{"tipo": "surto", "views": 100, "inscritos": 1, "pct_assistida": 80.0},
              {"tipo": "surto", "views": 300, "inscritos": 3, "pct_assistida": 60.0},
              {"tipo": "detalhe", "views": 50, "inscritos": 0, "pct_assistida": 40.0}]
    assert agrupar(linhas, "tipo")[0] == ("surto", 2, 400, 4, 70.0)
    itens = [{"n": k, "_leg": leg} for k, leg in enumerate([1, 1, 1, 0, 0])]
    hs = ["2026-01-01T08:00", "2026-01-01T10:00", "2026-01-01T12:00", "2026-01-01T14:00", "2026-01-02T08:00"]
    r = [(i["n"], h) for i, h in distribuir(itens, hs, {}, 2)]
    assert r == [(0, hs[0]), (1, hs[1]), (3, hs[2]), (4, hs[3]), (2, hs[4])], r  # máx. 2 legendados por dia
    print("autoteste ok")


def main():
    sys.exit("Canal de cortes (DKS GAMES) encerrado pelo usuário em 30/11/2026: nada é cortado nem postado. O código fica só de arquivo.")
    a = sys.argv[1:]
    if not a or a[0] in ("-h", "--help", "ajuda"):
        print(__doc__)
        return
    if a[0] == "autoteste":
        return cmd_autoteste()
    cfg = config()
    arg = a[1] if len(a) > 1 else None
    cmds = {"fila": lambda: cmd_fila(cfg), "agenda": lambda: cmd_agenda(cfg), "validar": lambda: cmd_validar(cfg),
            "autorizar": lambda: cmd_autorizar(cfg), "conferir": lambda: cmd_conferir(cfg),
            "metricas": lambda: cmd_metricas(cfg), "reagendar": lambda: cmd_reagendar(cfg, "--real" in a),
            "limpar": lambda: cmd_limpar(cfg),
            "enviar": lambda: cmd_enviar(cfg, "--real" in a),
            "proximo": lambda: cmd_proximo(cfg, int(arg or 2)),
            "postei": lambda: cmd_postei(cfg, arg or sys.exit("Use: postei live/corte_XX [LINK]"), a[2] if len(a) > 2 else ""),
            "aprovar": lambda: cmd_aprovar(cfg, arg or sys.exit("Use: aprovar live/corte_XX"))}
    if a[0] not in cmds:
        sys.exit(f"Comando desconhecido: {a[0]}\n{__doc__}")
    cmds[a[0]]()


if __name__ == "__main__":
    main()
