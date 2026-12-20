# Homebox • A machine of its own

A 7:50 narrated technical tour for developers deciding where to run a coding agent. The edit is `homebox` and uses x86-64 Ubuntu footage. The workflow footage and technical narration come from Homebox revision `1e4d33d49d152eba69a3aff0e0a07bc72223c0d8`. The desktop creation sequence uses revision `cdca11729eec40ff9df36b120f39870b3aff8736`. See [narration](script.ts) and [sources](facts.md).

| Start | Chapter | What to watch |
| --- | --- | --- |
| 0:00.000 | A machine of its own | Create `demo-preview` at the CLI, run a guest command, inspect the service, and open its published page. Create `demo-studio` in the Linux app, then return to `demo-preview` and trace its SSH channels. |
| 1:45.751 | Choosing a guest | Base and saved images, autostart, host compatibility, Xcode, nested KVM and the guest agent factory. |
| 3:28.024 | Inside Homebox | Cobra and the React frontend call the same Go service. Lima chooses the host runtime. |
| 4:21.560 | The isolation boundary | Host files, process confinement and two network interfaces. Trace a package download through gVisor. |
| 5:37.794 | Getting in | Relay identity, pinned keys, port defaults, and real Ubuntu desktop footage followed by the display path. |
| 6:54.404 | Delegating access | Follow a Git push through policy and token injection. Close with residual risks and doctor probes. |

## What was filmed

- **0:28 · CLI.** Twelve-fps recorded segments show `box new`, provisioning checkpoints, `box ssh`, `box status` and `box open`. The edit plays the segments at their recorded speed and holds the results. The wait between provisioning checkpoints is omitted and labeled on screen. The terminal filters long output, keeps real exit status, and hides addresses. The capture seeded the fictional Studio Preview page and started its Python service separately over pinned SSH. `box open` loads the real page in a private headless browser. The live forward shown is guest 8000 to host 16300. The diagrams use the defaults for index 1.
- **0:58 · Linux desktop app.** The real list shows the CLI-created `demo-preview`. A separate desktop take shows the Ubuntu create form, the Creating VM banner and the successful result for `demo-studio`. The cut labels the omitted wait and holds on the VM created banner, the Provisioned log line and the Running badge for about five seconds. The capture's provisioning proof records all 12 self-tests passing. The edit then explicitly returns to the running CLI guest. Terminal runs `uname -sm` and creates a marker. Files displays seeded release notes in Monaco over SFTP. Overview shows real resources and listeners. Logs shows the live service journal captured with Follow enabled. Other hosts exercises the pinned remote SSH path through a loopback alias, `demo-lab`, on the same VM.
- **6:22 · Xfce viewer.** Desktop installation and connection are separate plates from the same `demo-preview` guest. The install wait is omitted and labeled. The native viewer shows Xfce with its real black wallpaper, panel, dock and desktop icons. The close-up shows the app confirming a guest-to-host clipboard copy of staged demo text. The one-use bootstrap URL stays private. The diagram traces the app's local viewer proxy, pinned SSH and guest loopback.
- **Diagrams.** The architecture, networking, guest profiles and credential paths describe the implementation. Windows Server 2025 Desktop Experience evaluation was verified on supported x86-64 Ubuntu in the source project. Windows hosting is planned. The macOS guest viewer prototype authenticated and produced black frames. Box-in-box is experimental, and resuming live processes is future work. None of those prototypes appear as live UI in this cut.

Desktop beats use cropped plates, including Logs and the viewer. Terminal typing is the moving recording. The edit adds framing, headings, camera motion and diagrams. The soundtrack uses Kokoro `af_heart` at speed 1 with quiet synthesized cues and no music.

The 60 fps scan of the encoded MP4 flagged 15 deliberate picture changes. The CLI skips its provisioning wait at 33.133 s, changes the terminal framing at 36.700 and 43.917 s, clears the terminal at 44.450 s, displays status at 46.033 s, and cuts to the live preview at 55.317 s. The desktop changes plates at 61.550 s (form), 66.900 s (creating), 69.450 s (provisioned and running), 74.383 s (return to the CLI guest), 80.300 s (Files), 88.483 s (Overview), 91.717 s (Logs), and 95.100 s (Other hosts). The cut at 387.517 s skips the Xfce installation wait.

## Reproduce the Ubuntu cut

Use the Ubuntu desktop for native Homebox builds, app runs, regression tests and capture. For a new take, use an x86-64 host with KVM, Lima, QEMU, the Homebox Linux desktop build dependencies, Xvfb, D-Bus and system Python with GTK/VTE and AT-SPI. The renderer uses headless Chrome, Bun and ffmpeg with libx264 and AAC. Keep the production app and its bundled `box` together. For the three desktop creation plates, build Homebox at `cdca11729eec40ff9df36b120f39870b3aff8736`. Point `HOMEBOX_SOURCE` to that checkout and run from the reel repository:

```sh
export HOMEBOX_SOURCE="${HOMEBOX_SOURCE:-$HOME/projects/homebox}"
(cd "$HOMEBOX_SOURCE" && node desktop/scripts/build.js)
bun install --frozen-lockfile
bun projects/homebox/capture.ts --creation-only
```

The capture runner prints its private take directory under `~/projects/sandbox/tickets/homebox-demo-reel/capture/`. In creation-only mode it sets up an isolated host and drives the real desktop form under Xvfb. It waits for the creation confirmation, verifies that the guest is running and provisioned, then removes its disposable VM. For exact replay, pair these plates with the reviewed CLI, desktop and viewer assets from revision `1e4d33d49d152eba69a3aff0e0a07bc72223c0d8` already published in `footage/`. For a fresh full capture at a selected revision, `--native` also records the CLI-created guest, its preview service and the running app and viewer.

### Review and publish footage locally

Keep raw takes, logs, exported pins and the browser launch URL private. Work in a copy of the take directory under the capture root. Review every CLI segment and plate. The CLI's capture-time filter keeps only lifecycle milestones and selected status rows, substituting `[address hidden]` for listener addresses. The browser plate carries no address bar. Check the native list and Overview listener rows, blocked destination text and Other hosts address in particular. Cover sensitive text in the 2× PNG with a solid sample of the underlying UI background, preserving the recorded geometry and manifest boxes. Also review the viewer's panel and any date or session details. Keep hostnames, IPs, emails, paths containing real usernames and credentials out of every frame. Recheck the edited files at full size before using the allowlists below. The publisher writes local plates and clip frames to the reel's `footage/`, not to an external service.

```sh
: "${creation:?Set creation to the reviewed desktop creation take directory}"
bun projects/homebox/capture.ts --publish-native "$creation" \
  desktop-create-form desktop-creating desktop-created
: "${reviewed:?Set reviewed to the reviewed original workflow take directory}"
bun projects/homebox/capture.ts --publish-cli "$reviewed" cli-workflow \
  cli-create-start cli-create-progress cli-create-ready cli-ssh cli-status cli-open
bun projects/homebox/capture.ts --publish-native "$reviewed" \
  cli-create-start cli-create-ready guest cli-status cli-open cli-browser \
  desktop-list desktop-terminal desktop-files \
  desktop-status desktop-logs desktop-other-hosts desktop-installing desktop-viewer
```

The loader opens the manifest's plates on startup. For exact replay supply all the manifest assets, including the legacy plates it lists. Generate any missing legacy help plates with `bun projects/homebox/capture.ts` using the bundled CLI. Publish the Ubuntu CLI plates afterward to keep its `guest` plate. Only the manifest belongs in Git.

### Mix, render and package

With the assets already published, this phase is headless and uses no Homebox VM or app. Node 22.14+ fills the Kokoro cache and measures trimmed speech at speed 1. The engine uses those exact takes. The oversampled limiter provides AAC peak headroom and preserves timing. The MP4 carries six chapters and an English subtitle track disabled by default.

```sh
set -eu
edit="$HOME/projects/sandbox/tickets/homebox-demo-reel/edit-success"
mkdir -p "$edit/audio" "$edit/tmp"
# Chrome needs a short Unix socket path. This alias keeps its files in the edit directory.
temp_alias="$(mktemp -d "$HOME/.homebox-render.XXXXXX")"
trap 'rm -f "$temp_alias/t"; rmdir "$temp_alias"' EXIT
ln -s "$edit/tmp" "$temp_alias/t"
export TMPDIR="$temp_alias/t"
node --experimental-strip-types projects/homebox/measure.ts
ln -sfn "$PWD/out/audio-homebox/vo" "$edit/audio/vo"
bun run typecheck
bun scripts/audio.ts --edit homebox --voice af_heart --speed 1 --out "$edit/audio"
ffmpeg -y -i "$edit/audio/mix.wav" \
  -af 'aresample=192000,alimiter=limit=0.7586:attack=5:release=60:level=false:latency=true,aresample=48000' \
  -c:a pcm_f32le "$edit/audio/master.wav"
nice -n 10 bun scripts/render.ts video --edit homebox --audio "$edit/audio/master.wav" \
  --preset fast --crf 10 --out "$edit/picture.mp4"
bun projects/homebox/tracks.ts --out "$edit/audio"
ffmpeg -y -i "$edit/picture.mp4" -i "$edit/audio/chapters.ffmeta" -i "$edit/audio/en.srt" \
  -map 0:v -map 0:a -map 2:s -map_metadata 1 -map_chapters 1 -c copy -c:s mov_text \
  -metadata:s:s:0 language=eng -disposition:s:0 0 -movie_timescale 1000 -movflags +faststart "$edit/tracks.mp4"
bun projects/homebox/tracks.ts --optional-captions --input "$edit/tracks.mp4" \
  --out "$edit/homebox-desktop.mp4"
```

Use the [picture and sound gates](../../docs/WORKFLOW.md) to verify the export. The Ubuntu master runs 7:49.568. Headless review covered 940 decoded frames at two per second and every flagged cut. Seven picture samples measured 52.05–58.77 dB PSNR. The AAC track measured −16.1 LUFS integrated and −2.3 dBTP with zero sample lag at six markers. The historical Apple silicon cut ran 7:16 and its live SSH plate returned Linux `aarch64`. That capture follows the original repository version at Homebox `d96074fa6d65ceb93d6403945bedf96ebf3ac5c4`.
