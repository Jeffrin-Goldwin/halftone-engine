# Generate permanent Margo voice profile (VoiceDesign) + all 12 ASHLINE Day 1 WAVs (Base)
# Reads series/ashline/scripts/day-01/script.lock.json (SHA-256: 9f86142e3f2c)
# Runs 100% offline from local HuggingFace cache on RTX 5060 CUDA 12.8!
import gc
import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path
import soundfile as sf
import torch

REPO_ROOT = Path(r"c:\Users\jeffc\Documents\Projects\VideoGen\halftone-engine")
LOCK_PATH = REPO_ROOT / "series" / "ashline" / "scripts" / "day-01" / "script.lock.json"
NARRATOR_PROFILE = Path(r"c:\Users\jeffc\Documents\Projects\VideoGen\Trial\Platform Zero\audio\voice-profiles\narrator")
MARGO_PROFILE = REPO_ROOT / "series" / "ashline" / "audio" / "voice-profiles" / "margo"
OUT_ROOT = REPO_ROOT / "series" / "ashline" / "audio" / "generated" / "day-01"
MANIFEST_OUT = REPO_ROOT / "series" / "ashline" / "audio" / "manifests" / "ashline-day-01.json"

BASE_MODEL = "Qwen/Qwen3-TTS-12Hz-1.7B-Base"
VD_MODEL = "Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign"

MARGO_REF_TEXT = (
    "Lookout log looks clean from my side. Wind picked up past the north saddle, "
    "so check the shutters before dusk and keep an eye on the ridge line."
)
MARGO_INSTRUCT = (
    "Warm, dry, grounded American woman in her mid-thirties speaking in a natural "
    "conversational pace. Slight smoky alto tone, calm and sharp with a hint of "
    "wry humor, clear studio-mic diction, no extreme emotion or shouting."
)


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


def ensure_margo_profile(device: str, dtype: torch.dtype):
    rw = MARGO_PROFILE / "reference.wav"
    rt = MARGO_PROFILE / "reference.txt"
    if rw.exists() and rt.exists():
        print(f"Using existing Margo profile: {rw} ({sha12(rw)})")
        return

    from qwen_tts import Qwen3TTSModel

    MARGO_PROFILE.mkdir(parents=True, exist_ok=True)
    vd_src = resolve_local_snapshot(VD_MODEL)
    print(f"Designing permanent Margo voice via {vd_src} on {device}...")
    vd_model = Qwen3TTSModel.from_pretrained(vd_src, device_map=device, dtype=dtype)
    torch.manual_seed(7402)
    if device == "cuda:0":
        torch.cuda.manual_seed_all(7402)
    wavs, sr = vd_model.generate_voice_design(
        text=MARGO_REF_TEXT,
        language="English",
        instruct=MARGO_INSTRUCT,
    )
    sf.write(str(rw), wavs[0], sr)
    rt.write_text(MARGO_REF_TEXT + "\n", encoding="utf-8")
    dur = len(wavs[0]) / float(sr)
    print(f"Created Margo reference voice: {rw} ({dur:.2f}s, {sr} Hz, sha={sha12(rw)})")
    del vd_model
    gc.collect()
    if device == "cuda:0":
        torch.cuda.empty_cache()


def main():
    lock_doc = json.loads(LOCK_PATH.read_text(encoding="utf-8"))
    spoken = [b for b in lock_doc["beats"] if b["speaker"] not in ("silence", "ui")]

    device = "cuda:0" if torch.cuda.is_available() else "cpu"
    dtype = torch.bfloat16 if device == "cuda:0" else torch.float32

    ensure_margo_profile(device, dtype)

    from qwen_tts import Qwen3TTSModel

    base_src = resolve_local_snapshot(BASE_MODEL)
    print(f"Loading Base cloning model {base_src} on {device} ({dtype})...")
    model = Qwen3TTSModel.from_pretrained(base_src, device_map=device, dtype=dtype)

    profile_dirs = {
        "narrator": NARRATOR_PROFILE,
        "margo": MARGO_PROFILE,
    }
    prompts = {}
    ref_hashes = {}
    for ch, rdir in profile_dirs.items():
        rw = rdir / "reference.wav"
        rt = (rdir / "reference.txt").read_text(encoding="utf-8").strip()
        ref_hashes[ch] = sha12(rw)
        prompts[ch] = model.create_voice_clone_prompt(
            ref_audio=str(rw), ref_text=rt, x_vector_only_mode=False
        )
        print(f"Loaded voice profile: {ch} ({ref_hashes[ch]})")

    OUT_ROOT.mkdir(parents=True, exist_ok=True)
    log_path = OUT_ROOT / "generation_log.json"
    log = json.loads(log_path.read_text(encoding="utf-8")) if log_path.exists() else {}

    dialogue = []
    for i, b in enumerate(spoken):
        prof = b["speaker"]
        text = b.get("ttsText") or b["text"]
        out_rel = f"{prof}/{b['id']}.wav"
        out_path = OUT_ROOT / out_rel
        out_path.parent.mkdir(parents=True, exist_ok=True)

        if out_path.exists() and b["id"] in log:
            dur = log[b["id"]]["duration_s"]
            print(f"  [skip] {b['id']} ({prof}): {dur:.2f}s")
        else:
            seed = 7100 + i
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
            print(f"  [{i+1}/{len(spoken)}] {b['id']} ({prof}): {dur:.2f}s | {text}")
            log_path.write_text(json.dumps(log, indent=2) + "\n", encoding="utf-8")

        fx_mode = "none"
        if b["id"] in ("b02", "b07"):
            fx_mode = "radio_distant"
        elif b["id"] == "b12":
            fx_mode = "radio_close_dry"

        dialogue.append({
            "id": b["id"],
            "speaker": b["speaker"],
            "character": prof,
            "raw_s": dur,
            "fx": fx_mode,
            "file": out_rel,
            "text": text,
            "pauseAfterSec": b.get("pauseAfterSec", 0.5),
        })

    manifest = {
        "episode": "ashline-day-01",
        "lockSha256": lock_doc["lock"]["sha256"],
        "narrator_atempo": 1.24,
        "margo_atempo": 1.06,
        "dialogue": dialogue,
    }
    MANIFEST_OUT.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST_OUT.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(f"DONE! {len(spoken)} WAVs + manifest -> {MANIFEST_OUT}")


if __name__ == "__main__":
    main()
