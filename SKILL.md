---
name: aura-reel
description: Makes vertical "aura" VFX reels (9:16, 10-80 s) with toy-like block characters, only with code (Three.js) - no Blender, no 3D software, no AI video generator. A hero does almost nothing and the whole world reacts. Use when the user says "make a reel", "aura reel", "block VFX reel", "Roblox-style story video", gives a story idea for such a video, or says "install this skill". Holds the story recipe, picture / light / camera / slow motion / caption / sound rules, a 45-point checklist and a tested render engine with example shots.
---

# Aura reels: block characters, huge VFX, only code

The user brings an idea in one or two sentences. You do the rest: script, characters, shots, sound, final film. Talk to the user in simple words, never about code.

## 0. "Install this skill"
1. If you got a zip: unpack it. The folder with this SKILL.md must end up as `.claude/skills/aura-reel/` inside the user's current folder.
2. Check that Node 20 or newer is there (`node -v`). If not, ask the user to install it from nodejs.org and wait.
3. Make the work folder and test it (never work inside the skill): copy `engine/` to `reel/engine/`, then in `reel/engine/`: `node setup.mjs` (1-3 minutes, downloads the packages and a headless browser, ffmpeg only if it is missing), then `S=.4 Q=.8 node render.mjs still out/test 1.2 6.9`.
4. Look at the test pictures yourself, show them, and say: "Ready." If pictures take more than about 30 s each, the graphics card is not used: say that a film will take long on this computer.
5. **The song, once.** These reels live from one sound: **"Aura Eyes"** (remastered / slowed phonk). It belongs to its makers (released by BRUTAL and MOG), so the file is not in this skill. Say in simple words: "This kind of reel needs the song Aura Eyes. Put your song file into the folder `music` and I use it in every reel, with the drop exactly on the hit. No file? Then I give you a version without the song and you add Aura Eyes inside Instagram or TikTok." Put the file into the `music/` folder of this skill (all later reels find it there) and run `node song.mjs` in `reel/engine/`: it shows the drops. Then: "Tell me your story."
   Never download the song from a video site yourself, and tell the user once that posting it needs the right to use it (a licence, or the song from the app's own music library).

On Windows run the commands in Git Bash, or in PowerShell set the values first: `$env:S=".4"; $env:Q=".8"; node render.mjs ...`.

## 1. A new reel, step by step
Stop and wait for the user where it says WAIT.
1. **Idea.** Take whatever the user has in mind. Any story works: a monster, a handshake that breaks a planet, a hero whose every step destroys the street, a cat nobody may wake. Fill the short form in `references/story.md` yourself and ask only if something important is open (at most 2 questions).
2. **Script.** Every spoken line with its time and what is on screen. Show it in full. WAIT for a yes.
3. **Characters.** Build them, then make pictures from the front, the side, the back and the face (`look.js`). Look at them at full size, fix what is wrong, show them.
4. **Voices.** Give the user the lines as one copy block, one line per speaker, with a tag in brackets for the tone (`references/sound.md`). The user makes them (for example in ElevenLabs) and puts the files into `reel/voices/`. If a voice connector is there, use it only after a clear yes, because it costs credits, and never make a line again without asking. WAIT for the files. No voices wanted? Then captions and effects tell the story: 0.25 s per word plus 0.4 s, no caption on the biggest effect shot, sound words (CHOO!) exactly on the hit.
5. **Shot list**, then the shots one by one: stills first, fix framing and light, then movement (§8).
6. **Small draft** of the whole film with full sound: voices, effects **and the song** (§9). Never show a film without sound. Show it. WAIT for changes.
7. **Final render**, sound, two finished files: with the song, and without it for the song inside the app. Say how long it will take before you start (measure 2 seconds first).
8. **Changes**: the user says the second, what they see and what they want instead. Render only those seconds again and join them (§8).

Own hero, own names, own story in every reel. Learn from the example film, never upload it or copy somebody else's video. Keep the user's hero for the next reels: same name, same clothes, same object.

## 2. Numbers to hit
| | Value |
|---|---|
| Size | 1080x1920, 24 pictures per second |
| Length | 60-80 s for a full story, 10-20 s for one idea |
| Shots | a new picture every 1-2 s, one or two long "wow" shots of 3-5 s |
| First word | at 0.0 s, action already on screen |
| Speech | only 25-50 % of the time, 40-100 words in 70 s. The biggest effect plays without speech |
| Big hits | first at 9-20 s, second at 35-45 s, the largest at 45-65 s (short reel: one hit at about 60 %) |
| Loudness | -14 LUFS, voice on top |

## 3. Picture
- **Characters**: block head, block body, round thick arms and legs, real hands with fingers. Every surface looks like a real material (wool, leather, gold, wood). Face = simple drawn lines, or big real eyes for loud characters.
- **One colour mood per part** with one contrast colour. Colours change only when the story changes: gold day, ice blue, purple night, red fire, pink evening.
- **Light**: strong warm light from the side, dark corners, deep blacks, soft glow, the hero's face always readable. Giants: almost black with a glowing outline.
- **Lens**: faces 28-35 degrees with a very blurred background, wide shots 40-55 from low down, 95 for "above the clouds".
- **Size jumps**: face, then landscape, then face. The back of somebody's head in front makes a giant really giant.

## 4. Camera
- It moves in **every** shot: slow push in on faces (6-12 %), fast pull back on a reveal (0.3-0.5 s), then it keeps drifting.
- Cut on movement. A hit = 2-4 frames of shake, then calm.
- Place it by picture numbers, never by feeling: `X.camAt(point,[x,y],distance,turn,tilt,lens,blur)` puts a point of the world on x, y of the picture (0-1).

## 5. Slow motion
3-5 moments in a 70 s film (1-2 in a short one), only for the hero: the jump, the coat opening, the eyes opening, the tiny touch just before contact, the landing.
- **Shape = rush, float, snap**: speed 1.1-1.6 for 0.2-0.4 s, then 0.10-0.25 for 0.8-2 s, back to 1 within 0.2 s exactly on the hit.
- The camera keeps its normal speed while the world is slow. Hair, cloth, dust and sparks slow down together. Something light must float in the picture, otherwise nobody sees that it is slow.
- Sound gets dull and quiet, one heartbeat, then the hit at full volume.
- Together at most 15 % of the film.

## 6. Captions
Bold serif, white with a dark outline, 1-4 words, change with the voice. They appear and vanish within one frame with a very small pop. 80-92 px normal, 104-116 capitals in cream gold for stressed or shouted words, 119-136 for the hero (blue-white). Hook at the top (y 365-398 of 1920), everything else at y 1322-1395. Never wider than 985 px.

## 7. CHECKLIST: 45 points, true in every reel. Go through it before you show anything
**A. Bodies**
1. Things in the mouth or hand have the right shape and real physics. When the head turns, nothing vanishes and nothing goes through the body.
2. Hands leave a pocket upward through the opening.
3. Feet stay visible, stand on the ground and never slide.
4. Everybody moves all the time: breathing, blinks, weight shift, head turns. Hands act on the words.
5. The mouth moves only while that person speaks. Brows act on the word.
6. Cloth, hair, beard and hanging things react to every move and every hit, and lie on the body, never inside it.
7. Fingers hold things from the sides and never poke through.
8. Hands behind the head are really there, seen from the front and from the back.
9. The hero is broad and easy to recognise from far away. The loud one has huge eyes and rich clothes.
10. At least 5 small details per character: patches, buttons, stitches, buckle, bag.
11. Wool shows fine columns of stitches, softer far away. Hair has two tones and grooves that run in one direction.

**B. World**
12. Near things dark and warm, far things pale and a little blurred.
13. Buildings are all different: height, roof, lit windows, flags.
14. The ground has height and depth: tall grass near the camera, a road or gap where people stand. Nothing grows through a face.
15. The sky is never one flat colour: streaks, a glow, a swirl or a hole.
16. Clouds from above are a rough surface with bumps.
17. No visible seam and no dead straight line in sky or ground.
18. Small sharp parts (cracks, spikes, splinters) are real shapes, not painted on.
19. Something at the picture edge (flag, pole, roof) gives depth and leads the eye to the hero.
20. There is a small joke in the background.

**C. Effects**
21. Bits float in the air in every outdoor shot (leaves, snow, straw, sparks): near ones large and blurred, far ones small.
22. Whenever something breaks, lands, lifts or hits: dust, bits, sparks and light. Always.
23. Contact = flash, star, sparks, shake and sound on the same frame.
24. Flying pieces never cover the face or the caption.
25. Energy lines are thin, bright, uneven and alive.
26. What was hit breaks into pieces that keep flying in the next shots.
27. Black and white ink frames before the biggest hit: exactly 3, each one different.
28. The effect is much bigger than the move that caused it.

**D. Colour and light**
29. Every shot has its own mood that fits the story.
30. Low sun = soft shadow edges. Soft light on faces, hard edge light on giants.
31. A blurred background still has the colours of the real place.
32. Black stays black and hair keeps its colour in every light.
33. Gold and armour never burn out to white: turn the sun a little.
34. Far flying figures stay dark against the sky.
35. Every shot starts from a full reset (`X.base`), so nothing is left over from the shot before.

**E. Camera and time**
36. The camera moves in every shot, no still picture.
37. First word and first action at 0.0 s.
38. 3-5 slow moments with rush, float, snap; one of them is a jump (short reel: at least one slow moment).
39. In the slow part the camera, the cloth and the bits all move; the snap, the hit and the sound are on the same frame.
40. Last picture = first picture, so the reel loops.

**F. Technique**
41. Everything is a function of time, no randomness between frames.
42. Every shot was looked at in full size (S=1, Q=1.2 or more). Small pictures hide mistakes.
43. Jump check on the draft (`check.mjs`): jumps only at cuts and planned hits.
44. Captions checked on their first and last frame: readable, inside the picture, no spelling mistake.
45. Every voice line and effect sits on its picture, also after slow motion (`slow.mjs` gives the real time). The song is in the film and a drop starts exactly on every big hit.

## 8. Engine (`engine/`, copy it to `reel/engine/`)
```
node setup.mjs                                                        # once
S=.5 Q=.8 M=./film_x.js node render.mjs still out/s 0.6 2.4 7.1       # single pictures
S=1 Q=1.5 M=./film_x.js node render.mjs still out/big 7.1             # close check
S=.25 Q=.3 M=./film_x.js LEN=12 node render.mjs video out/draft.mp4 3 # small draft
node check.mjs out/draft.mp4 2,4.2,6                                  # jump check, list = planned cuts
S=1 Q=1 M=./film_x.js LEN=12 node render.mjs video out/film.mp4 3     # final, in the background
node song.mjs                                                         # which song file is used, where its drops are
node sound.mjs sound.json out/sound.wav                               # voices + effects + song, and out/sound_no-song.wav
node finish.mjs out/film.mp4 out/sound.wav ../my-reel_v1.mp4          # finished file with the song
node finish.mjs out/film.mp4 out/sound_no-song.wav ../my-reel_v1_no-song.mp4   # for the song inside the app
```
S = size, Q = quality, M = film file, LEN = seconds, last number = browsers at the same time (3 with a strong graphics card, 1 otherwise). If a render was stopped, start it again with `RESUME=1`.

**One change in a finished film**: `... node render.mjs video out/fix.mp4 3 41 43.5` renders only 41-43.5 s, then replace that part with ffmpeg (cut on full frames, `trim=start_frame=`), and run `finish.mjs` with the next number.

| File | What |
|---|---|
| `starter.js` | **copy this for a new film**: 5 commented shots, 11.6 s, with captions, a hit and a slow jump |
| `film_wild.js`, `ex_wild.js` | monster over a town, handshake that breaks a planet, steps that destroy everything |
| `film_guard.js`, `guard.js`, `parts_guard.mjs`, `museum.js` | **example of an own character and own places**, without voices: a night guard sneezes in a museum and the city freezes (LEN=10.6, sound list `sound.guard.json`) |
| `film_example.js`, `ex_*.js` | a full story with 40 shots. Which shot shows which effect: `references/effects.md` |
| `library.js` | `library(F)` gives X with all helpers of the examples |
| `setup.js`, `base.js` | world, cameras, hands, jump, dust; moods and small math helpers |
| `cast.js`, `parts_cast.mjs`, `parts.mjs` | characters: joints and colours; shapes. After a shape change: `node bake.mjs <shape name>` |
| `town.js`, `world.js`, `space.js`, `sets.js` | houses, stall, townspeople, comet, field, castle, mountains, sky, planet, rocks |
| `fx.js` | particles: Kind 0 sparks, 1 smoke and dust, 2 soft flakes |
| `song.mjs`, `sound.mjs` | finds the song and its drops and puts them on the hits; effects, voices, loudness |
| `captions.js`, `slow.js`, `nphys.js` | captions, slow motion, cloth and hanging things |

**How to work**: read `starter.js` first, then only the example shots you need. Make one shot, look at the picture, fix it, go on. The reel must not look like the examples: own hero, own place, own colours, own bits in the air.

**New character**: copy `guard.js` to `<name>.js` and `parts_guard.mjs` to `parts_<name>.mjs` (or take the closest one from `cast.js` and `parts_cast.mjs`), change shapes, colours, hair, clothes and object, give the shapes new names, run `node bake.mjs`. Add the character to the list A in `look.js` and look at it: number 5 in the list = `S=.6 Q=1.2 M=./look.js node render.mjs still out/look 50 51 52 53 54 54.7` (front, three-quarter, side, back, face, expression). In the film file: `const HE=X.own("hero",hero())`, then `X.base(mood,"b",HE)` shows it and every other shot hides it. Never change `setup.js` for this.

**New place**: `museum.js` shows a hall and a city street. Build it as one group, `const H=X.own("hall",hall())`, and call `X.base(mood,"none",HE,H)`: "none" hides both landscapes. Materials, faces, moods and light for rooms: `references/build.md`.

**Typical faults**: colours green or purple in the dark = mood too strong. Dotted patterns = quality too low, look at Q 1.2. A pale flying thing = too far away, bring it closer and make it smaller. A hand is missing = it is hidden in the pocket (`N.arm[i].hand.visible=true`). Light rings fall apart into thin lines = quality too low, fine from Q 1. A vertical smear in the bits = their speed changes during the shot, keep it constant.

## 9. The song: in every reel
`sound.mjs` does it by itself, no setting needed:
- It takes the song from `music/` (this skill's folder, or `reel/music/`), finds the drops, and lays them out: a quiet first beat under the first line, calm parts under the talking, the build before the hit, **the drop on the contact frame**, silence or calm after it. The song goes down under every voice and gets dull in slow motion.
- Name the big hits so that it never guesses: `"music":{"hits":[17.25,31.67,54.58]}` in `sound.json`, in seconds of the finished film (after slow motion). 1 hit in a short reel, 2-3 in a full story, the biggest last. The last hit gets the strongest drop.
- Read the list it prints: every line "DROP on the hit" must have the second of the contact frame. Leave 3 s before a big hit without a new sentence, so the build can be heard.
- `"NO SONG FILE"` in the output = its own beat was used. The film has full sound then, but it is not the sound of this kind of reel: tell the user, ask for the file, and run the two commands again. No new picture is needed.
- The user wants the song inside Instagram or TikTok: give the `_no-song` file and the second where the drop has to land (printed in the last line).


---

# 10. Ijul's project rules and collaboration contract

These rules are specific to this project and take priority over generic defaults when they do not conflict with the engine's technical requirements.

## User communication and working style
- The user communicates in Indonesian. Reply in natural, concise Indonesian; casual "bro" is acceptable because the user uses it. Avoid stiff technical language unless explaining a technical step.
- Be direct, decisive, and action-oriented. The user prefers the assistant to inspect and change project files directly when access is available, then report what was actually changed.
- Do not make the user search through a large file for a tiny edit. When a source file needs correction, provide or apply a complete replacement, or make the edit directly in the repository.
- Do not ask the user to repeat information already given or already available in project files and conversation context.
- Ask only when a genuinely essential creative decision is missing. Do not turn a clear instruction into a long questionnaire.
- Do not say "wait" and then leave the user without a meaningful update. If work takes time, report concrete checkpoints and distinguish completed, running, failed, and not-yet-started tasks.
- Never claim a render, upload, test, or deployment succeeded unless its actual result was checked. A successful workflow does not automatically prove that the visual output is correct; inspect the rendered images/video.
- When the user says stop, stop all further edits, renders, and workflow actions immediately.
- The user often works from an Android phone. Prefer workflows that can be managed from a phone and avoid requiring desktop-only manual steps where a practical alternative exists.
- Prefer free or low-cost tools and disclose any payment, credit, or paid-tier requirement before asking the user to use it. Do not assume a service is free.
- Do not recommend Replit as the default coding environment; the user previously rejected it because it is paid.
- The user wants finished implementation, not a list of vague next steps. When direct repository access is available and the request is clear, make the change and verify it.

## Project identity and intended product
- Project working name: **Roblox AI Comedy Studio Full Auto**.
- The long-term goal is a Claude-compatible skill plus a remote MCP connector for the Roblox Aura rendering backend.
- Desired user experience: the user should be able to provide a TTS voiceover (VO) as the main input. The system should then help build the comedy story and scene plan, create or reuse characters and environments, animate character actions, select camera positions and movement, synchronize the visuals to the VO, render the video, and return the finished output.
- The user wants the system to minimize app switching. Do not tell the user that the pipeline is fully automatic until the MCP tools actually support the complete workflow end to end.
- Current MCP server is only a basic connectivity/status proof (engine_status and /health). Do not describe it as a complete render-control connector. Before calling the backend "full auto", implement and test tools for asset/scene setup, render job submission, job status, artifact listing/download, and error reporting.
- Keep the render engine and the skill instructions separate: the skill explains decisions and workflow; the engine performs deterministic scene construction and rendering; the MCP connector exposes supported engine actions to Claude.
- Preserve the existing engine architecture and tested rendering setup. Do not casually replace the renderer or reduce quality to make a test pass.

## Story and video workflow
- The user's preferred visual format is Roblox-style 3D comedy, with clear character acting, readable facial expressions, expressive movement, and cinematic camera work.
- The user prefers a prompt-to-image then image-to-video workflow when using an external video generator. Scene image prompts must describe the character, action, camera framing, lighting, and the full environment/background; do not leave the background unspecified.
- The user selected Google Flow as the image-to-video generator. Write prompts to suit Flow. Do not invent a duration control if the selected Flow/Veo interface does not expose one; use the actual duration controls available in that interface and keep prompts consistent with them.
- For every scene, keep character identity, clothing, hair, accessories, scale, and environment continuity consistent. Make facial expressions visibly readable rather than hidden by hair, shadows, or camera angle.
- When preparing a scene plan, include: scene purpose, exact action, character expression, environment/background, camera framing and movement, lighting/colour mood, and the VO line or timing that drives the action.
- Do not jump ahead to later scenes when the user says to work on the current scene first. Finish and confirm the current scene before moving on.
- Provide TTS-ready dialogue as clean copyable lines, with speaker and delivery tone clearly labelled. Keep VO timing and visual beats aligned.
- The user has previously requested three Shorts-style uploads per day and asked about YouTube monetization thresholds. Do not promise monetization from upload frequency or subscriber count alone; distinguish eligibility requirements from guaranteed earnings.

## Character design: important separation
- A character's visual design must come from the user's supplied reference image and explicit written design notes, not from an existing sample hero in the skill.
- Existing skill characters (including Nox) may be used only as technical references for compatible rigging, scale, animation hooks, face controls, and renderer conventions. They are NOT the target design and must not be copied as the new main character.
- Do not treat the experimental ijul.js currently in this repository as the approved final MC. It was an exploratory adaptation and the user explicitly said it is not the character they want. Do not present its render as final or continue polishing it as the definitive design without a new approved reference.
- When the user supplies the original reference image in another ChatGPT account/session, inspect it first and translate its visible features into a precise character specification before coding. Preserve the silhouette, face/skin tone, hairstyle, outfit shapes, accessories, and front/back details. Do not invent missing details.
- The earlier written MC brief (to be checked against the actual reference image when available): black shirt; long black coat reaching approximately the knees; necklace below the neck; long black trousers; black shoes; layered black hair with long fringe (not generic spikes); a dangling earring on the character's right ear from the character's own point of view. The face must retain a natural visible skin tone; black clothing and black hair do not mean a black face.
- The user expects the character to use the engine's established character format and remain compatible with its rig, expressions, animation, and render pipeline, while retaining the user's own design. Technical compatibility must not override the reference's appearance.
- Before a character is called finished, render and inspect front, three-quarter, side, back, and face/expression views at full quality. Check skin tone, hair silhouette, eye/mouth readability, accessory placement, coat length, material colour, and intersections. Show the user the actual result and wait for approval before treating it as canonical.
- Keep a stable character identity across future videos after the user approves it. Do not silently change the design between scenes or episodes.

## Rendering and quality rules
- Keep final renders at the engine's full-quality settings (normally S=1 Q=1 or higher when the engine supports it). Lower settings are allowed only for explicitly labelled quick previews or diagnostics, never as a substitute for the final.
- A quick engine test proves that the pipeline runs; it does not prove that a character design is correct or that a finished film is production-ready.
- Inspect visual artifacts at full size. Look for incorrect skin/material colours, shadow contamination, missing accessories, clipping, floating feet, broken hands, unreadable expressions, hair intersections, camera framing errors, and scene continuity errors.
- Keep a record of the exact commit, workflow run, render settings, and artifact link for each verified output. State clearly if an artifact was not uploaded or cannot be opened.
- Never overwrite the only approved reference or a previously approved character without keeping a recoverable version.

## Handoff to another ChatGPT account
- If the user moves this project to another ChatGPT account, start by reading this SKILL.md and the repository's current state. Do not assume prior chat attachments are available in the new account.
- Ask the user to upload the original MC reference PNG in that new chat if it is not attached there. The written brief above is a fallback, not a replacement for visual inspection.
- First task in the new account: create the intended MC from the supplied PNG using the engine's native character format, then render a full-quality character sheet for approval. Do not continue the experimental Ijul design as if it were approved.
- Keep the user's workflow preferences above active throughout the handoff. The user should not have to explain the project history from zero.

