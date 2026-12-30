# ASHLINE Day 1 v3 — User-locked original NARRATOR (f0558d5b5b11) + NEW natural human MARGO lines (b02, b07, b12)!
# Keeps v1 and v2 completely untouched. Outputs to series/ashline/audio/generated/day-01-v3/
import hashlib
import json
import shutil
from datetime import datetime, timezone
from pathlib import Path
import soundfile as sf
import torch

REPO_ROOT = Path(r"c:\Users\jeffc\Documents\Projects\VideoGen\halftone-engine")
LOCK_PATH = REPO_ROOT / "series" / "ashline" / "scripts" / "day-01" / "script.v2.lock.json"
V1_NARR_DIR = REPO_ROOT / "series" / "ashline" / "audio" / "generated" / "day-01" / "narrator"
MARGO_PROFILE = REPO_ROOT / "series" / "ashline" / "audio" / "voice-profiles" / "margo-v2"
OUT_ROOT = REPO_ROOT / "series" / "ashline" / "audio" / "generated" / "day-01-v3"
MANIFEST_OUT = REPO_ROOT / "series" / "ashline" / "audio" / "manifests" / "ashline-day-01-v3.json"
VD_MODEL = "Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign"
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
    lock_doc = json.loads(LOCK_PATH.read_text(encoding="utf-8"))
    spoken = [b for b in lock_doc["beats"] if b["speaker"] not in ("silence", "ui")]

    OUT_ROOT.mkdir(parents=True, exist_ok=True)
    (OUT_ROOT / "narrator").mkdir(parents=True, exist_ok=True)
    (OUT_ROOT / "margo").mkdir(parents=True, exist_ok=True)

    # Copy original locked NARRATOR WAVs untouched (user loves his tone!)
    v1_log = json.loads((V1_NARR_DIR.parent / "generation_log.json").read_text(encoding="utf-8"))
    log = {}
    for b in spoken:
        if b["speaker"] == "narrator":
            src = V1_NARR_DIR / f"{b['id']}.wav"
            dst = OUT_ROOT / "narrator" / f"{b['id']}.wav"
            shutil.copy2(src, dst)
            log[b["id"]] = v1_log[b["id"]]
            print(f"  [reused orig narrator] {b['id']}: {log[b['id']]['duration_s']:.2f}s")

    # Generate ONLY the 3 new natural human MARGO lines using margo-v2 profile
    # For b12 (urgent panic), add subtle directed emotion via Base cloning w/ higher warmth temperature
    from qwen_tts import Qwen3TTSModel

    device = "cuda:0" if torch.cuda.is_available() else "cpu"
    dtype = torch.bfloat16 if device == "cuda:0" else torch.float32
    base_src = resolve_local_snapshot(BASE_MODEL)
    print(f"Loading Base {base_src} on {device} for 3 new Margo lines...")
    model = Qwen3TTSModel.from_pretrained(base_src, device_map=device, dtype=dtype)

    rw = MARGO_PROFILE / "reference.wav"
    rt = (MARGO_PROFILE / "reference.txt").read_text(encoding="utf-8").strip()
    margo_hash = sha12(rw)
    prompt = model.create_voice_clone_prompt(ref_audio=str(rw), ref_text=rt, x_vector_only_mode=False)

    margo_seeds = {"b02": 4102, "b07": 4207, "b12": 4399}
    for b in spoken:
        if b["speaker"] != "margo":
            continue
        text = b.get("ttsText") or b["text"]
        out_path = OUT_ROOT / "margo" / f"{b['id']}.wav"
        seed = margo_seeds.get(b["id"], 4500)
        torch.manual_seed(seed)
        torch.cuda.manual_seed_all(seed)
        temp = 0.86 if b["id"] == "b12" else 0.78
        wavs, sr = model.generate_voice_clone(
            text=text,
            language="English",
            voice_clone_prompt=prompt,
            temperature=temp,
            top_p=0.92,
            repetition_penalty=1.06,
        )
        sf.write(str(out_path), wavs[0], sr)
        dur = round(len(wavs[0]) / float(sr), 3)
        log[b["id"]] = {
            "character": "margo-v2",
            "speaker": "margo",
            "model": BASE_MODEL,
            "ref_sha256": margo_hash,
            "seed": seed,
            "duration_s": dur,
            "sample_rate": sr,
            "text": text,
            "output": f"margo/{b['id']}.wav",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }
        print(f"  [new human margo] {b['id']}: {dur:.2f}s | {text}")

    (OUT_ROOT / "generation_log.json").write_text(json.dumps(log, indent=2) + "\n", encoding="utf-8")

    dialogue = []
    for b in spoken:
        prof = b["speaker"]
        fx_mode = "none"
        if b["id"] in ("b02", "b07"):
            fx_mode = "radio_distant"
        elif b["id"] == "b12":
            fx_mode = "radio_close_dry"
        dialogue.append({
            "id": b["id"],
            "speaker": prof,
            "character": log[b["id"]]["character"],
            "raw_s": log[b["id"]]["duration_s"],
            "fx": fx_mode,
            "file": f"{prof}/{b['id']}.wav",
            "text": b.get("ttsText") or b["text"],
            "pauseAfterSec": b.get("pauseAfterSec", 0.5),
        })

    manifest = {
        "episode": "ashline-day-01-v3",
        "lockSha256": lock_doc["lock"]["sha256"],
        # Keep original narrator rich tone intact (1.14x vs harsh 1.24x!), Margo natural 1.00x!
        "narrator_atempo": 1.14,
        "margo_atempo": 1.00,
        "dialogue": dialogue,
    }
    MANIFEST_OUT.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST_OUT.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(f"DONE! v3 manifest (orig narrator + human margo) -> {MANIFEST_OUT}")


if __name__ == "__main__":
    main()
