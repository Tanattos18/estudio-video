"""Trilha do time-lapse do prédio (ACE-Step 1.5, local e grátis). Uso: python -I sons/trilha.py
Instrumental cinematográfica que começa suave e cresce até o fim (prédio pronto)."""
import json, os, shutil, subprocess, tempfile
from pathlib import Path

AQUI = Path(__file__).resolve().parent
BASE = Path(os.environ.get("ESTUDIO_FERRAMENTAS", r"C:\estudio-video")) / "acestep"
pedido = {
    "synth_model": "acestep-v15-turbo-Q8_0.gguf",
    "caption": "epic cinematic orchestral build-up instrumental, starts soft with gentle piano and warm strings, slowly grows with pulsing strings, steady percussion and brass, inspiring triumphant climax at the end, documentary score, no vocals, no voice",
    "lyrics": "[instrumental]", "bpm": 96, "duration": 92, "keyscale": "D major", "timesignature": "4",
    "vocal_language": "pt", "seed": 42, "inference_steps": 8, "guidance_scale": 1.0, "shift": 3.0, "output_format": "mp3", "mp3_bitrate": 192,
}
with tempfile.TemporaryDirectory(dir=r"C:\estudio-video") as d:
    (Path(d) / "trilha.json").write_text(json.dumps(pedido), encoding="utf-8")
    subprocess.run([str(BASE / "build" / "ace-synth.exe"), "--models", str(BASE / "models"), "--request", "trilha.json", "--device", "CPU"], cwd=d, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    shutil.copy(Path(d) / "trilha0.mp3", AQUI.parent / "public" / "trilha.mp3")  # direto onde o vídeo usa
print("trilha pronta")
