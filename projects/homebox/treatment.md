# Homebox • A machine of its own

A narrated technical tour for developers deciding where to run a coding agent. The cut runs seven minutes and sixteen seconds. Follow one change from a laptop to a guest, then trace the same connection in both directions. Based on [Homebox main](https://github.com/EmmadUsmani/homebox/tree/d96074fa6d65ceb93d6403945bedf96ebf3ac5c4). See [sources](facts.md) and [voice script](script.ts).

| Scene | Beat | Narration direction | Picture |
| --- | --- | --- | --- |
| title, premise | An agent needs freedom to install and test | Give it a machine of its own. | Homebox name, laptop and isolated guest |
| session | The developer's loop | Create, connect, run a server and inspect its state. | Real terminal plates, annotated workflow |
| workspace | Two ways in | Switch between the CLI and desktop. Follow status, logs and files. | Diagram of the app’s SSH channels |
| images | Start fresh or reuse work | Which parts of yesterday's machine should survive? | Disk lineage and memory |
| profiles | Choose a guest | Match Ubuntu, macOS or Windows to the work and the host. | Host and guest paths |
| nested | Development inside the guest | Where do Android and an inner VM fit? | Nested boundaries |
| core | Follow one create request | Both entry points share the Go service. | Package flow |
| hosts | Launch and confine | See how the same driver reaches different hardware. | Split host paths |
| files | Assume root in the guest | Which files can the agent touch? | Disk boundaries |
| egress | Follow two packets | Fetch a package, then try a private destination. | Animated gateway routes |
| ssh | Follow an incoming connection | Who answers your laptop and how do you know? | Relay, pin and ports |
| display | Open a desktop | Follow one frame through the tunnel. | Display paths |
| github | Push a change | Grant the operation while keeping the token outside. | Credential flow |
| limits, end | Decide what to put inside | What can still leave the machine? | Threat model and closing frame |

## Capture and editorial choices

Use the engine's long-form News Digest approach. Diagrams explain mechanisms and are never simulated UI. Real terminal footage must use an isolated demo home and current CLI, headlessly. No personal machines, visible desktop, personal credentials or home-network details. Provisioning is omitted. Separate the supported paths from spikes and future work. The soundtrack uses local Kokoro af_heart at speed 1 and restrained diagram cues. No music.

## The finished cut

| Start | Chapter | What to watch |
| --- | --- | --- |
| 0:00 | A machine of its own | Why a failing test leads to a separate guest. The CLI, Wails, xterm.js and Monaco. |
| 1:18 | Choosing a guest | Base and saved images, autostart, host compatibility, Xcode, nested KVM and the guest agent factory. |
| 3:00 | Inside Homebox | Cobra and the React frontend reach one Go service. Lima chooses the host runtime. |
| 3:54 | The isolation boundary | Host files, process confinement and two network interfaces. Follow a package download through gVisor. |
| 5:10 | Getting in | Process checks at the relay, key checks on the laptop, static forwards and desktop traffic over SSH. |
| 6:21 | Delegating access | Follow a Git push through policy and token injection. Close with residual risks and doctor probes. |

The 7:16 cut uses six real CLI plates. The recorded SSH command returned Linux aarch64 on a disposable Ubuntu guest during provisioning. The five other plates show the CLI's own help. Headless xterm.js shows verbatim output with a plain dollar prompt and no personal shell configuration. The example commands on the left are instructions. The server launch, provisioning progress, desktop app, network probes and other guest systems are explained with diagrams. No interactive desktop footage or accelerated operations are shown. The macOS display prototype produced a black screen. Box-in-box is experimental, Windows hosting is planned, and sleep with live process state is future work.

## Reproduction on Apple silicon

Use Go, Lima, Chrome, ffmpeg, Node 22.14 and Bun. Build Homebox at the revision above with its desktop frontend dependencies installed (for xterm.js). Start in the demo-reel root after installing its dependencies. Use a short checkout path for Lima's Unix sockets. The disposable state below belongs solely to this recording. Provisioning downloads the guest image and tooling.

```sh
set -eu
export HOMEBOX_SOURCE="${HOMEBOX_SOURCE:-$HOME/projects/homebox}"
engine="$PWD"
mkdir -p out/cli
(cd "$HOMEBOX_SOURCE" && go build -o "$engine/out/cli/box" ./cmd/box)
bun projects/homebox/capture.ts
export HOMEBOX_DEMO_HOME="$(mktemp -d "$engine/out/vXXXXXX")"
(
  export HOME="$HOMEBOX_DEMO_HOME" HOMEBOX_HOME="$HOMEBOX_DEMO_HOME/b"
  export LIMA_HOME="$HOMEBOX_HOME/lima" XDG_CACHE_HOME="$HOME/cache"
  "$engine/out/cli/box" host init --no-lan
  "$engine/out/cli/box" new demo-reel --force-provision
)
bun projects/homebox/capture.ts --live
(
  export HOME="$HOMEBOX_DEMO_HOME" HOMEBOX_HOME="$HOMEBOX_DEMO_HOME/b"
  export LIMA_HOME="$HOMEBOX_HOME/lima" XDG_CACHE_HOME="$HOME/cache"
  "$engine/out/cli/box" rm -f demo-reel
)
node --experimental-strip-types projects/homebox/measure.ts
bun run typecheck
bun scripts/audio.ts --edit homebox
ffmpeg -y -i out/audio-homebox/mix.wav \
  -af "aresample=192000,alimiter=limit=0.7586:attack=5:release=60:level=false:latency=true,aresample=48000" \
  -c:a pcm_f32le out/audio-homebox/master.wav
bun scripts/render.ts video --edit homebox --audio out/audio-homebox/master.wav --preset fast --out out/homebox-picture.mp4
bun projects/homebox/tracks.ts
ffmpeg -y -i out/homebox-picture.mp4 -i out/audio-homebox/chapters.ffmeta -i out/audio-homebox/en.srt \
  -map 0:v -map 0:a -map 2:s -map_metadata 1 -map_chapters 1 -c copy -c:s mov_text \
  -metadata:s:s:0 language=eng -disposition:s:0 0 -movflags +faststart out/homebox-tracks.mp4
bun projects/homebox/tracks.ts --optional-captions
```

Use the [picture and sound checks](../../docs/WORKFLOW.md) before delivery. The measurement step runs Kokoro in Node because the local Bun process crashed during inference. The engine mixer uses those same cached takes. Durations in the timeline come from the measured speech. The chapter dividers are silent apart from the transition cues. The first mix measured −1.4 dBTP. The oversampled limiter leaves headroom for AAC while preserving timing and −16 LUFS. The final pass copies the picture and sound, adding six chapter markers and optional English captions. Caption breaks follow pauses measured in the voice track. Recheck their offsets after any voice change.
