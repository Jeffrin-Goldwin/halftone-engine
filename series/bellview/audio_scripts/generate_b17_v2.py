# Generate ONLY the single new narrated dilemma WAV (b17.wav) for Bellview Night 1 v2
# Reuses locked narrator profile; writes into versioned audio/generated/night-01-v2/ (never overwrites v1!)
import hashlib, json
from datetime import datetime, timezone
from pathlib import Path
import soundfile as sf
import torch

LOCK_PATH = Path(r"c:\Users\jeffc\Documents\Projects\VideoGen\Scripts\episodes\bellview-night-01\script.v2.lock.json")
PROFILE_DIR = Path(r"c:\Users\jeffc\Documents\Projects\VideoGen\Trial\Platform Zero\audio\voice-profiles\narrator")
OUT_DIR = Path(r"c:\Users\jeffc\Documents\Projects\VideoGen\Trial\Bellview\audio\generated\night-01-v2\narrator")
OUT_WAV = OUT_DIR / "b17.wav"
LOG_OUT = OUT_DIR.parent / "generation_log_v2.json"

def main():
    lock_doc = json.loads(LOCK_PATH.read_text(encoding="utf-8"))
    b17 = next(b for b in lock_doc["beats"] if b["id"] == "b17")
    text = b17.get("ttsText") or b17["text"]
    from qwen_tts import Qwen3TTSModel
    snaps_dir = Path.home() / ".cache" / "huggingface" / "hub" / "models--Qwen--Qwen3-TTS-12Hz-1.7B-Base" / "snapshots"
    snaps = [p for p in snaps_dir.iterdir() if p.is_dir() and (p / "config.json").exists()]
    model_source = str(sorted(snaps, key=lambda p: p.stat().st_mtime, reverse=True)[0])
    device = "cuda:0" if torch.cuda.is_available() else "cpu"
    dtype = torch.bfloat16 if device == "cuda:0" else torch.float32
    print(f"Loading {model_source} on {device}...")
    model = Qwen3TTSModel.from_pretrained(model_source, device_map=device, dtype=dtype)
    rw = PROFILE_DIR / "reference.wav"
    rt = (PROFILE_DIR / "reference.txt").read_text(encoding="utf-8").strip()
    prompt = model.create_voice_clone_prompt(ref_audio=str(rw), ref_text=rt, x_vector_only_mode=False)
    torch.manual_seed(6217)
    if device == "cuda:0": torch.cuda.manual_seed_all(6217)
    wavs, sr = model.generate_voice_clone(text=text, language="English", voice_clone_prompt=prompt)
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    sf.write(str(OUT_WAV), wavs[0], sr)
    dur = round(len(wavs[0]) / float(sr), 3)
    log = {"b17": {"character": "narrator", "duration_s": dur, "sample_rate": sr, "text": text, "output": str(OUT_WAV), "ref_sha256": hashlib.sha256(rw.read_bytes()).hexdigest()[:12], "timestamp": datetime.now(timezone.utc).isoformat()}}
    LOG_OUT.write_text(json.dumps(log, indent=2) + "\n", encoding="utf-8")
    print(f"DONE b17.wav: {dur:.3f}s -> {OUT_WAV}")

if __name__ == "__main__":
    main()
