# Narration pace: trims edge silence and speeds every line up (pitch kept). Originals kept in tts_out/raw/.
# Usage: python3 scripts/pace.py [tempo=1.2]   (reference cartoon-doc pace ~160 words/min)
import glob, os, shutil, subprocess, sys
tempo = float(sys.argv[1]) if len(sys.argv) > 1 else 1.2
os.makedirs('tts_out/raw', exist_ok=True)
for p in sorted(glob.glob('public/audio/*.wav')):
    raw = f"tts_out/raw/{os.path.basename(p)}"
    if not os.path.exists(raw): shutil.copy(p, raw)
    trim = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05"
    f = f"{trim},areverse,{trim},areverse,atempo={tempo}"
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', raw, '-af', f, '-ar', '24000', p], check=True)
print('paced', tempo)
