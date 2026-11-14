"""Trilha ambiente instrumental com o ACE-Step (local, sem conta). Uso: python -I sons/trilha.py"""
import json, os, shutil, subprocess, tempfile
from pathlib import Path

AQUI = Path(__file__).resolve().parent.parent
BASE = Path(os.environ.get("ESTUDIO_FERRAMENTAS", r"C:\estudio-video")) / "acestep"
pedido = {
    "synth_model": "acestep-v15-turbo-Q8_0.gguf",
    "caption": "soft curious ambient instrumental, warm felt piano, light pizzicato strings, gentle glockenspiel, storytelling underscore, calm, slightly melancholic, no drums, no explosions, no vocals",
    "lyrics": "[instrumental]", "bpm": 88, "duration": 66, "keyscale": "D major", "timesignature": "4",
    "vocal_language": "pt", "seed": 11, "inference_steps": 8, "guidance_scale": 1.0, "shift": 3.0, "output_format": "mp3", "mp3_bitrate": 192,
}
with tempfile.TemporaryDirectory(dir=r"C:\estudio-video") as d:
    (Path(d) / "trilha.json").write_text(json.dumps(pedido), encoding="utf-8")
    subprocess.run([str(BASE / "build" / "ace-synth.exe"), "--models", str(BASE / "models"), "--request", "trilha.json", "--device", "CPU"], cwd=d, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    shutil.copy(Path(d) / "trilha0.mp3", AQUI / "public" / "trilha.mp3")
print("trilha pronta")
