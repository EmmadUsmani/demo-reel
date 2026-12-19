# Homebox • A machine of its own

A 7:48 narrated technical tour for developers deciding where to run a coding agent. The edit is `homebox` and shows Homebox at revision `1e4d33d49d152eba69a3aff0e0a07bc72223c0d8` on x86-64 Ubuntu. See [narration](script.ts) and [sources](facts.md).

| Start | Chapter | What to watch |
| --- | --- | --- |
| 0:00.000 | A machine of its own | Create `demo-preview` at the CLI, run a guest command, inspect the service, and open its published page. See the Linux app, then trace its SSH channels. |
| 1:44.193 | Choosing a guest | Base and saved images, autostart, host compatibility, Xcode, nested KVM and the guest agent factory. |
| 3:26.466 | Inside Homebox | Cobra and the React frontend call the same Go service. Lima chooses the host runtime. |
| 4:20.002 | The isolation boundary | Host files, process confinement and two network interfaces. Trace a package download through gVisor. |
| 5:36.236 | Getting in | Relay identity, pinned keys, port defaults, and real Ubuntu desktop footage followed by the display path. |
| 6:52.846 | Delegating access | Follow a Git push through policy and token injection. Close with residual risks and doctor probes. |

## What was filmed

- **0:28 · CLI.** Twelve-fps recorded segments show `box new`, provisioning checkpoints, `box ssh`, `box status` and `box open`. The edit plays the segments at their recorded speed and holds the results. The wait between provisioning checkpoints is omitted and labeled on screen. The terminal filters long output, keeps real exit status, and hides addresses. The capture seeded the fictional Studio Preview page and started its Python service separately over pinned SSH. `box open` loads the real page in a private headless browser. The live forward shown is guest 8000 to host 16300. The diagrams use the defaults for index 1.
- **0:58 · Linux desktop app.** The real list shows the CLI-created `demo-preview`. The create form and Creating VM banner come from a separate `demo-studio` attempt. The download of Claude Code later failed and its diagnostic screen is omitted. The cut labels the omitted wait and outcome, then explicitly returns to the running CLI guest. Terminal runs `uname -sm` and creates a marker. Files displays seeded release notes in Monaco over SFTP. Overview shows real resources and listeners. Logs shows the live service journal captured with Follow enabled. Other hosts exercises the pinned remote SSH path through a loopback alias, `demo-lab`, on the same VM.
- **6:21 · Xfce viewer.** Desktop installation and connection are separate plates from the same `demo-preview` guest. The install wait is omitted and labeled. The native viewer shows Xfce with its real black wallpaper, panel, dock and desktop icons. The close-up shows the app confirming a guest-to-host clipboard copy of staged demo text. The one-use bootstrap URL stays private. The diagram traces the app's local viewer proxy, pinned SSH and guest loopback.
- **Diagrams.** The architecture, networking, guest profiles and credential paths describe the implementation. Windows Server 2025 Desktop Experience evaluation was verified on supported x86-64 Ubuntu in the source project. Windows hosting is planned. The macOS guest viewer prototype authenticated and produced black frames. Box-in-box is experimental, and resuming live processes is future work. None of those prototypes appear as live UI in this cut.

Desktop beats use cropped plates, including Logs and the viewer. Terminal typing is the moving recording. The edit adds framing, headings, camera motion and diagrams. The soundtrack uses Kokoro `af_heart` at speed 1 with quiet synthesized cues and no music.

The 60 fps motion check flags 15 deliberate picture changes. In the CLI, 33.133 s cuts past the provision wait, 36.700 s changes to the SSH framing, 43.917 s reframes for status, 44.450 s is the captured terminal clear, 46.033 s is the status output appearing, 50.817 s changes to `box open`, and 55.317 s cuts to the real browser result. The desktop switches plates at 61.550, 66.900, 72.833, 78.750, 86.917, 90.167 and 93.533 s. The cut at 385.950 s skips the Xfce installation wait.

## Reproduce the Ubuntu cut

Use the Ubuntu desktop for native Homebox builds, app runs, regression tests and capture. For a new take, use an x86-64 host with KVM, Lima, QEMU, the Homebox Linux desktop build dependencies, Xvfb, D-Bus and system Python with GTK/VTE and AT-SPI. The renderer uses headless Chrome, Bun and ffmpeg with libx264 and AAC. Keep the production app and its bundled `box` together. From the reel repository, with Homebox at the captured revision:

```sh
export HOMEBOX_SOURCE="${HOMEBOX_SOURCE:-$HOME/projects/homebox}"
(cd "$HOMEBOX_SOURCE" && node desktop/scripts/build.js)
bun install --frozen-lockfile
bun projects/homebox/capture.ts --native
```

The capture runner prints its private take directory under `~/projects/sandbox/tickets/homebox-demo-reel/capture/`. It isolates demo state, does the desktop create attempt, records the successful CLI VM and prepares the preview service, then records the running app and viewer. It shuts down and removes its own VMs. A successful future `demo-studio` run requires revising the failed-attempt copy before using the new plates. For the exact historical cut, reuse the reviewed releases already published in `footage/`.

### Review and publish footage locally

Keep raw takes, logs, exported pins and the browser launch URL private. Work in a copy of the take directory under the capture root. Review every CLI segment and plate. The CLI's capture-time filter keeps only lifecycle milestones and selected status rows, substituting `[address hidden]` for listener addresses. The browser plate carries no address bar. Check the native list and Overview listener rows, blocked destination text and Other hosts address in particular. Cover sensitive text in the 2× PNG with a solid sample of the underlying UI background, preserving the recorded geometry and manifest boxes. Also review the viewer's panel and any date or session details. Keep hostnames, IPs, emails, paths containing real usernames and credentials out of every frame. Recheck the edited files at full size before using the allowlists below. The publisher writes local plates and clip frames to the reel's `footage/`, not to an external service.

```sh
: "${reviewed:?Set reviewed to the reviewed take directory}"
bun projects/homebox/capture.ts --publish-cli "$reviewed" cli-workflow \
  cli-create-start cli-create-progress cli-create-ready cli-ssh cli-status cli-open
bun projects/homebox/capture.ts --publish-native "$reviewed" \
  cli-create-start cli-create-ready guest cli-status cli-open cli-browser \
  desktop-list desktop-create-form desktop-creating desktop-terminal desktop-files \
  desktop-status desktop-logs desktop-other-hosts desktop-installing desktop-viewer
```

The loader opens the manifest's plates on startup. For exact replay supply all the manifest assets, including the legacy plates it lists. Generate any missing legacy help plates with `bun projects/homebox/capture.ts` using the bundled CLI. Publish the Ubuntu CLI plates afterward to keep its `guest` plate. Only the manifest belongs in Git.

### Mix, render and package

With the assets already published, this phase is headless and uses no Homebox VM or app. Node 22.14+ fills the Kokoro cache and measures trimmed speech at speed 1. The engine uses those exact takes. The oversampled limiter provides AAC peak headroom and preserves timing. The MP4 carries six chapters and an English subtitle track disabled by default.

```sh
set -eu
edit="$HOME/projects/sandbox/tickets/homebox-demo-reel/edit"
mkdir -p "$edit/audio" "$edit/tmp"
export TMPDIR="$edit/tmp"
node --experimental-strip-types projects/homebox/measure.ts
ln -sfn "$PWD/out/audio-homebox/vo" "$edit/audio/vo"
bun run typecheck
bun scripts/audio.ts --edit homebox --voice af_heart --speed 1 --out "$edit/audio"
ffmpeg -y -i "$edit/audio/mix.wav" \
  -af 'aresample=192000,alimiter=limit=0.7586:attack=5:release=60:level=false:latency=true,aresample=48000' \
  -c:a pcm_f32le "$edit/audio/master.wav"
bun scripts/render.ts video --edit homebox --audio "$edit/audio/master.wav" \
  --preset fast --crf 10 --out "$edit/picture.mp4"
bun projects/homebox/tracks.ts --out "$edit/audio"
ffmpeg -y -i "$edit/picture.mp4" -i "$edit/audio/chapters.ffmeta" -i "$edit/audio/en.srt" \
  -map 0:v -map 0:a -map 2:s -map_metadata 1 -map_chapters 1 -c copy -c:s mov_text \
  -metadata:s:s:0 language=eng -disposition:s:0 0 -movie_timescale 1000 -movflags +faststart "$edit/tracks.mp4"
bun projects/homebox/tracks.ts --optional-captions --input "$edit/tracks.mp4" \
  --out "$edit/homebox-desktop.mp4"
```

Use the [picture and sound gates](../../docs/WORKFLOW.md) to verify the export. The historical Apple silicon cut ran 7:16 and its live SSH plate returned Linux `aarch64`. That capture follows the original repository version at Homebox `d96074fa6d65ceb93d6403945bedf96ebf3ac5c4`.
