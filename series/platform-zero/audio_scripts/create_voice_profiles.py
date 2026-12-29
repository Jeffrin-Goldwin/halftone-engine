"""Step A: Generate reusable Qwen3-TTS Voice Design audition takes for Platform Zero.

Generates 3 variations per character (reference_v1.wav .. reference_v3.wav) so you can
audition them, pick your favorite, and copy it to reference.wav for Step B (Base voice cloning).

Usage:
  python create_voice_profiles.py --variations 3
  python create_voice_profiles.py --only narrator mr-rook --variations 3
  python create_voice_profiles.py --lock narrator 2   # copies reference_v2.wav -> reference.wav
"""
import argparse
import os
import shutil
import torch
import soundfile as sf
from qwen_tts import Qwen3TTSModel

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
AUDIO_ROOT = os.path.normpath(os.path.join(SCRIPT_DIR, "..", "audio"))
PROFILE_DIR = os.path.join(AUDIO_ROOT, "voice-profiles")
MODEL_ID = "Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign"
ALL_CHARS = ["narrator", "mr-rook", "noah-vale", "little-girl"]


def load_model():
    device = "cuda:0" if torch.cuda.is_available() else "cpu"
    dtype = torch.bfloat16 if device.startswith("cuda") and torch.cuda.is_bf16_supported() else torch.float32
    try:
        import flash_attn  # noqa: F401
        attn = "flash_attention_2"
    except ImportError:
        attn = "sdpa"
    print(f"Loading {MODEL_ID} on {device} ({dtype}, attn={attn})...")
    return Qwen3TTSModel.from_pretrained(
        MODEL_ID,
        device_map=device,
        dtype=dtype,
        attn_implementation=attn,
    )


def lock_take(character: str, take_num: int):
    cdir = os.path.join(PROFILE_DIR, character)
    src = os.path.join(cdir, f"reference_v{take_num}.wav")
    dst = os.path.join(cdir, "reference.wav")
    if not os.path.exists(src):
        raise FileNotFoundError(f"Take not found: {src}")
    shutil.copy2(src, dst)
    print(f"LOCKED {character}: {src} -> {dst}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--variations", type=int, default=3, help="Number of audition takes per character")
    ap.add_argument("--only", nargs="+", choices=ALL_CHARS, help="Limit generation to specific characters")
    ap.add_argument("--seed-base", type=int, default=1998, help="Deterministic base seed")
    ap.add_argument("--lock", nargs=2, metavar=("CHARACTER", "TAKE_NUM"), help="Copy reference_vN.wav -> reference.wav")
    args = ap.parse_args()

    if args.lock:
        lock_take(args.lock[0], int(args.lock[1]))
        return

    targets = args.only or ALL_CHARS
    model = load_model()

    for ci, char in enumerate(targets):
        cdir = os.path.join(PROFILE_DIR, char)
        with open(os.path.join(cdir, "reference.txt"), encoding="utf-8") as f:
            text = f.read().strip()
        with open(os.path.join(cdir, "design.txt"), encoding="utf-8") as f:
            instruct = f.read().strip()

        for v in range(1, args.variations + 1):
            seed = args.seed_base + ci * 100 + v
            torch.manual_seed(seed)
            if torch.cuda.is_available():
                torch.cuda.manual_seed_all(seed)
            print(f"Generating {char} v{v}/{args.variations} (seed={seed})...")
            wavs, sr = model.generate_voice_design(
                text=text,
                language="English",
                instruct=instruct,
            )
            out_path = os.path.join(cdir, f"reference_v{v}.wav")
            sf.write(out_path, wavs[0], sr)
            print(f"  saved -> {out_path} ({len(wavs[0])/sr:.2f}s @ {sr}Hz)")

    print("\nAudition all takes, then lock winners with:")
    for char in targets:
        print(f"  python create_voice_profiles.py --lock {char} <1|2|3>")


if __name__ == "__main__":
    main()
