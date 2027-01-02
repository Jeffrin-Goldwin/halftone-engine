# Regenerate ONLY b01 & b04 canon-fixed lines locally via Qwen3-TTS (f0558d5b5b11, $0 ElevenLabs!)
# Preserves original v1 takes in narrator_v1_backup/ — never overwrites approved audio blindly.
import hashlib
import json
import shutil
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
    model = Qwen3TTSModel.from_pretrained(resolve_local_snapshot(BASE_MODEL), device_map=device, dtype=dtype)

    rw = NARRATOR_PROFILE / "reference.wav"
    rt = (NARRATOR_PROFILE / "reference.txt").read_text(encoding="utf-8").strip()
    ref_hash = sha12(rw)
    prompt = model.create_voice_clone_prompt(ref_audio=str(rw), ref_text=rt, x_vector_only_mode=False)

    out_dir = REPO_ROOT / "series" / "ashline" / "audio" / "generated" / "day-03" / "narrator"
    bak_dir = out_dir.parent / "narrator_v1_backup"
    bak_dir.mkdir(parents=True, exist_ok=True)
    for k in ("b01.wav", "b04.wav"):
        src = out_dir / k
        dst = bak_dir / k
        if src.exists() and not dst.exists():
            shutil.copy2(src, dst)

    lock = json.loads((REPO_ROOT / "series/ashline/scripts/day-03/script.lock.json").read_text(encoding="utf-8"))
    target_ids = {"b01", "b04"}
    for i, b in enumerate(lock["beats"]):
        if b["id"] not in target_ids:
            continue
        text = b.get("ttsText") or b["text"]
        seed = 3400 + i * 29
        temp = 0.84 if b["id"] == "b01" else 0.78
        torch.manual_seed(seed)
        if torch.cuda.is_available():
            torch.cuda.manual_seed_all(seed)
        wavs, sr = model.generate_voice_clone(
            text=text, language="English", voice_clone_prompt=prompt,
            temperature=temp, top_p=0.92, repetition_penalty=1.06,
        )
        sf.write(str(out_dir / f"{b['id']}.wav"), wavs[0], sr)
        print(f"  [day-03-r2] {b['id']}: {len(wavs[0])/float(sr):.2f}s (ref={ref_hash}, seed={seed}) -> {text}")
    print("DONE! Canon-fixed b01 & b04 regenerated.")


if __name__ == "__main__":
    main()
