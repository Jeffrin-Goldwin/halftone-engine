# Non-destructive Qwen3-TTS Retake Generator for Platform Zero Night 01 v3.1
# Generates ONLY the new retake WAV(s) into audio/generated/night-01-v3.1/
# NEVER overwrites audio/generated/night-01/*.wav!
# Usage:
#   python generate_v31_retakes.py                 # generates ONLY p1 nar-020_v31.wav (~20s on GPU!)
#   python generate_v31_retakes.py --all           # generates all 5 optional retakes
import argparse
import hashlib
import json
import os
from datetime import datetime, timezone
from pathlib import Path
import soundfile as sf
import torch

ROOT = Path(r"c:\Users\jeffc\Documents\Projects\VideoGen\Trial\Platform Zero")
MANIFEST_PATH = ROOT / "audio" / "manifests" / "night-01-v3.1-retakes.json"
PROFILE_DIR = ROOT / "audio" / "voice-profiles"
OUT_ROOT = ROOT / "audio" / "generated" / "night-01-v3.1"
BASE_MODEL = "Qwen/Qwen3-TTS-12Hz-1.7B-Base"


def sha12(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()[:12]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--all", action="store_true", help="Generate all 5 retakes instead of only p1 nar-020")
    args = parser.parse_args()

    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    targets = manifest["retakes"] if args.all else [r for r in manifest["retakes"] if r["id"] == "nar-020"]

    from qwen_tts import Qwen3TTSModel

    # Prefer local cached snapshot path to avoid unnecessary HF Hub API calls (fix_mistral_regex check)
    model_source = BASE_MODEL
    cache_snaps = Path.home() / ".cache" / "huggingface" / "hub" / "models--Qwen--Qwen3-TTS-12Hz-1.7B-Base" / "snapshots"
    if cache_snaps.exists():
        snaps = [p for p in cache_snaps.iterdir() if p.is_dir() and (p / "config.json").exists()]
        if snaps:
            model_source = str(sorted(snaps, key=lambda p: p.stat().st_mtime, reverse=True)[0])

    device = "cuda:0" if torch.cuda.is_available() else "cpu"
    dtype = torch.bfloat16 if device == "cuda:0" else torch.float32
    print(f"Loading {model_source} on {device} ({dtype})...")
    model = Qwen3TTSModel.from_pretrained(model_source, device_map=device, dtype=dtype)

    ref_dir = PROFILE_DIR / "narrator"
    ref_wav = ref_dir / "reference.wav"
    ref_txt = (ref_dir / "reference.txt").read_text(encoding="utf-8").strip()
    ref_hash = sha12(ref_wav)
    prompt = model.create_voice_clone_prompt(
        ref_audio=str(ref_wav),
        ref_text=ref_txt,
        x_vector_only_mode=False,
    )

    OUT_ROOT.mkdir(parents=True, exist_ok=True)
    log_path = OUT_ROOT / "generation_log_v31.json"
    log = json.loads(log_path.read_text(encoding="utf-8")) if log_path.exists() else {}

    for item in targets:
        out_path = ROOT / item["retake_asset"].replace("Trial/Platform Zero/", "")
        out_path.parent.mkdir(parents=True, exist_ok=True)
        print(f"Generating {item['id']} -> {out_path}")
        torch.manual_seed(2046)
        wavs, sr = model.generate_voice_clone(
            text=item["text"],
            language="English",
            voice_clone_prompt=prompt,
        )
        sf.write(str(out_path), wavs[0], sr)
        dur = round(len(wavs[0]) / float(sr), 3)
        log[item["id"]] = {
            "character": item["character"],
            "model": BASE_MODEL,
            "ref_sha256": ref_hash,
            "duration_s": dur,
            "sample_rate": sr,
            "text": item["text"],
            "output": str(out_path),
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }
        print(f"  Saved {item['id']}: {dur:.2f}s @ {sr}Hz")

    log_path.write_text(json.dumps(log, indent=2) + "\n", encoding="utf-8")
    print(f"DONE! Log written -> {log_path}")


if __name__ == "__main__":
    main()
