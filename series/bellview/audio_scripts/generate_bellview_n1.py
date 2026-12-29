# Auto-generated from Scripts/episodes/bellview-night-01/script.lock.json (SHA-256: 84c6ec508e22)
# Uses local cached Qwen/Qwen3-TTS-12Hz-1.7B-Base on RTX 5060 CUDA 12.8 — 100% offline!
import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path
import soundfile as sf
import torch

LOCK_PATH = Path(r"c:\Users\jeffc\Documents\Projects\VideoGen\Scripts\episodes\bellview-night-01\script.lock.json")
PROFILE_DIR = Path(r"c:\Users\jeffc\Documents\Projects\VideoGen\Trial\Platform Zero\audio\voice-profiles")
OUT_ROOT = Path(r"c:\Users\jeffc\Documents\Projects\VideoGen\Trial\Bellview\audio\generated\night-01")
MANIFEST_OUT = Path(r"c:\Users\jeffc\Documents\Projects\VideoGen\Trial\Bellview\audio\manifests\bellview-night-01.json")
BASE_MODEL = "Qwen/Qwen3-TTS-12Hz-1.7B-Base"


def sha12(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()[:12]


def main():
    lock_doc = json.loads(LOCK_PATH.read_text(encoding="utf-8"))
    spoken = [b for b in lock_doc["beats"] if b["speaker"] not in ("silence", "ui")]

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

    profile_map = {"narrator": "narrator", "voice_407": "mr-rook"}
    prompts = {}
    ref_hashes = {}
    for ch in ("narrator", "mr-rook"):
        rdir = PROFILE_DIR / ch
        rw = rdir / "reference.wav"
        rt = (rdir / "reference.txt").read_text(encoding="utf-8").strip()
        ref_hashes[ch] = sha12(rw)
        prompts[ch] = model.create_voice_clone_prompt(ref_audio=str(rw), ref_text=rt, x_vector_only_mode=False)
        print(f"Loaded profile: {ch} ({ref_hashes[ch]})")

    OUT_ROOT.mkdir(parents=True, exist_ok=True)
    log_path = OUT_ROOT / "generation_log.json"
    log = json.loads(log_path.read_text(encoding="utf-8")) if log_path.exists() else {}

    dialogue = []
    for i, b in enumerate(spoken):
        prof = profile_map[b["speaker"]]
        text = b.get("ttsText") or b["text"]
        out_rel = f"{prof}/{b['id']}.wav"
        out_path = OUT_ROOT / out_rel
        out_path.parent.mkdir(parents=True, exist_ok=True)

        if out_path.exists() and b["id"] in log:
            dur = log[b["id"]]["duration_s"]
            print(f"  [skip] {b['id']} ({dur:.2f}s)")
        else:
            seed = 6100 + i
            torch.manual_seed(seed)
            if device == "cuda:0":
                torch.cuda.manual_seed_all(seed)
            wavs, sr = model.generate_voice_clone(
                text=text,
                language="English",
                voice_clone_prompt=prompts[prof],
            )
            sf.write(str(out_path), wavs[0], sr)
            dur = round(len(wavs[0]) / float(sr), 3)
            log[b["id"]] = {
                "character": prof,
                "speaker": b["speaker"],
                "model": BASE_MODEL,
                "ref_sha256": ref_hashes[prof],
                "seed": seed,
                "duration_s": dur,
                "sample_rate": sr,
                "text": text,
                "output": out_rel,
                "timestamp": datetime.now(timezone.utc).isoformat(),
            }
            print(f"  [{i+1}/{len(spoken)}] {b['id']} ({prof}): {dur:.2f}s")
            log_path.write_text(json.dumps(log, indent=2) + "\n", encoding="utf-8")

        dialogue.append({
            "id": b["id"],
            "speaker": b["speaker"],
            "character": prof,
            "raw_s": dur,
            "fx": "intercom" if b["speaker"] == "voice_407" else "none",
            "file": out_rel,
            "text": text,
            "pauseAfterSec": b.get("pauseAfterSec", 0.4),
        })

    manifest = {
        "episode": "bellview-night-01",
        "lockSha256": lock_doc["lock"]["sha256"],
        "narrator_atempo": 1.24,
        "dialogue": dialogue,
    }
    MANIFEST_OUT.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST_OUT.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(f"DONE! 16 WAVs + manifest -> {MANIFEST_OUT}")


if __name__ == "__main__":
    main()
