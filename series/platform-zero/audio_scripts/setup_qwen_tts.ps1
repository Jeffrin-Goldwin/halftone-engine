# One-shot Qwen3-TTS setup for Windows + RTX 5060 Laptop GPU (run OUTSIDE offline sandbox)
# Requires ~12-15 GB free disk space for CUDA PyTorch + Qwen3-TTS 1.7B models.
$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$venv = Join-Path $root ".venv-qwen-tts"

Write-Host "Checking GPU..."
nvidia-smi --query-gpu=name,memory.total,memory.free --format=csv

Write-Host "Creating Python 3.12 virtualenv via uv -> $venv"
if (-not (Test-Path $venv)) {
    uv venv --python 3.12 $venv
}

$py = Join-Path $venv "Scripts\python.exe"
Write-Host "Installing qwen-tts, soundfile, and hf_xet..."
uv pip install --python $py -U qwen-tts soundfile "huggingface_hub[hf_xet]"

Write-Host "Installing PyTorch CUDA 12.8 LAST (so qwen-tts does not overwrite it with CPU torch!)..."
uv pip install --python $py --reinstall torch torchaudio --index-url https://download.pytorch.org/whl/cu128

Write-Host ""
Write-Host "Verifying CUDA and qwen_tts import..."
& $py -c "import torch, qwen_tts; print('PyTorch:', torch.__version__, '| CUDA:', torch.cuda.is_available(), '| Device:', torch.cuda.get_device_name(0) if torch.cuda.is_available() else 'CPU')"
Write-Host "DONE! Next step: run generate_dialogue.py"
