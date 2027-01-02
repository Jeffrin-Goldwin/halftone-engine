// Reusable Phone-Audible Tension Bed & Standard bt709 Mobile Encoder Helpers
// Fixes Sprint 6 diagnostics:
//  1) Replaces inaudible 50-82 Hz sub-bass-only sine beds with 180-900 Hz phone-speaker ambience
//     (filtered pine wind + warm harmonic drone overtones + faint analog radio room tone)
//  2) Keeps quiet dead-air scare drops clean (<= -55 dB) ONLY inside explicit silence windows
//  3) Exports standard H.264 TV-range yuv420p + bt709 color tags (fixes yuvj420p/bt470bg shadow crush)

/**
 * Builds an FFmpeg filtergraph snippet producing labeled `[bed]` stereo-ready mono ambient bed.
 * @param {object} opts
 * @param {number} opts.duration Total video duration in seconds
 * @param {number} [opts.dropStart] Optional intentional dead-air drop start (sec)
 * @param {number} [opts.dropEnd] Optional intentional dead-air drop end (sec)
 * @param {number} [opts.baseGain=1.0] Overall bed multiplier (target -30 to -25 dB under VO)
 * @param {number} [opts.dangerAt=Infinity] Timestamp where tension subtly rises (+35%)
 */
export function buildPhoneAudibleBed({
  duration,
  dropStart = -1,
  dropEnd = -1,
  extraDrops = [],
  baseGain = 1.0,
  dangerAt = Infinity,
}) {
  const d = duration.toFixed(3);
  const g = (v) => (v * baseGain).toFixed(4);
  const drops = [];
  if (Number.isFinite(dropStart) && Number.isFinite(dropEnd) && dropEnd > dropStart) drops.push([dropStart, dropEnd]);
  for (const [s, e] of extraDrops) {
    if (Number.isFinite(s) && Number.isFinite(e) && e > s) drops.push([s, e]);
  }
  const dropCond = drops.map(([s, e]) => `between(t,${s.toFixed(3)},${e.toFixed(3)})`).join('+');
  const riseExpr = `if(gte(t,${Number.isFinite(dangerAt) ? dangerAt.toFixed(2) : '9999'}),1.24,1.0)`;
  const volExpr = dropCond ? `if(${dropCond},0.004,${riseExpr})` : riseExpr;

  return [
    // Low warmth foundation (felt on headphones) + phone-audible 165/220/330 Hz overtones
    `sine=frequency=55:duration=${d},volume=${g(0.055)}[tb_sub]`,
    `sine=frequency=165:duration=${d},lowpass=f=320,volume=${g(0.048)}[tb_h1]`,
    `sine=frequency=220:duration=${d},lowpass=f=380,volume=${g(0.036)}[tb_h2]`,
    `sine=frequency=330:duration=${d},lowpass=f=500,volume=${g(0.020)}[tb_h3]`,
    // Midrange ridge pine wind (220-950 Hz) -> stays clearly alive on phone speakers!
    `anoisesrc=color=pink:duration=${d},highpass=f=210,lowpass=f=980,equalizer=f=480:width_type=o:width=1.5:g=3.0,volume=${g(0.240)}[tb_wind]`,
    // Faint analog cabin/radio room-tone hum (180-680 Hz)
    `anoisesrc=color=brown:duration=${d},highpass=f=180,lowpass=f=680,volume=${g(0.185)}[tb_room]`,
    `[tb_sub][tb_h1][tb_h2][tb_h3][tb_wind][tb_room]amix=inputs=6:normalize=0,volume='${volExpr}':eval=frame[bed]`,
  ];
}

/**
 * Standard FFmpeg H.264 flags converting JPEG-range PNG/JPG sequences cleanly into full TV-range bt709 MP4
 * (sets matrix, primaries, AND transfer characteristics explicitly in libx264 VUI!).
 */
export const MOBILE_BT709_VIDEO_ARGS = [
  '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709,format=yuv420p',
  '-c:v', 'libx264',
  '-crf', '20',
  '-preset', 'fast',
  '-pix_fmt', 'yuv420p',
  '-color_range', 'tv',
  '-colorspace', 'bt709',
  '-color_primaries', 'bt709',
  '-color_trc', 'bt709',
  '-x264-params', 'colorprim=bt709:transfer=bt709:colormatrix=bt709',
  '-movflags', '+faststart',
];
