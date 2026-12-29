# Platform Zero — Voice Bible & Qwen3-TTS Workflow

**Detected GPU:** `NVIDIA GeForce RTX 5060 Laptop GPU` (`8 GB VRAM` — fits both `1.7B-VoiceDesign` & `1.7B-Base` in `bfloat16`!).

## Locked 4-Character Roster
| Character | Folder | Delivery Rule |
|---|---|---|
| **Narrator** | `voice-profiles/narrator/` | Deep resonant chest tone, slow & restrained, never trailer-announcer |
| **Mr. Rook** | `voice-profiles/mr-rook/` | Older, low-mid dry gravelly tone, deliberate calm authority |
| **Noah Vale** | `voice-profiles/noah-vale/` | Young adult mid-range, natural, slightly tired, grounded |
| **Little Girl (June)** | `voice-profiles/little-girl/` | Soft, light, innocent, matter-of-fact — unsettling because she sounds normal |

## Quick Run Order (Run in Regular PowerShell — Needs Internet & ~15 GB Disk Space)

1. **One-time setup (Python 3.12 + CUDA 12.8 PyTorch + `qwen-tts`):**
   ```powershell
   powershell -ExecutionPolicy Bypass -File "Trial\Platform Zero\audio_scripts\setup_qwen_tts.ps1"
   ```
2. **Step A — Generate 3 audition variations per character:**
   ```powershell
   & "Trial\Platform Zero\.venv-qwen-tts\Scripts\python.exe" "Trial\Platform Zero\audio_scripts\create_voice_profiles.py" --variations 3
   ```
   Listen to `reference_v1.wav` .. `reference_v3.wav` inside each `voice-profiles/<char>/` folder.
3. **Lock your favorite take per character (creates permanent `reference.wav`):**
   ```powershell
   & "Trial\Platform Zero\.venv-qwen-tts\Scripts\python.exe" "Trial\Platform Zero\audio_scripts\create_voice_profiles.py" --lock narrator 1
   & "Trial\Platform Zero\.venv-qwen-tts\Scripts\python.exe" "Trial\Platform Zero\audio_scripts\create_voice_profiles.py" --lock mr-rook 1
   & "Trial\Platform Zero\.venv-qwen-tts\Scripts\python.exe" "Trial\Platform Zero\audio_scripts\create_voice_profiles.py" --lock noah-vale 1
   & "Trial\Platform Zero\.venv-qwen-tts\Scripts\python.exe" "Trial\Platform Zero\audio_scripts\create_voice_profiles.py" --lock little-girl 1
   ```
4. **Step B — Generate all 22 Night 1 lines (`manifests/night-01.json`):**
   ```powershell
   & "Trial\Platform Zero\.venv-qwen-tts\Scripts\python.exe" "Trial\Platform Zero\audio_scripts\generate_dialogue.py"
   ```
   *(Retake one line later without touching approved takes: `--only rook-001 --overwrite --seed 99`!)*
5. **Step C — Mix voices + horror SFX bed onto Night 1 Final Cut (`-15 LUFS`):**
   ```powershell
   node "Trial\Platform Zero\audio_scripts\mix_night1.mjs"
   ```
   Outputs: `Trial\Platform Zero\night1-animatic\platform-zero-night1-voiced-82s.mp4`.

## Production Rules
- One permanent `reference.wav` per character across all 7 nights.
- One WAV per dialogue line — never regenerate the whole episode for a single retake.
- `generate_dialogue.py` logs model, reference SHA-256, seed, duration & warnings (`duration > max_duration`) into `generation_log.json`.
- Keep narration, dialogue, ambience, SFX, and music on separate tracks.
- Note on emotion control: `Qwen3-TTS-12Hz-1.7B-Base` clones the reference timbre & pacing directly (it does **not** use CustomVoice's `instruct` parameter). Guide intensity via punctuation, natural pauses, and retakes (`--seed`).
