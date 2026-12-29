# Spider-Verse Reference Reverse-Engineering Blueprint

> **Generated with `rea-video` + visual frame inspection + `cinematic-director` (Director's Book, Prompt Lexicon, Edit Timeline & S1–S4 templates).**
> Built so your next prompt can **directly generate *Synergy City* videos** matching the exact visual grammar, comic-book halftone craft, pacing, typography, and audio punch of the 3 reference clips in [Trial/Inspiration](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration).

---

## 1. One-Line Verdict (Visual + Tool Verification)

All three videos are **theatrical hybrid 3D CGI + 2D comic-book halftone animation** (`film_footage` — **not** AI video or live action; `rea-video`'s pixel-only pass flagged `ai_video`/`live_action` because no VLM was configured and 24fps film motion mimics AI frame stats). Their signature look comes from **five repeatable layers**:

1. **Stepped 24fps/12fps ("on-twos") stylized 3D motion** with clean silhouettes and bold key-to-shadow contrast.
2. **Printed-comic surface treatment:** angled Ben-Day halftone dots inside shadows & gradients, hand-drawn black ink contour lines, and **CMY/RGB chromatic misregistration** (red/cyan edge split) on depth edges, titles, and impacts.
3. **2–4 frame graphic impact flashes** (hard-threshold pure ink black + flat coral/red/yellow + halftone ramps) on maximum-energy hits.
4. **Animated comic panel layouts & foreground wipes** (white-gutter slide-ins, black-gutter triptychs with SFX text crossing the gutter, sticker/object wipes across cuts).
5. **Tight, right-skewed pacing (1.46–1.54s mean ASL)** driven by **music drop-outs**, crisp **pop/ding/whoosh** SFX on graphic snaps, and **diegetic/editorial text** instead of static subtitles.

---

## 2. Quantitative Metrics Across All 3 Reference Videos

| Video | Source Size / FPS | Duration | Shots | Mean ASL | Median Shot | `<1s` | `1–2s` | `2–4s` | `≥4s` | Music / Tempo | Loudness | Full Report |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---:|---|
| **Sunflower MV** | `1920×1080` · 23.98 fps | 161.66s | **105** | **1.54s** | **1.38s** | 35 (33%) | 42 (40%) | 25 (24%) | 3 (3%) | 89/178 BPM · D maj · **43% cuts on beat** (vs 36% chance) | -11.2 dBFS | [report.html](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/sunflower/report.html) |
| **Official Trailer** | `2048×872` · 23.98 fps | 160.16s | **110** | **1.46s** | **1.21s** | 38 (35%) | 53 (48%) | 16 (15%) | 3 (3%) | 110 BPM · F maj · stop-start drop-outs | -20.1 dBFS | [report.html](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/trailer/report.html) |
| **"My Name Is Peter Parker"** | `1920×1080` · 23.98 fps | 112.20s | **73** | **1.54s** | **1.08s** | 36 (49%) | 23 (32%) | 12 (16%) | 2 (3%) | 97.5 BPM · F maj · silence drop before blast | -22.1 dBFS | [report.html](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/peter-parker/report.html) |

### Key Pacing Takeaway for *Synergy City* (30–60s Shorts)
- **73–83% of shots are under 2 seconds** — even inside a dialogue-heavy movie scene (*Peter Parker*).
- **Only ~3% of shots run ≥ 4 seconds** — reserved strictly for comedy deadpan holds (like the trailer's burger bite at `1:08.7–1:10.7`), hero reveals, or end-card badges.
- **Implication for AI generation (`cinematic-director` harvest rule):** Keep **generation clips ≤ 8s** (3–6s ideal), then **edit/sub-cut** each 4–6s clip into **1.0–2.5s rhythmic beats** plus **2–4 frame graphic impact flashes** and **split-panel snaps**! That hits the true *Spider-Verse* tempo **without** paying for 30 tiny AI generations.

---

## 3. Frame-by-Frame Catalog of Reusable Techniques (Verified Visually)

| Technique | Exact Reference Timestamp | Contact Sheet | What Happens Frame by Frame | How to Reuse in *Synergy City* (*Ep 2: One Tiny Change*) |
|---|---|---|---|---|
| **A. 2–4 Frame Posterized Impact Flash** | Trailer `#88` (`01:53.45–01:53.61`, ~4f) & Peter `#25` (`00:27.27–00:27.44`, ~4f) | [shot_088.jpg](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/trailer/shots/shot_088.jpg) · [shot_025.jpg](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/peter-parker/shots/shot_025.jpg) | Normal 3D action shot snaps for **2–4 frames** into flat coral-salmon (`#E8746D`), pure ink black silhouettes (`#0D0D12`), diagonal Ben-Day dot shadow ramps, tiny yellow accents, and jagged hand-drawn speed lines. | Insert a **3-frame posterized flash** right when the Scope Creeper *WHOOMP*s (Shot 3), bursts the ceiling (Shot 5), and gets hit by *"put that in writing"* (Shot 8)! Build in post via Threshold/Halftone filter or dedicated impact keyframe. |
| **B. Black-Gutter Triptych + Gutter-Crossing 3D SFX Word** | Peter `#54` (`01:08.39–01:08.68`, ~7f) | [shot_054.jpg](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/peter-parker/shots/shot_054.jpg) | 3 vertical comic panels split by **crisp solid black gutters** (`#000000`). Tilted 3D block word **`BONK!`** with **CMY red/blue/yellow misregistration** crosses straight **over** the gutters on the impact frame! | Use for Shot 3 (`WHOOMP!`), Shot 5 (`CRUNCH!`), and Shot 6 (`SHING!`) — add thick angled typography *in post* crossing straight over 2–3 black panel gutters. |
| **C. Live White-Gutter Split-Panel Slide-In** | Peter `#38` (`00:43.41–00:43.87`, ~11f) | [shot_038.jpg](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/peter-parker/shots/shot_038.jpg) | Full-frame electric-blue alley shot → **mid-shot**, a crisp **solid white vertical gutter** splits the screen as a contrasting bright daylight right panel slides/snaps in! | Perfect for **Shot 4 (Captain Rollback)**: top/left hero pose in teal-gold starburst → snap-split bottom/right panel with sheepish drooping cape + `NO PREVIOUS VERSION`! |
| **D. Chromatic-Misregistration Title Snap** | Trailer `#6` (`00:04.50–00:05.96`) & `#62` (`01:18.95–01:20.00`) | [shot_006.jpg](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/trailer/shots/shot_006.jpg) · [shot_062.jpg](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/trailer/shots/shot_062.jpg) | Deep textured royal-blue (`#0A228A`) or crimson vignette with subtle film grain. Wide-tracked sans-serif type enters with heavy **magenta/cyan RGB channel split**, then **snaps inward to crisp white** with micro red-cyan print fringe in ~0.3–0.5s. | Use on Shot 1's hook headline (`ONE TINY CHANGE.`) and Shot 2's flashback stamp (`4 MIN. EARLIER`). Add purely in editing/HyperFrames. |
| **E. Flat Iconic Badge Card on Pure Black** | Peter `#18` (`00:20.85–00:22.39`, 1.5s hold) | [shot_018.jpg](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/peter-parker/shots/shot_018.jpg) | Pitch-black `#000000` background framing a single bold flat `"HELLO my name is"` sticker badge — instant readable punctuation, zero clutter. | **Signature Patch motif!** Slam Patch's lanyard card on pure ink black at key beats: `READ-ONLY` (red header) stamping to `TICKET ACCESS` (teal header + tiny fine print) in Shot 9! |
| **F. Radial Energy Burst Impact Frame** | Peter `#63` (`01:16.32–01:16.44`, ~3f) | [shot_063.jpg](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/peter-parker/shots/shot_063.jpg) | Hard smash from top-down shot with visible Ben-Day halftone wall dots → blinding white-yellow-red radial burst covered in curved hand-drawn speed swirls and pink corner halftone dots. | Use for Shot 7→8 transition when Patch lifts his blank clipboard like a glowing sword against the Scope Creeper! |
| **G. Sticker / Object Foreground Wipe** | Sunflower `#20–#22` (`00:38.25–00:39.37`) & `#33` (`00:52.05–00:52.76`) | [shot_020.jpg](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/sunflower/shots/shot_020.jpg) · [shot_021.jpg](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/sunflower/shots/shot_021.jpg) · [shot_022.jpg](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/sunflower/shots/shot_022.jpg) | Physical object (notebook cover loaded with bright yellow/red/white graffiti stickers, magenta spray-paint splatter, street sign) sweeps completely across the lens to motivate the hard cut between shots. | Use a **flying yellow sticky note** or **office binder/laptop lid** to wipe between Shots 2→3 and Shots 5→6! |
| **H. Diegetic World-Space Text** | Sunflower `#74` (`01:49.36–01:50.69`) & `#85` (`02:02.04–02:03.54`) | [shot_074.jpg](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/sunflower/shots/shot_074.jpg) · [shot_085.jpg](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/sunflower/shots/shot_085.jpg) | Bold flat typography sits *behind* silhouetted characters or angled *along* buildings/signs (`AND YOU WON'T BACK DOWN`, `OUT OF MY CONTROL`), rim-lit by spotlights and flares. | Put `SCOPE: 900%`, `HOLLOW.`, and `ACCEPTANCE CRITERIA?` **behind** Patch / on the office wall plane in editing (rotoscoped or layered in HyperFrames/After Effects) rather than floating flat over everything! |
| **I. Comedy Deadpan Hold + Sound Drop** | Trailer `#56–#61` (`01:08.7–01:18.9`) | [shot_056.jpg](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/trailer/shots/shot_056.jpg) | **Music completely cuts out** at `~69s` (verified on [trailer/audio.png](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/trailer/audio.png)), switching to tight face close-up chewing/reaction with dry SFX and awkward pause before the next slam! | In Shot 4 (Rollback fails) & Shot 9 (fine print), **kill the music bed to dead air for 0.8–1.5s** so the deadpan joke lands 2× harder! |
| **J. Silhouette / Mask-Eye Button** | Sunflower `#105` (`02:37.16–02:41.66`) & Peter `#68` (`01:24.78–01:26.37`) | [shot_068.jpg](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/peter-parker/shots/shot_068.jpg) | Crisp close-up on expressive graphic eyes reflecting the city lights, or pure black silhouette holding two bright eyes for the closing beat. | Use Patch's wide nervous eyes reflecting glowing yellow sticky notes / chat bubble in Shot 10 before hard-cutting back into Shot 1's loop! |

### Audio Architecture (Verified via `audio.png` & `sound.md`)
- **Trailer (`audio.png`):** Stop-start rhythmic structure — **0–6s hit** → **6–30s music OFF (dry dialogue setup)** → **30–69s 110 BPM groove** → **69–86s music OFF (comedy pause!)** → **86–150s stings + rapid escalation montage** → hard cutoff tail.
- **Peter Parker (`audio.png`):** 97.5 BPM groove under voiceover → **drops to silence at ~80s** → **white-gold burst impact** → slams back in for heroic silhouette finish.
- **Sunflower (`audio.png`):** Continuous 89/178 BPM hip-hop groove with **43% of cuts landing right on the beat**, crisp `pop`/`ding`/`hit` SFX tied to sticker/title pops.
- **Rule for *Synergy City*:** Never leave one flat music loop running nonstop! Use **at least 2 deliberate silence drops** (before the punchline & right before the big turn/insight) and **tie every visual snap/impact flash to a `pop`, `ding`, `whoosh`, or `THOOM` transient**.

---

## 4. Director's Book — Reusable *Synergy City* Style Rules (`cinematic-director`)

Paste/adapt these locked parameters whenever generating keyframes or video clips:

```yaml
style_register: "hybrid stylized 3D + 2D comic-book halftone animation"
frame_cadence: "stepped 12fps (on-twos) character motion inside 24fps camera/lighting"
aspect_ratio: "9:16 vertical (1080x1920) for YouTube Shorts"
palette_lock:
  primary_cool: "Synergy Teal #0E7C86 + Deep Royal Blue #0A228A"
  alert_accent: "Alert Red #E63946 + Coral Flash #E8746D"
  prop_accent: "Sticky-Note Yellow #FFD166"
  neutrals: "Off-White Newsprint #F4EFE6 + Pure Ink Black #0D0D12"
optical_signatures:
  - "subtle cyan/magenta chromatic aberration fringe near frame edges and fast impacts"
  - "angled Ben-Day halftone dots inside shadows, midtone ramps, and sky gradients"
  - "variable-weight hand-drawn black ink contour outlines on silhouettes and key folds"
  - "occasional anamorphic cyan/pink horizontal flare streaks on bright specular hits"
lighting_rule: "single motivated key + strong colored rim light separating character silhouette from background (4:1 to 8:1 lit-to-shadow contrast on dramatic beats; 2:1 clean office bounce on setup beats)"
text_rule: "NEVER ask image/video models to render words, letters, UI text, or logos — generate clean plates and composite CMY-split typography, gutters, badges, and SFX words in post (HyperFrames / editor)."
```

### Verbatim Invariant Clauses (Paste Into Every Keyframe Prompt)

**Global Style Clause (copy verbatim):**
> `Stylized hybrid 3D and 2D comic-book animation, visible angled Ben-Day halftone dot patterns inside shadows and gradients, bold variable-weight black ink contour outlines, subtle red-cyan chromatic misregistration along edges, crisp graphic rim lighting, limited Synergy Teal (#0E7C86), Alert Red (#E63946), Sticky-Note Yellow (#FFD166), Newsprint White (#F4EFE6), and Deep Ink Black (#0D0D12) palette. Vertical 9:16 composition. Clean visual plate with zero text, zero letters, zero numbers, zero logos, zero watermarks.`

**Patch Identity Lock Clause (copy verbatim):**
> `Young junior DevOps intern, early twenties, slight slim build, messy dark hair, expressive wide eyes, wearing an oversized dark-teal borrowed hoodie over a plain t-shirt, lanyard badge around neck (blank face), carrying a battered sticker-covered laptop (abstract geometric shapes only, no words).`

**Scope Creeper Identity Lock Clause (copy verbatim):**
> `Goofy menacing comic-book blob creature made of puffy halftone dough-like ink shapes and tangled teal/black ethernet cables, wide toothy grin, sprouting blank yellow sticky-note squares across its body like scales, hollow semi-translucent core when backlit.`

---

## 5. Prompt-Ready Control-Surface Shapes (for Your Next Generation Prompt)

Per `cinematic-director` rules: **describe pixels & physics, never adjective soup** (no `"cinematic, masterpiece, 8K"`), **one dominant camera move + one primary subject action + one environmental motion + clear end state**, and **targeted concrete negatives**.

### Template A — Keyframe / Still Prompt (Step 8, Mode E)
```text
[Global Style Clause]. [Shot size + lens equivalent + camera angle].
[Character/Subject Identity Lock Clause] positioned at [screen left/right/center, rule of thirds].
[Observable pose + facial micro-behavior + prop position].
[Location + concrete background geometry].
Lighting: [named source + camera-relative direction + shadow ratio in words + rim light color].
Environment accent: [halftone sky/wall ramp, ink speed lines, floating dust/sparks, lens flare streak].
Avoid: glossy plastic 3D shaders, photorealistic skin pores, baked text, letters, gibberish UI, watermarks, extra limbs.
```

### Template B — Image-to-Video Motion Prompt (**S1**, Step 10, Mode F)
```text
[One camera behavior, e.g. "Fast push-in toward Patch's eyes, focal length unchanged" OR "Locked camera"].
Stepped on-twos comic-book animation cadence. [Subject starts in visible pose], then [one primary physical action with direction, speed, and magnitude].
[One environmental reaction, e.g. "blank yellow sticky notes puff outward and curl"].
End with [exact final pose / silhouette / screen position].
Hold identity, hoodie, laptop, ink outlines, halftone dot pattern, and [light direction] unchanged.
Avoid morphing hands, drifting outlines, boiling halftone texture, baked text, logos.
```

### Template C — 3-Frame Impact Flash Overlay / Keyframe (**Style Signature A/F**)
```text
[Global Style Clause]. Hard-threshold posterized comic impact frame: pure ink black foreground silhouettes, flat coral-red (#E8746D) background, diagonal Ben-Day halftone dot shadow gradient across surfaces, sharp hand-drawn jagged speed lines radiating from center impact point, tiny yellow (#FFD166) spark accents. No mid-grey shading, no text, no letters, no watermark.
```

---

## 6. Post-Production Assembly Stack (Exact Formula for *Synergy City*)

Use **HyperFrames / After Effects / CapCut** over your generated 3–6s clean plates to execute the exact *Spider-Verse* polish:

1. **Frame-rate treatment:** Posterize character video tracks to **12 fps ("on-twos")** inside a **24 fps** timeline; keep camera zooms, title snaps, and particle overlays smooth at 24 fps.
2. **Sub-cut rhythm:** Trim each 4–6s generated take into **1.0–2.5s rhythmic beats** (median ~1.3s), keeping **1–2 intentional holds ≥ 3.5s** for comedy/reveal payoffs.
3. **Impact punch:** Drop **2–4 frames** of the posterized coral/black halftone flash + **6–8px camera shake** on the exact hit frame of `WHOOMP!`, `CRUNCH!`, and `ACCEPTANCE CRITERIA?`.
4. **Panel language:** Build **white-gutter slide-ins** (Rollback split panel) and **black-gutter triptychs** (Ninja / monster swell) in HyperFrames/editor, with **3D slanted CMY-offset SFX words** crossing the gutters.
5. **Chromatic aberration title snap:** Enter `ONE TINY CHANGE.` and `4 MIN. EARLIER` with **12–18px red/cyan RGB offset** snapping to **2px crisp fringe** over **0.35s**.
6. **Badge slap on pure black:** Slam Patch's `READ-ONLY` → `TICKET ACCESS` badge onto `#000000` (echoing *Peter Parker* `#18`).
7. **Audio mix:** Cut music dead for **0.8–1.5s** before comedy punchlines and before the big turn; land **pop / ding / whoosh / THOOM** SFX directly on every sticker pop, gutter snap, and impact flash.

---

## 7. Quick Links to Full `rea-video` Analysis Outputs

- **Sunflower MV:** [VIDEO.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/sunflower/VIDEO.md) · [storyboard.jpg](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/sunflower/storyboard.jpg) · [audio.png](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/sunflower/audio.png) · [rhythm.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/sunflower/video/rhythm.md) · [report.html](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/sunflower/report.html)
- **Official Trailer:** [VIDEO.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/trailer/VIDEO.md) · [storyboard.jpg](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/trailer/storyboard.jpg) · [audio.png](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/trailer/audio.png) · [rhythm.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/trailer/video/rhythm.md) · [report.html](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/trailer/report.html)
- **"My Name Is Peter Parker":** [VIDEO.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/peter-parker/VIDEO.md) · [storyboard.jpg](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/peter-parker/storyboard.jpg) · [audio.png](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/peter-parker/audio.png) · [rhythm.md](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/peter-parker/video/rhythm.md) · [report.html](file:///c:/Users/jeffc/Documents/Projects/VideoGen/Trial/Inspiration_Analysis/peter-parker/report.html)

*(Note: To re-run `rea-video` later with VLM auto-tagging or remake planning against a specific video model, set `GEMINI_API_KEY` or run `rea-video plan <dir> --engine <model>` — remember `rea-video remake-run` calls paid APIs, so always dry-run first.)*
