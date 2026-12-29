"""Step B: Generate per-line episode dialogue from locked voice profiles via Qwen3-TTS Base.

Reads a JSON manifest (default: audio/manifests/night-01.json), builds ONE reusable
voice_clone_prompt per character from reference.wav + reference.txt, skips already-approved
takes unless --overwrite is set, and writes generation_log.json for full reproducibility.

Usage:
  python generate_dialogue.py
  python generate_dialogue.py --only rook-001 pa-001 --overwrite --seed 42
"""
import argparse
import hashlib
import json
import os
from datetime import datetime, timezone
import torch
import soundfile as sf
from qwen_tts import Qwen3TTSModel

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
AUDIO_ROOT = os.path.normpath(os.path.join(SCRIPT_DIR, "..", "audio"))
PROFILE_DIR = os.path.join(AUDIO_ROOT, "voice-profiles")
BASE_MODEL = "Qwen/Qwen3-TTS-12Hz-1.7B-Base"


def sha256_short(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()[:12]


def load_model():
    device = "cuda:0" if torch.cuda.is_available() else "cpu"
    dtype = torch.bfloat16 if device.startswith("cuda") and torch.cuda.is_bf16_supported() else torch.float32
    if device == "cpu":
        print("WARNING: Running on CPU! Reinstall CUDA PyTorch (cu128) for 20-30x faster generation on RTX 5060.")
    try:
        import flash_attn  # noqa: F401
        attn = "flash_attention_2"
    except ImportError:
        attn = "sdpa"
    print(f"Loading {BASE_MODEL} on {device} ({dtype}, attn={attn})...")
    return Qwen3TTSModel.from_pretrained(
        BASE_MODEL,
        device_map=device,
        dtype=dtype,
        attn_implementation=attn,
    )


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--manifest", default=os.path.join(AUDIO_ROOT, "manifests", "night-01.json"))
    ap.add_argument("--only", nargs="+", help="Generate only specific dialogue IDs")
    ap.add_argument("--overwrite", action="store_true", help="Re-generate even if output WAV exists")
    ap.add_argument("--seed", type=int, default=2026, help="Base seed for reproducible takes")
    args = ap.parse_args()

    with open(args.manifest, encoding="utf-8") as f:
        manifest = json.load(f)

    ep = manifest["episode"]
    out_root = os.path.join(AUDIO_ROOT, "generated", ep)
    os.makedirs(out_root, exist_ok=True)
    log_path = os.path.join(out_root, "generation_log.json")
    gen_log = json.load(open(log_path, encoding="utf-8")) if os.path.exists(log_path) else {}

    needed_lines = [
        line for line in manifest["dialogue"]
        if (not args.only or line["id"] in args.only)
        and (args.overwrite or not os.path.exists(os.path.join(out_root, line["output"])))
    ]
    if not needed_lines:
        print("All requested lines already exist. Pass --overwrite to regenerate.")
        return

    needed_chars = sorted({line["character"] for line in needed_lines})
    for ch in needed_chars:
        ref_wav = os.path.join(PROFILE_DIR, ch, "reference.wav")
        if not os.path.exists(ref_wav):
            raise FileNotFoundError(
                f"Missing locked voice profile: {ref_wav}\n"
                f"Run create_voice_profiles.py and lock a winner first (--lock {ch} <1|2|3>)."
            )

    model = load_model()
    voice_prompts = {}
    ref_hashes = {}
    for ch in needed_chars:
        cdir = os.path.join(PROFILE_DIR, ch)
        ref_wav = os.path.join(cdir, "reference.wav")
        with open(os.path.join(cdir, "reference.txt"), encoding="utf-8") as f:
            ref_txt = f.read().strip()
        voice_prompts[ch] = model.create_voice_clone_prompt(
            ref_audio=ref_wav,
            ref_text=ref_txt,
            x_vector_only_mode=False,
        )
        ref_hashes[ch] = sha256_short(ref_wav)
        print(f"Loaded locked voice profile: {ch} (sha256:{ref_hashes[ch]})")

    for i, line in enumerate(needed_lines):
        ch = line["character"]
        lid = line["id"]
        out_path = os.path.join(out_root, line["output"])
        os.makedirs(os.path.dirname(out_path), exist_ok=True)
        seed = args.seed + i
        torch.manual_seed(seed)
        if torch.cuda.is_available():
            torch.cuda.manual_seed_all(seed)

        print(f"[{i+1}/{len(needed_lines)}] {lid} ({ch}) -> {line['text']}")
        wavs, sr = model.generate_voice_clone(
            text=line["text"],
            language="English",
            voice_clone_prompt=voice_prompts[ch],
        )
        sf.write(out_path, wavs[0], sr)
        dur = len(wavs[0]) / sr
        warn = f"  [WARN: {dur:.2f}s > slot {line['max_duration']:.2f}s!]" if dur > line["max_duration"] else ""
        print(f"  saved {out_path} ({dur:.2f}s @ {sr}Hz){warn}")

        gen_log[lid] = {
            "character": ch,
            "model": BASE_MODEL,
            "ref_sha256": ref_hashes[ch],
            "seed": seed,
            "duration_s": round(dur, 3),
            "sample_rate": sr,
            "emotion_note": line.get("emotion", "normal"),
            "delivery_note": line.get("delivery", "natural"),
            "text": line["text"],
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }

    with open(log_path, "w", encoding="utf-8") as f:
        json.dump(gen_log, f, indent=2)
    print(f"\nDone! Log written -> {log_path}")


if __name__ == "__main__":
    main()
