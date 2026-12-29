# GPU Qwen3-TTS Voice Generator for Platform Zero Night 3 ("The Passenger List")
# Uses permanent LOCKED voice profiles: narrator/reference.wav & little-girl/reference.wav
# Measures exact WAV durations and saves generation_log.json for frame-accurate timeline build!
import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path
import soundfile as sf
import torch

ROOT = Path(r"c:\Users\jeffc\Documents\Projects\VideoGen\Trial\Platform Zero")
MANIFEST_PATH = ROOT / "audio" / "manifests" / "night-03.json"
PROFILE_DIR = ROOT / "audio" / "voice-profiles"
OUT_ROOT = ROOT / "audio" / "generated" / "night-03"
BASE_MODEL = "Qwen/Qwen3-TTS-12Hz-1.7B-Base"


def sha12(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()[:12]


def main():
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    from qwen_tts import Qwen3TTSModel

    model_source = BASE_MODEL
    snaps_dir = Path.home() / ".cache" / "huggingface" / "hub" / "models--Qwen--Qwen3-TTS-12Hz-1.7B-Base" / "snapshots"
    if snaps_dir.exists():
        snaps = [p for p in snaps_dir.iterdir() if p.is_dir() and (p / "config.json").exists()]
        if snaps:
            model_source = str(sorted(snaps, key=lambda p: p.stat().st_mtime, reverse=True)[0])

    device = "cuda:0" if torch.cuda.is_available() else "cpu"
    dtype = torch.bfloat16 if device == "cuda:0" else torch.float32
    print(f"Loading {model_source} on {device} ({dtype})...")
    model = Qwen3TTSModel.from_pretrained(model_source, device_map=device, dtype=dtype)

    prompts = {}
    ref_hashes = {}
    for ch in ("narrator", "little-girl"):
        rdir = PROFILE_DIR / ch
        rw = rdir / "reference.wav"
        rt = (rdir / "reference.txt").read_text(encoding="utf-8").strip()
        ref_hashes[ch] = sha12(rw)
        prompts[ch] = model.create_voice_clone_prompt(ref_audio=str(rw), ref_text=rt, x_vector_only_mode=False)
        print(f"Loaded locked profile: {ch} ({ref_hashes[ch]})")

    OUT_ROOT.mkdir(parents=True, exist_ok=True)
    log_path = OUT_ROOT / "generation_log.json"
    log = json.loads(log_path.read_text(encoding="utf-8")) if log_path.exists() else {}

    for i, item in enumerate(manifest["dialogue"]):
        out_path = OUT_ROOT / item["output"]
        out_path.parent.mkdir(parents=True, exist_ok=True)
        if out_path.exists() and item["id"] in log:
            print(f"  [skip existing] {item['id']} ({log[item['id']]['duration_s']:.2f}s)")
            continue
        ch = item["character"]
        torch.manual_seed(4000 + i)
        if device == "cuda:0":
            torch.cuda.manual_seed_all(4000 + i)
        wavs, sr = model.generate_voice_clone(
            text=item["text"],
            language="English",
            voice_clone_prompt=prompts[ch],
        )
        sf.write(str(out_path), wavs[0], sr)
        dur = round(len(wavs[0]) / float(sr), 3)
        log[item["id"]] = {
            "character": ch,
            "model": BASE_MODEL,
            "ref_sha256": ref_hashes[ch],
            "seed": 4000 + i,
            "duration_s": dur,
            "sample_rate": sr,
            "emotion_note": item["emotion"],
            "delivery_note": item["delivery"],
            "text": item["text"],
            "output": item["output"],
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }
        print(f"  [{i+1}/{len(manifest['dialogue'])}] {item['id']} ({ch}): {dur:.2f}s")
        log_path.write_text(json.dumps(log, indent=2) + "\n", encoding="utf-8")

    print(f"ALL NIGHT 3 WAVs DONE! Log -> {log_path}")


if __name__ == "__main__":
    main()
