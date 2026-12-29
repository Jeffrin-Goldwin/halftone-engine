// Fast encode-only step from already-rendered night2-animatic/frames_n2 -> platform-zero-night2-sfx.mp4
import { spawn } from 'node:child_process';
import path from 'node:path';

const ROOT = 'c:\\Users\\jeffc\\Documents\\Projects\\VideoGen\\Trial\\Platform Zero\\night2-animatic';
const FRAMES_DIR = path.join(ROOT, 'frames_n2');
const OUT_MP4 = path.join(ROOT, 'platform-zero-night2-sfx.mp4');
const DURATION = 77.7;

const af = [
  `sine=frequency=46:duration=${DURATION},volume=0.055[d1]`,
  `sine=frequency=50.5:duration=${DURATION},volume=0.038[d2]`,
  `anoisesrc=color=brown:duration=${DURATION},lowpass=f=185,volume=0.08[rumble]`,
  "anoisesrc=color=white:duration=1.1,bandpass=f=1700:width_type=h:w=1300,afade=t=out:st=0.2:d=0.9,volume=0.14,adelay=400|400[cctv1]",
  "anoisesrc=color=white:duration=0.7,bandpass=f=1900:width_type=h:w=1400,afade=t=out:st=0.1:d=0.6,volume=0.16,adelay=4000|4000[cctv2]",
  "sine=frequency=260:duration=0.18,afade=t=out:st=0.02:d=0.16,volume=0.24,adelay=10200|10200[clank]",
  "sine=frequency=920:duration=0.08,afade=t=out:st=0.01:d=0.07,volume=0.14,adelay=13000|13000[crtb]",
  "sine=frequency=520:duration=0.35,afade=t=out:st=0.02:d=0.33,volume=0.22,adelay=15200|15200[p0ping]",
  "sine=frequency=60:duration=4.2,afade=t=in:st=0:d=0.4,afade=t=out:st=2.8:d=1.4,volume=0.28,adelay=19300|19300[trhit]",
  "anoisesrc=color=pink:duration=1.6,bandpass=f=2400:width_type=h:w=900,afade=t=out:st=0.4:d=1.2,volume=0.14,adelay=21500|21500[brake]",
  "sine=frequency=1300:duration=0.04,afade=t=out:st=0.004:d=0.036,volume=0.26,adelay=31800|31800[iclick]",
  "anoisesrc=color=white:duration=1.8,bandpass=f=1500:width_type=h:w=1200,afade=t=out:st=0.4:d=1.4,volume=0.10,adelay=31850|31850[istatic]",
  "sine=frequency=58:duration=0.16,afade=t=out:st=0.02:d=0.14,volume=0.42,adelay=45200|45200[hb1]",
  "sine=frequency=52:duration=0.18,afade=t=out:st=0.02:d=0.16,volume=0.34,adelay=45420|45420[hb2]",
  "sine=frequency=58:duration=0.16,afade=t=out:st=0.02:d=0.14,volume=0.48,adelay=49000|49000[hb3]",
  "sine=frequency=52:duration=0.18,afade=t=out:st=0.02:d=0.16,volume=0.38,adelay=49220|49220[hb4]",
  "sine=frequency=980:duration=0.06,afade=t=out:st=0.006:d=0.054,volume=0.26,adelay=55200|55200[deadclk]",
  "anoisesrc=color=pink:duration=0.6,highpass=f=1200,afade=t=out:st=0.1:d=0.5,volume=0.14,adelay=65000|65000[paper]",
  "anoisesrc=color=pink:duration=0.9,bandpass=f=1600:width_type=h:w=900,afade=t=in:st=0:d=0.18,afade=t=out:st=0.2:d=0.7,volume=0.14,adelay=70800|70800[breath]",
  "[d1][d2][rumble]amix=inputs=3:normalize=0,volume='if(between(t,39.3,41.7)+between(t,51.3,55.0),0.015,1.0)':eval=frame[bed]",
  "[bed][cctv1][cctv2][clank][crtb][p0ping][trhit][brake][iclick][istatic][hb1][hb2][hb3][hb4][deadclk][paper][breath]amix=inputs=17:duration=longest:normalize=0,alimiter=limit=0.95[a]"
].join(';');

await new Promise((resolve, reject) => {
  const ff = spawn('ffmpeg', [
    '-y', '-v', 'error', '-framerate', '24', '-i', path.join(FRAMES_DIR, 'frame_%04d.jpg'),
    '-filter_complex', af, '-map', '0:v:0', '-map', '[a]', '-t', String(DURATION),
    '-c:v', 'libx264', '-crf', '20', '-preset', 'fast', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', OUT_MP4,
  ], { stdio: 'inherit' });
  ff.on('exit', (code) => code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`)));
});
console.log('ENCODED NIGHT 2 SFX MP4:', OUT_MP4);
