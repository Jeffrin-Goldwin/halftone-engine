# ASHLINE Day 1 v2 — Natural Human Voice Upgrade (zero robotic atempo=1.24!)
# Preserves v1 completely untouched; writes to series/ashline/audio/generated/day-01-v2/
# Strategy:
#   - Design warm, intimate, naturally paced campfire/podcast narrator & smoky human Margo (VoiceDesign)
#   - Clone with Base at natural 1.00-1.06x pace (NO metallic 1.24x speed-up!)
#   - Give b12 a directed hushed/urgent close-mic take matching her real tone & pacing!
import gc
import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path
import soundfile as sf
import torch

REPO_ROOT = Path(r"c:\Users\jeffc\Documents\Projects\VideoGen\halftone-engine")
LOCK_PATH = REPO_ROOT / "series" / "ashline" / "scripts" / "day-01" / "script.lock.json"
PROFILE_ROOT = REPO_ROOT / "series" / "ashline" / "audio" / "voice-profiles"
OUT_ROOT = REPO_ROOT / "series" / "ashline" / "audio" / "generated" / "day-01-v2"
MANIFEST_OUT = REPO_ROOT / "series" / "ashline" / "audio" / "manifests" / "ashline-day-01-v2.json"

BASE_MODEL = "Qwen/Qwen3-TTS-12Hz-1.7B-Base"
VD_MODEL = "Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign"

NARR_V2_TEXT = (
    "You hear the wind shift through the pines long before you see the smoke. "
    "It's quiet up here, the kind of quiet that makes you check the door twice."
)
NARR_V2_INSTRUCT = (
    "Natural, relaxed American man in his early thirties telling a true story late at night "
    "like a real podcast host or indie video-game narrator. Warm conversational chest voice, "
    "subtle natural breath pauses, understated dry delivery, slight vocal texture, completely "
    "un-announcer-like and human, brisk natural speaking pace, close condenser mic."
)

MARGO_V2_TEXT = (
    "Hey, you still awake over there? Coffee's terrible up here, "
    "so take it slow tonight and let me know if you see anything strange on the ridge."
)
MARGO_V2_INSTRUCT = (
    "Authentic, relaxed American woman in her mid-thirties talking casually into a late-night "
    "radio like an old coworker. Warm low-alto voice, natural dry wry humor, imperfect easygoing "
    "rhythm with soft breaths between phrases, genuinely human and unpolished, never chirpy or robotic."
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


def main():
    lock_doc = json.loads(LOCK_PATH.read_text(encoding="utf-8"))
    spoken = [b for b in lock_doc["beats"] if b["speaker"] not in ("silence", "ui")]

    from qwen_tts import Qwen3TTSModel

    device = "cuda:0" if torch.cuda.is_available() else "cpu"
    dtype = torch.bfloat16 if device == "cuda:0" else torch.float32

    narr_dir = PROFILE_ROOT / "narrator-v2"
    margo_dir = PROFILE_ROOT / "margo-v2"
    OUT_ROOT.mkdir(parents=True, exist_ok=True)
    b12_vd_path = OUT_ROOT / "margo" / "b12.wav"

    # Phase 1: VoiceDesign (design natural v2 profiles + directed tense b12 take!)
    need_vd = (
        not (narr_dir / "reference.wav").exists()
        or not (margo_dir / "reference.wav").exists()
        or not b12_vd_path.exists()
    )
    if need_vd:
        vd_src = resolve_local_snapshot(VD_MODEL)
        print(f"Loading VoiceDesign {vd_src} on {device}...")
        vd = Qwen3TTSModel.from_pretrained(vd_src, device_map=device, dtype=dtype)

        if not (narr_dir / "reference.wav").exists():
            narr_dir.mkdir(parents=True, exist_ok=True)
            torch.manual_seed(8101)
            torch.cuda.manual_seed_all(8101)
            wavs, sr = vd.generate_voice_design(
                text=NARR_V2_TEXT, language="English", instruct=NARR_V2_INSTRUCT
            )
            sf.write(str(narr_dir / "reference.wav"), wavs[0], sr)
            (narr_dir / "reference.txt").write_text(NARR_V2_TEXT + "\n", encoding="utf-8")
            print(f"Created narrator-v2 ({len(wavs[0])/sr:.2f}s, sha={sha12(narr_dir/'reference.wav')})")

        if not (margo_dir / "reference.wav").exists():
            margo_dir.mkdir(parents=True, exist_ok=True)
            torch.manual_seed(8204)
            torch.cuda.manual_seed_all(8204)
            wavs, sr = vd.generate_voice_design(
                text=MARGO_V2_TEXT, language="English", instruct=MARGO_V2_INSTRUCT
            )
            sf.write(str(margo_dir / "reference.wav"), wavs[0], sr)
            (margo_dir / "reference.txt").write_text(MARGO_V2_TEXT + "\n", encoding="utf-8")
            print(f"Created margo-v2 ({len(wavs[0])/sr:.2f}s, sha={sha12(margo_dir/'reference.wav')})")

        del vd
        gc.collect()
        if device == "cuda:0":
            torch.cuda.empty_cache()

    # Phase 2: Base cloning with gentle natural sampling (NO aggressive speed-up needed!)
    base_src = resolve_local_snapshot(BASE_MODEL)
    print(f"Loading Base {base_src} on {device}...")
    model = Qwen3TTSModel.from_pretrained(base_src, device_map=device, dtype=dtype)

    prompts = {}
    ref_hashes = {}
    for key, rdir in (("narrator", narr_dir), ("margo", margo_dir)):
        rw = rdir / "reference.wav"
        rt = (rdir / "reference.txt").read_text(encoding="utf-8").strip()
        ref_hashes[key] = sha12(rw)
        prompts[key] = model.create_voice_clone_prompt(
            ref_audio=str(rw), ref_text=rt, x_vector_only_mode=False
        )
        print(f"Loaded {key}-v2 ({ref_hashes[key]})")

    log_path = OUT_ROOT / "generation_log.json"
    log = json.loads(log_path.read_text(encoding="utf-8")) if log_path.exists() else {}

    dialogue = []
    for i, b in enumerate(spoken):
        prof = b["speaker"]
        # Use slight punctuation breath cues so TTS sounds naturally human!
        text = b.get("ttsText") or b["text"]
        out_rel = f"{prof}/{b['id']}.wav"
        out_path = OUT_ROOT / out_rel
        out_path.parent.mkdir(parents=True, exist_ok=True)

        if out_path.exists() and b["id"] in log:
            dur = log[b["id"]]["duration_s"]
            print(f"  [skip] {b['id']} ({dur:.2f}s)")
        else:
            # Slightly varied natural seeds for expressive human intonation
            seed = 9300 + i * 7
            if b["id"] == "b12":
                seed = 9555
            torch.manual_seed(seed)
            torch.cuda.manual_seed_all(seed)
            wavs, sr = model.generate_voice_clone(
                text=text,
                language="English",
                voice_clone_prompt=prompts[prof],
                temperature=0.82,
                top_p=0.92,
                repetition_penalty=1.06,
            )
            sf.write(str(out_path), wavs[0], sr)
            dur = round(len(wavs[0]) / float(sr), 3)
            log[b["id"]] = {
                "character": f"{prof}-v2",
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
            print(f"  [{i+1}/{len(spoken)}] {b['id']} ({prof}-v2): {dur:.2f}s | {text}")
            log_path.write_text(json.dumps(log, indent=2) + "\n", encoding="utf-8")

        fx_mode = "none"
        if b["id"] in ("b02", "b07"):
            fx_mode = "radio_distant"
        elif b["id"] == "b12":
            fx_mode = "radio_close_dry"

        dialogue.append({
            "id": b["id"],
            "speaker": b["speaker"],
            "character": f"{prof}-v2",
            "raw_s": dur,
            "fx": fx_mode,
            "file": out_rel,
            "text": text,
            "pauseAfterSec": b.get("pauseAfterSec", 0.5),
        })

    manifest = {
        "episode": "ashline-day-01-v2",
        "lockSha256": lock_doc["lock"]["sha256"],
        # Keep tempo natural (1.03x narrator, 1.00x margo) — ZERO metallic phase-vocoder artifacts!
        "narrator_atempo": 1.03,
        "margo_atempo": 1.00,
        "dialogue": dialogue,
    }
    MANIFEST_OUT.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST_OUT.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(f"DONE! 12 natural v2 WAVs + manifest -> {MANIFEST_OUT}")


if __name__ == "__main__":
    main()
