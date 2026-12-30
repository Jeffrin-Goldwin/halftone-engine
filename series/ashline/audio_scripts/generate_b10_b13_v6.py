# Generate expressive Option C narrator takes for ASHLINE Day 1 v6 (b10 + b13)
# Uses EXACT original locked narrator voice reference (f0558d5b5b11) — 0 ElevenLabs credits!
# Outputs auditions into series/ashline/audio/generated/day-01-v6/auditions/
import hashlib
import json
from pathlib import Path
import soundfile as sf
import torch

REPO_ROOT = Path(r"c:\Users\jeffc\Documents\Projects\VideoGen\halftone-engine")
NARRATOR_PROFILE = Path(r"c:\Users\jeffc\Documents\Projects\VideoGen\Trial\Platform Zero\audio\voice-profiles\narrator")
OUT_DIR = REPO_ROOT / "series" / "ashline" / "audio" / "generated" / "day-01-v6" / "auditions"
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

    OUT_DIR.mkdir(parents=True, exist_ok=True)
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

    b10_candidates = [
        ("b10_t1", 8101, 0.86, 0.94, "You lift the binoculars. Wait... condemned since ninety-eight? Then who the hell called?"),
        ("b10_t2", 8204, 0.92, 0.95, "You lift the binoculars. Wait... condemned since ninety-eight? Then who the hell called?"),
        ("b10_t3", 8309, 0.96, 0.95, "You lift the binoculars. Wait... condemned since ninety-eight?! Then who the hell called?"),
        ("b10_t4", 8417, 0.90, 0.94, "You lift the binoculars. Wait... condemned since ninety-eight? ...Then who the hell called?"),
        ("b10_t5", 8523, 0.98, 0.96, "You lift the binoculars. Wait— condemned since ninety-eight? Then who the hell called?"),
        ("b10_t6", 8631, 0.94, 0.95, "You lift the binoculars. Wait— condemned since ninety-eight?! Then who the hell called?"),
    ]
    b13_candidates = [
        ("b13_t1", 9101, 0.78, 0.92, "Nothing's lived in that cab for decades. You have one flare left. And someone's coughing under your floor."),
        ("b13_t2", 9207, 0.82, 0.92, "Nothing's lived in that cab for decades. You have one flare left. And someone's coughing under your floor."),
        ("b13_t3", 9315, 0.85, 0.94, "Nothing's lived in that cab for decades. You have one flare left. ...And someone's coughing under your floor."),
    ]

    meta = {"ref_sha256": ref_hash, "takes": []}
    for name, seed, temp, top_p, text in b10_candidates + b13_candidates:
        torch.manual_seed(seed)
        if torch.cuda.is_available():
            torch.cuda.manual_seed_all(seed)
        wavs, sr = model.generate_voice_clone(
            text=text,
            language="English",
            voice_clone_prompt=prompt,
            temperature=temp,
            top_p=top_p,
            repetition_penalty=1.06,
        )
        out_path = OUT_DIR / f"{name}.wav"
        sf.write(str(out_path), wavs[0], sr)
        dur = round(len(wavs[0]) / float(sr), 3)
        meta["takes"].append({"name": name, "seed": seed, "temp": temp, "dur_s": dur, "sr": sr, "text": text})
        print(f"  {name}: {dur:.2f}s (seed={seed}, temp={temp})")

    (OUT_DIR / "auditions_meta.json").write_text(json.dumps(meta, indent=2) + "\n", encoding="utf-8")
    print(f"DONE! Saved {len(meta['takes'])} auditions -> {OUT_DIR}")


if __name__ == "__main__":
    main()
