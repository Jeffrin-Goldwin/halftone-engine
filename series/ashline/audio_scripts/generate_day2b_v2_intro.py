# Generate single local Qwen3-TTS narrator intro sting for ASHLINE Day 2B v2 ("Majority picked B. You kept it bolted.")
# Uses EXACT locked narrator voice reference (f0558d5b5b11) — 0 ElevenLabs credits!
import hashlib
import json
from pathlib import Path
import soundfile as sf
import torch

REPO_ROOT = Path(r"c:\Users\jeffc\Documents\Projects\VideoGen\halftone-engine")
NARRATOR_PROFILE = Path(r"c:\Users\jeffc\Documents\Projects\VideoGen\Trial\Platform Zero\audio\voice-profiles\narrator")
BASE_MODEL = "Qwen/Qwen3-TTS-12Hz-1.7B-Base"


def resolve_local_snapshot(hf_repo: str) -> str:
    slug = "models--" + hf_repo.replace("/", "--")
    snaps_dir = Path.home() / ".cache" / "huggingface" / "hub" / slug / "snapshots"
    if snaps_dir.exists():
        snaps = [p for p in snaps_dir.iterdir() if p.is_dir() and (p / "config.json").exists()]
        if snaps:
            return str(sorted(snaps, key=lambda p: p.stat().st_mtime, reverse=True)[0])
    return hf_repo


def sha12(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()[:12]


def main():
    from qwen_tts import Qwen3TTSModel

    device = "cuda:0" if torch.cuda.is_available() else "cpu"
    dtype = torch.bfloat16 if device == "cuda:0" else torch.float32
    base_src = resolve_local_snapshot(BASE_MODEL)
    print(f"Loading Base {base_src} on {device}...")
    model = Qwen3TTSModel.from_pretrained(base_src, device_map=device, dtype=dtype)

    rw = NARRATOR_PROFILE / "reference.wav"
    rt = (NARRATOR_PROFILE / "reference.txt").read_text(encoding="utf-8").strip()
    ref_hash = sha12(rw)
    print(f"Narrator ref SHA-256: {ref_hash}")
    prompt = model.create_voice_clone_prompt(ref_audio=str(rw), ref_text=rt, x_vector_only_mode=False)

    out_dir = REPO_ROOT / "series" / "ashline" / "audio" / "generated" / "day-02b-v2" / "narrator"
    out_dir.mkdir(parents=True, exist_ok=True)

    text = "Majority picked B. You kept it bolted."
    # Generate 2 takes so we pick the crispest, most grounded one (matching b01 tone!)
    log = {}
    for take, seed, temp in [("t1", 2100, 0.72), ("t2", 2131, 0.78)]:
        torch.manual_seed(seed)
        if torch.cuda.is_available():
            torch.cuda.manual_seed_all(seed)
        wavs, sr = model.generate_voice_clone(
            text=text,
            language="English",
            voice_clone_prompt=prompt,
            temperature=temp,
            top_p=0.92,
            repetition_penalty=1.06,
        )
        out_path = out_dir / f"b00_vote_{take}.wav"
        sf.write(str(out_path), wavs[0], sr)
        dur = round(len(wavs[0]) / float(sr), 3)
        log[f"b00_vote_{take}"] = {
            "ref_sha256": ref_hash,
            "seed": seed,
            "temp": temp,
            "dur_s": dur,
            "sr": sr,
            "text": text,
        }
        print(f"  [day-02b-v2] b00_vote_{take}: {dur:.2f}s (seed={seed}, temp={temp})")

    (out_dir.parent / "narrator_intro_log.json").write_text(json.dumps(log, indent=2) + "\n", encoding="utf-8")
    print("DONE! Narrator intro sting takes generated!")


if __name__ == "__main__":
    main()
