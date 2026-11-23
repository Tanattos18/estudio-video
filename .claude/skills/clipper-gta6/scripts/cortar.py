"""Passos 3 e 4: junta as notas que a IA deu, fica com os melhores e monta os cortes verticais.

Cada corte: câmera do streamer em cima, jogo embaixo, título de gancho, legenda palavra por palavra
e um .txt com a legenda do post e as hashtags.
"""
import json
import re
import shutil
import subprocess
from pathlib import Path

from comum import (CORTES, YUNET, gravar_json, hms, ler_json, rodar, segundos, ytdlp)  # noqa: F401

FONTES = Path(__file__).resolve().parent.parent / "fontes"
L, A = 1080, 1920          # vídeo vertical
CAM_H = 768                # faixa da câmera em cima
JOGO_H = A - CAM_H         # faixa do jogo embaixo
SEM_CAM_H, SEM_CAM_Y = 1240, 300  # sem câmera: jogo com zoom ocupando o meio da tela


# ================================================================ escolher
CHAVES = {"inicio": ("inicio", "início", "start", "comeco", "começo", "de"),
          "fim": ("fim", "end", "final", "ate", "até"),
          "nota": ("nota", "score", "pontos", "pontuacao", "pontuação"),
          "titulo": ("titulo", "título", "title", "gancho", "hook"),
          "post": ("post", "legenda", "caption", "descricao", "descrição")}


def ler_tolerante(arq):
    """A IA às vezes escreve o JSON com ```json, vírgula sobrando ou comentário. Aceita tudo isso."""
    t = Path(arq).read_text(encoding="utf-8", errors="ignore").strip()
    t = re.sub(r"^```[a-zA-Z]*\s*|\s*```$", "", t)
    for tentativa in (t, None):
        if tentativa is None:
            ini = [i for i in (t.find("["), t.find("{")) if i >= 0]
            fim = max(t.rfind("]"), t.rfind("}"))
            if not ini or fim < 0:
                return None
            tentativa = re.sub(r"//[^\n]*", "", t[min(ini):fim + 1])
            tentativa = re.sub(r",\s*([\]}])", r"\1", tentativa)
        try:
            d = json.loads(tentativa)
        except json.JSONDecodeError:
            continue
        if isinstance(d, dict):
            d = d.get("momentos") or d.get("cortes") or d.get("moments") or [d]
        return d if isinstance(d, list) else None
    return None


def _campo(m, nome):
    for k in CHAVES[nome]:
        if k in m and m[k] not in (None, ""):
            return m[k]
    return None


def _titulo_auto(pasta, s, e):
    trans = ler_json(pasta / "transcricao.json", {}).get("segmentos", [])
    falas = [t for a, b, t in trans if s <= a <= e and len(t.split()) >= 3]
    if not falas:
        return "OLHA O QUE ACONTECEU NA LIVE"
    t = max(falas, key=lambda x: (x.count("!") + len(re.findall(r"[A-ZÁÉÍÓÚÃÕÇ]{3,}", x)), len(x)))
    t = re.sub(r"\s+", " ", t).strip(" .,…").upper()
    return (t[:42].rsplit(" ", 1)[0] + "…") if len(t) > 45 else t


def momentos_automaticos(pasta):
    """Sem a IA ter escrito nada: usa os trechos mais quentes (pico de grito/chat) como cortes."""
    cand = ler_json(pasta / "candidatos.json", [])
    nome = ler_json(pasta / "info.json", {}).get("uploader") or ""
    out = []
    for c in cand:
        s, e = max(0, c["pico"] - 15), c["pico"] + 30
        out.append({"inicio": s, "fim": e, "nota": c["calor"], "titulo": _titulo_auto(pasta, s, e),
                    "post": f"Olha isso na live {('do ' + nome) if nome else ''} 😳 #cortes #gameplay #games #streamer",
                    "_auto": True})
    return out


def escolher(pasta, manter=3, minimo=20, maximo=60, auto=False, nota_minima=0):
    dur_live = float(ler_json(pasta / "info.json", {}).get("duration") or 10 ** 7)
    brutos, ruins = [], []
    for arq in sorted((pasta / "momentos").glob("*.json")):
        dados = ler_tolerante(arq)
        if dados is None:
            ruins.append(f"{arq.name}: não é um JSON que dá pra ler")
            continue
        brutos += [(arq.stem, m) for m in dados]
    if auto or not brutos:
        if not auto:
            print("A IA não escreveu nenhum momento ainda: usando os trechos mais quentes da live (modo automático).")
        brutos = [("automatico", m) for m in momentos_automaticos(pasta)]
    todos = []
    for origem, m in brutos:
        try:
            s, e = segundos(_campo(m, "inicio")), segundos(_campo(m, "fim"))
        except (TypeError, ValueError, AttributeError):
            ruins.append(f"{origem}: tempo que não entendi em {str(m)[:70]}")
            continue
        if e < s:
            s, e = e, s
        s, e = max(0.0, s), min(dur_live, e)
        if e - s < minimo:
            e = min(dur_live, s + minimo)
        if e - s > maximo:
            e = s + maximo
        try:
            nota = float(str(_campo(m, "nota") or 70).split("/")[0])
        except ValueError:
            nota = 70.0
        titulo = str(_campo(m, "titulo") or "").strip() or _titulo_auto(pasta, s, e)
        if nota < nota_minima:
            continue
        post = str(_campo(m, "post") or "").strip()
        if "#" not in post:  # sem hashtag nenhuma: põe as genéricas (a IA põe as do jogo, ex.: #gta6)
            post = (post + " #cortes #gameplay #games").strip()
        todos.append({**m, "titulo": titulo, "post": post, "nota": nota, "_s": s, "_e": e, "_bloco": origem})
    if ruins:
        print("ATENÇÃO, pulei:", *ruins, sep="\n  ")
    todos.sort(key=lambda m: -m["nota"])
    escolhidos = []
    for m in todos:
        if any(m["_s"] < o["_e"] and o["_s"] < m["_e"] for o in escolhidos):
            continue  # sobrepõe um corte melhor
        escolhidos.append(m)
        if len(escolhidos) >= manter:
            break
    escolhidos.sort(key=lambda m: m["_s"])
    gravar_json(pasta / "escolhidos.json", {"possiveis": len(todos), "cortes": escolhidos})
    print(f"\nAchei {len(todos)} momentos possíveis e fiquei com os {len(escolhidos)} melhores:")
    for i, m in enumerate(escolhidos, 1):
        print(f"  {i}. [{hms(m['_s'])}–{hms(m['_e'])}] nota {m['nota']:.0f}  {m.get('titulo', '')}")
    return escolhidos


# ================================================================ câmera do streamer
def achar_camera(video):
    """Procura o rosto em 14 quadros do trecho e devolve a caixa (x, y, l, a) do rosto mais frequente."""
    import cv2
    import numpy as np
    cap = cv2.VideoCapture(str(video))
    W, H = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)), int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT)) or 1
    esc = 960 / W
    # lê o modelo pela memória: o OpenCV no Windows não abre caminho com acento (ex.: C:\Users\Joás)
    det = cv2.FaceDetectorYN.create("onnx", np.fromfile(str(YUNET), np.uint8), np.empty(0, np.uint8),
                                    (960, int(H * esc)), 0.75)
    caixas = []
    for k in range(14):
        cap.set(cv2.CAP_PROP_POS_FRAMES, int(n * (k + 0.5) / 14))
        ok, q = cap.read()
        if not ok:
            continue
        _, rostos = det.detect(cv2.resize(q, (960, int(H * esc))))
        for r in rostos if rostos is not None else []:
            if r[14] >= 0.75 and r[3] / esc > H * 0.05:
                caixas.append([v / esc for v in r[:4]])
    cap.release()
    if len(caixas) < 3:
        return W, H, None
    c = np.array(caixas)
    centros = c[:, :2] + c[:, 2:] / 2
    med = np.median(centros, axis=0)
    perto = c[np.linalg.norm(centros - med, axis=1) < W * 0.08]
    if len(perto) < 3:
        return W, H, None
    rosto = np.median(perto, axis=0)
    if rosto[3] > H * 0.12:  # rosto grande = não é a caixinha da câmera (podcast, live só de câmera): imagem inteira
        return W, H, None
    return W, H, rosto


def _par(v):
    return int(v) // 2 * 2


def _bump(intervalos):
    """Expressão do ffmpeg que vale 1 dentro de cada intervalo (sobe e desce em 0,15 s) e 0 fora."""
    partes = [f"clip((t-{a:.2f})/0.15,0,1)*clip(({b:.2f}-t)/0.15,0,1)" for a, b in intervalos]
    return f"min(1,{'+'.join(partes)})" if partes else "0"


def _zoom(w, h, expr):
    """Zoom de 12% no centro enquanto a expressão vale 1 (a reação do streamer)."""
    return f"scale=eval=frame:w='{w}*(1+0.12*({expr}))':h=-2,crop={w}:{h}" if expr != "0" else "null"


def filtro(W, H, rosto, zoom="0", gancho=None):
    """Monta o vídeo vertical. gancho=(a, b): esse pedaço do trecho entra primeiro (o clímax) e depois o corte inteiro."""
    pre, v = "", "[0:v]"
    if gancho:  # entrada 0 = só o gancho (já posicionada no clímax), entrada 1 = o trecho inteiro
        # (com split+trim o ffmpeg guardava na memória todos os quadros até o clímax: estourava a RAM)
        pre = "[0:v]setpts=PTS-STARTPTS[gv];[1:v]setpts=PTS-STARTPTS[rv];[gv][rv]concat=n=2:v=1:a=0[vin];"
        v = "[vin]"
    pre += f"{v}split[e1][e2];"
    if rosto is None:  # sem câmera: zoom no centro do jogo (grande no celular), faixas desfocadas pro título/legenda
        gw = min(W, H * L / SEM_CAM_H)
        return (pre + "[e1]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=30:3[bg];"
                f"[e2]crop={_par(gw)}:{_par(H)}:{_par((W - gw) / 2)}:0,scale={L}:{SEM_CAM_H},setsar=1,"
                f"{_zoom(L, SEM_CAM_H, zoom)}[fg];"
                f"[bg][fg]overlay=0:{SEM_CAM_Y},setsar=1,format=yuv420p,ass=legenda.ass:fontsdir=fontes[v]")
    fx, fy, fw, fh = rosto
    # centrado no rosto e sem zoom demais: assim o recorte não pega a borda da caixinha da câmera
    cw = min(W, max(fw * 3.0, 200))
    ch = cw * CAM_H / L
    if ch > H:
        ch, cw = H, H * L / CAM_H
    cx = min(max(fx + fw / 2 - cw / 2, 0), W - cw)
    cy = min(max(fy + fh * 0.5 - ch / 2, 0), H - ch)
    gw = min(W, H * L / JOGO_H)
    gx = (W - gw) / 2
    return (pre + f"[e1]crop={_par(cw)}:{_par(ch)}:{_par(cx)}:{_par(cy)},scale={L}:{CAM_H},setsar=1,"
            f"{_zoom(L, CAM_H, zoom)}[cam];"
            f"[e2]crop={_par(gw)}:{_par(H)}:{_par(gx)}:0,scale={L}:{JOGO_H},setsar=1[jogo];"
            f"[cam][jogo]vstack=inputs=2,format=yuv420p,ass=legenda.ass:fontsdir=fontes[v]")


# volume no padrão das plataformas (-14 LUFS) e picos de grito domados, pra não estourar nem sumir no feed
AUDIO = "acompressor=threshold=0.125:ratio=3:attack=5:release=120,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000"


def filtro_audio(gancho=None):
    if not gancho:
        return f"[0:a]{AUDIO}[a]"
    return f"[0:a]asetpts=PTS-STARTPTS[ga];[1:a]asetpts=PTS-STARTPTS[ra];[ga][ra]concat=n=2:v=0:a=1,{AUDIO}[a]"


def entradas(gancho=None):
    """As entradas do ffmpeg: com gancho, o trecho entra 2 vezes (a 1ª já cortada no clímax)."""
    if not gancho:
        return ["-i", "trecho.mp4"]
    return ["-ss", f"{gancho[0]:.3f}", "-t", f"{gancho[1] - gancho[0]:.3f}", "-i", "trecho.mp4", "-i", "trecho.mp4"]


def frases_traduzidas(m, s, dur):
    """O campo "legendas" do momento ([{inicio, texto}] em PT-BR, tempo da live) em frases com início/fim no corte.
    None quando o momento não é legendado (live em PT-BR: legenda palavra por palavra)."""
    leg = m.get("legendas")
    if not isinstance(leg, list) or not leg:
        return None
    itens = []
    for f in leg:
        try:
            a, t = segundos(f.get("inicio")) - s, str(f.get("texto") or "").strip()
        except (TypeError, ValueError, AttributeError):
            continue
        if t and -1 < a < dur:
            itens.append((max(0.0, a), t))
    itens.sort()
    # cada frase fica até a próxima começar (nunca duas juntas na tela) e no máximo 4 s
    saida = []
    for k, (a, t) in enumerate(itens):
        fim = min(dur, a + 4.0, itens[k + 1][0] if k + 1 < len(itens) else dur)
        saida.append((a, max(fim, a + 0.4), t))
    return saida


def momentos_fortes(pasta, s, e, dur):
    """Pelos picos de volume da live: o gancho (1,5 s do maior grito, que abre o vídeo) e os trechos de zoom."""
    vol = [(seg - s, exc) for seg, exc in ler_json(pasta / "volume.json", []) if s <= seg < e]
    fortes = [(r, x) for r, x in vol if 3 <= r <= dur - 1 and x >= 10]
    gancho = None
    if fortes:  # só quando o pico não está já no começo do corte
        p = max(fortes, key=lambda rx: rx[1])[0] + 0.5
        gancho = (max(0.0, p - 0.9), min(dur, p + 0.6))
    zooms = []
    for r, x in sorted(vol):
        if x < 12:
            continue
        if zooms and r - zooms[-1][1] <= 1:
            zooms[-1][1] = r + 1
        else:
            zooms.append([r, r + 1])
    zooms = [(a, min(b, dur)) for a, b in zooms if min(b, dur) - a >= 0.6][:5]
    return gancho, zooms


# ================================================================ legenda
def _ass_tempo(t):
    t = max(0.0, t)
    return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"


def _limpo(txt):
    return txt.replace("{", "(").replace("}", ")").replace("\\", "/").strip()


def audio_16k(arquivo):
    """O ffmpeg lê o áudio (não depende do leitor do faster-whisper, que quebra entre versões)."""
    import numpy as np
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(arquivo), "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
                       capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.int16).astype(np.float32) / 32768


def palavras_do_trecho(video, idioma, modelo="small"):
    from faster_whisper import WhisperModel
    m = WhisperModel(modelo, device="cpu", compute_type="int8")
    segs, _ = m.transcribe(audio_16k(video), language=idioma, word_timestamps=True, vad_filter=True,
                           condition_on_previous_text=False)
    return [(w.start, w.end, w.word.strip()) for s in segs for w in (s.words or []) if w.word.strip()]


def escrever_ass(caminho, titulo, palavras, dur, com_camera, frases=None):
    """frases=[(inicio, fim, texto)]: legenda traduzida, uma frase inteira por vez (lives em inglês, legendado PT-BR)."""
    # título e legenda ficam fora do jogo (na faixa da câmera, ou no fundo desfocado) pra não tapar a ação
    # com câmera o título fica na divisória (não cobre rosto nem jogo) e a legenda logo acima dele
    y_titulo = CAM_H if com_camera else SEM_CAM_Y // 2 + 40
    y_leg = CAM_H - 150 if com_camera else SEM_CAM_Y + SEM_CAM_H + 110
    linhas = [
        "[Script Info]", "ScriptType: v4.00+", f"PlayResX: {L}", f"PlayResY: {A}", "WrapStyle: 0", "",
        "[V4+ Styles]",
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, "
        "Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, "
        "MarginL, MarginR, MarginV, Encoding",
        # título: caixa escura translúcida; legenda: branca com contorno fino e sombra suave (cores &HAABBGGRR)
        "Style: Gancho,Montserrat ExtraBold,54,&H00FFFFFF,&H00FFFFFF,&H40140A14,&H00000000,0,0,0,0,100,100,1,0,3,20,0,5,70,70,0,1",
        "Style: Leg,Montserrat ExtraBold,84,&H00FFFFFF,&H00FFFFFF,&H00140A14,&H96000000,0,0,0,0,100,100,1,0,1,5,4,5,50,50,0,1",
        "", "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
        f"Dialogue: 1,{_ass_tempo(0)},{_ass_tempo(dur)},Gancho,,0,0,0,,{{\\pos(540,{y_titulo})}}{_limpo(titulo).upper()}",
    ]
    for a, b, texto in frases or []:  # frase traduzida inteira, menor, quebrando em até 2 linhas
        linhas.append(f"Dialogue: 0,{_ass_tempo(a)},{_ass_tempo(b)},Leg,,0,0,0,,"
                      f"{{\\pos(540,{y_leg})\\fs60\\q0}}{_limpo(texto)}")
    grupos = [] if frases is not None else [palavras[i:i + 3] for i in range(0, len(palavras), 3)]
    for g, grupo in enumerate(grupos):
        prox = grupos[g + 1][0][0] if g + 1 < len(grupos) else dur
        for k, (s, e, _) in enumerate(grupo):
            fim = grupo[k + 1][0] if k + 1 < len(grupo) else (prox if prox - e < 0.6 else e + 0.25)
            # palavra falada em rosa Vice City (#FF4FA8); o grupo entra com um "pop" leve só na 1ª palavra
            txt = " ".join(("{\\c&HA84FFF&}" if j == k else "{\\c&HFFFFFF&}") + _limpo(w).upper()
                           for j, (_, _, w) in enumerate(grupo))
            pop = "\\fscx92\\fscy92\\t(0,90,\\fscx100\\fscy100)" if k == 0 else ""
            linhas.append(f"Dialogue: 0,{_ass_tempo(s)},{_ass_tempo(fim)},Leg,,0,0,0,,{{\\pos(540,{y_leg}){pop}}}{txt}")
    Path(caminho).write_text("\n".join(linhas) + "\n", encoding="utf-8")


# ================================================================ baixar só o pedaço
FORMATO = "bv*[height<=1080][vcodec^=avc1]+ba[ext=m4a]/bv*[height<=1080]+ba/b[height<=1080]/b"


def tem_video(arq):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-count_packets", "-show_entries",
                        "stream=nb_read_packets", "-of", "csv=p=0", str(arq)], capture_output=True, text=True)
    return r.stdout.strip().isdigit() and int(r.stdout.strip()) > 10


def baixar_trecho(pasta, url, s, e, destino):
    """Baixa só os segundos do corte. 1º jeito: o baixador pede só o pedaço. 2º jeito: o ffmpeg pula direto pro
    minuto certo no link do vídeo. Nunca baixa a live inteira (uma live de 10 h teria dezenas de GB)."""
    print("      baixando só esse pedaço do vídeo…", flush=True)
    try:
        rodar(ytdlp() + ["-f", FORMATO, "--no-playlist", "--no-warnings", "-q", "--download-sections",
                         f"*{s:.2f}-{e:.2f}", "--force-keyframes-at-cuts", "--merge-output-format", "mp4",
                         "-o", str(destino), url], timeout=1800)
    except (subprocess.CalledProcessError, subprocess.TimeoutExpired):
        pass
    if destino.exists() and tem_video(destino):
        return
    destino.unlink(missing_ok=True)
    print("      tentando de outro jeito (pulando direto pro minuto do corte)…", flush=True)
    r = subprocess.run(ytdlp() + ["-f", FORMATO, "-g", "--no-playlist", "--no-warnings", url],
                       capture_output=True, text=True)
    links = [l for l in r.stdout.split() if l.startswith("http")]
    if links:
        entrada = []
        for l in links[:2]:
            entrada += ["-ss", f"{s:.2f}", "-i", l]
        mapa = ["-map", "0:v:0", "-map", f"{len(links[:2]) - 1}:a:0?"]
        try:
            rodar(["ffmpeg", "-y", "-loglevel", "error", *entrada, "-t", f"{e - s:.2f}", *mapa,
                   "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-c:a", "aac", "-b:a", "192k", destino],
                  timeout=1800)
        except (subprocess.CalledProcessError, subprocess.TimeoutExpired):
            pass
    if destino.exists() and tem_video(destino):
        return
    destino.unlink(missing_ok=True)
    raise SystemExit("NÃO CONSEGUI BAIXAR esse pedaço do vídeo. Rode 'instalar' (atualiza o baixador) e depois "
                     "'fazer' de novo: os cortes que já ficaram prontos não são refeitos.")


# ================================================================ fazer
VISUAL = "v4"  # suba ao mudar o visual/qualidade: os cortes feitos com a versão antiga são refeitos sozinhos


def assinatura_do(m):
    return f"{m['_s']:.2f}-{m['_e']:.2f}-{m.get('titulo', '')}-{VISUAL}"


def faltam(pasta):
    """Quantos cortes escolhidos ainda não estão prontos com o visual atual."""
    escolhidos = ler_json(pasta / "escolhidos.json", {}).get("cortes") or []
    destino = CORTES / pasta.name
    n = 0
    for i, m in enumerate(escolhidos, 1):
        if (pasta / f"corte_{i:02d}" / "no_youtube.txt").exists():
            continue  # já subiu e o arquivo foi apagado para liberar espaço: não remonta
        feito = pasta / f"corte_{i:02d}" / "feito.txt"
        ok = (destino / f"corte_{i:02d}.mp4").exists() and feito.exists()
        n += not (ok and feito.read_text(encoding="utf-8") == assinatura_do(m))
    return n


def fazer(pasta, modelo_legenda="small"):
    info = ler_json(pasta / "info.json", {})
    escolhidos = ler_json(pasta / "escolhidos.json", {}).get("cortes")
    if not escolhidos:
        raise SystemExit("Nenhum corte escolhido ainda. Rode antes: clip.py escolher " + pasta.name)
    idioma = ler_json(pasta / "transcricao.json", {}).get("idioma")
    destino = CORTES / pasta.name
    destino.mkdir(parents=True, exist_ok=True)
    feitos = []
    for i, m in enumerate(escolhidos, 1):
        s, e = m["_s"], m["_e"]
        print(f"\n[4/4] Corte {i}/{len(escolhidos)}: {m.get('titulo', '')}  ({hms(s)}–{hms(e)})", flush=True)
        tdir = pasta / f"corte_{i:02d}"
        tdir.mkdir(exist_ok=True)
        saida = destino / f"corte_{i:02d}.mp4"
        if (tdir / "no_youtube.txt").exists():
            print("      já está no YouTube (arquivo apagado para liberar espaço)", flush=True)
            feitos.append(saida)
            continue
        assinatura = assinatura_do(m)
        if saida.exists() and (tdir / "feito.txt").exists() and (tdir / "feito.txt").read_text(encoding="utf-8") == assinatura:
            print("      já estava pronto", flush=True)
            feitos.append(saida)
            continue
        trecho = tdir / "trecho.mp4"
        if (tdir / "de.txt").exists() and (tdir / "de.txt").read_text() != f"{s:.2f}-{e:.2f}":
            trecho.unlink(missing_ok=True)  # o momento mudou: baixa o pedaço novo
        if trecho.exists() and not tem_video(trecho):
            trecho.unlink()
        if not trecho.exists():
            baixar_trecho(pasta, info["url"], s, e, trecho)
            (tdir / "de.txt").write_text(f"{s:.2f}-{e:.2f}")
        dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of",
                                    "csv=p=0", str(trecho)], capture_output=True, text=True).stdout.strip())
        print("      procurando a câmera do streamer…")
        W, H, rosto = achar_camera(trecho)
        print("      câmera do streamer achada: câmera em cima, jogo embaixo" if rosto is not None
              else "      sem caixinha de câmera: imagem inteira no meio com fundo desfocado", flush=True)
        frases = frases_traduzidas(m, s, dur)
        if frases is not None:  # live em inglês: legenda em PT-BR por frase (a tradução veio do Claude)
            print("      legenda traduzida (PT-BR) por frase…")
            palavras = []
        else:
            print("      legenda palavra por palavra…")
            palavras = palavras_do_trecho(trecho, idioma, modelo_legenda)
        gancho, zooms = momentos_fortes(pasta, s, e, dur)
        if gancho and dur + (gancho[1] - gancho[0]) > 60:
            gancho = None  # com o gancho passaria de 60 s (limite do Short na nossa validação)
        G = gancho[1] - gancho[0] if gancho else 0.0
        if gancho:  # o clímax abre o vídeo: as palavras dele aparecem no começo e o resto anda G segundos
            print(f"      gancho: abre com o pico de {hms(s + gancho[0])} ({G:.1f} s)", flush=True)
            palavras = ([(a - gancho[0], b - gancho[0], w) for a, b, w in palavras if gancho[0] <= a < gancho[1]]
                        + [(a + G, b + G, w) for a, b, w in palavras])
            if frases is not None:
                frases = ([(max(a, gancho[0]) - gancho[0], min(b, gancho[1]) - gancho[0], t) for a, b, t in frases
                           if a < gancho[1] and b > gancho[0]] + [(a + G, b + G, t) for a, b, t in frases])
        zoom = _bump(([(0.1, G)] if gancho else []) + [(a + G, b + G) for a, b in zooms])
        escrever_ass(tdir / "legenda.ass", m.get("titulo", ""), palavras, dur + G, rosto is not None, frases)
        (tdir / "fontes").mkdir(exist_ok=True)
        for fonte in FONTES.glob("*.ttf"):
            shutil.copy(fonte, tdir / "fontes" / fonte.name)
        rodar(["ffmpeg", "-y", "-loglevel", "error", *entradas(gancho), "-filter_complex",
               filtro(W, H, rosto, zoom, gancho) + ";" + filtro_audio(gancho),
               # mantém os fps da live (60 quando ela é 60) e qualidade alta: TikTok/Shorts recomprimem depois
               "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "medium",
               "-profile:v", "high", "-crf", "16", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
               str(saida.with_suffix(".parcial.mp4").resolve())], cwd=tdir)
        # só vira corte_XX.mp4 quando termina: PC desligado no meio não deixa vídeo quebrado na pasta
        saida.with_suffix(".parcial.mp4").replace(saida)
        post = (f"{m.get('titulo', '')}\n\n{m.get('post', '').strip()}\n\n"
                f"Corte da live de {info.get('uploader') or info.get('channel')}: {info.get('webpage_url') or info['url']}\n")
        saida.with_suffix(".txt").write_text(post, encoding="utf-8")
        (tdir / "feito.txt").write_text(assinatura, encoding="utf-8")
        feitos.append(saida)
        print(f"      PRONTO: {saida}", flush=True)
    for velho in destino.glob("corte_*.*"):  # escolheu menos cortes que da última vez: tira os que sobraram
        if velho.stem not in {f.stem for f in feitos}:
            velho.unlink(missing_ok=True)
    print(f"\n{len(feitos)} cortes prontos pra postar em {destino}")
    return feitos
