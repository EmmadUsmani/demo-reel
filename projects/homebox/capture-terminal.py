"""Film the actual CLI in a VTE PTY on the capture runner's private Xvfb."""

from contextlib import contextmanager
import json
import os
import re
from pathlib import Path
import shlex
import signal
import subprocess
import sys
import time

import gi
gi.require_version("Gtk", "3.0")
gi.require_version("Gdk", "3.0")
gi.require_version("GdkX11", "3.0")
gi.require_version("Vte", "2.91")
from gi.repository import Gdk, GdkX11, GLib, Gtk, Pango, Vte

bundle, output = map(Path, sys.argv[1:])
scratch = Path.home()
if (os.environ.get("HOMEBOX_HOME") != str(scratch / "b")
        or not scratch.name.startswith(".hb-demo.") or not os.environ.get("DISPLAY")):
    raise RuntimeError("Start terminal capture with the private Xvfb runner")
vm = "demo-preview"
status = scratch / "command-status"
shots = {}
segments = []

# Keep the command's exit status. For the reel, show the CLI's own lifecycle
# milestones and status rows that don't contain addresses or machine identity.
rc = scratch / "capture.bashrc"
rc.write_text(r"""
PS1='$ '
PROMPT_COMMAND='printf "%s\n" "$?" > "$CAPTURE_STATUS"'
box() {
    case "$1" in
        new)
            command box "$@" 2>&1 | tee "$CAPTURE_DIAGNOSTICS" |
              grep --line-buffered -E '^(Creating|Restarting|Provisioning|Provisioned) demo-preview([ :]|$)'
            return "${PIPESTATUS[0]}"
            ;;
        status)
            command box "$@" |
              grep -E '^(VM|State|Uptime|Nested virtualization|Doctor|Provisioned|Guest load|Guest memory|Root disk|TCP listener)[[:space:]]' |
              sed -E 's/([0-9]{1,3}[.]){3}[0-9]{1,3}/[address hidden]/g; s/:: port/[address hidden] port/'
            return "${PIPESTATUS[0]}"
            ;;
        *) command box "$@" ;;
    esac
}
""")

# Give box open a private xdg-open launcher. The browser runs
# headlessly with a fresh profile and captures the page it actually opens.
opener = scratch / "bin/xdg-open"
opener.parent.mkdir(exist_ok=True)
chrome_tmp = scratch / "chrome-tmp"
chrome_tmp.mkdir(exist_ok=True)
opener.write_text(
    "#!/bin/bash\nset -euo pipefail\n"
    '[[ "$1" =~ ^http://127\\.0\\.0\\.1:[0-9]+/$ ]]\n'
    f"export TMPDIR={shlex.quote(str(chrome_tmp))}\n"
    f"exec google-chrome --headless --no-proxy-server --disable-background-networking --no-first-run "
    f"--no-default-browser-check --user-data-dir={shlex.quote(str(scratch / 'chrome'))} "
    f"--window-size=1440,900 --force-device-scale-factor=2 "
    f"--screenshot={shlex.quote(str(output / 'cli-browser.png'))} --dump-dom \"$1\" "
    f">{shlex.quote(str(output / 'browser.html'))} 2>{shlex.quote(str(output / 'browser.log'))}\n"
)
opener.chmod(0o700)

window = Gtk.Window(title="Studio Terminal")
window.set_default_size(1440, 900)
terminal = Vte.Terminal()
terminal.set_font(Pango.FontDescription("DejaVu Sans Mono 16"))
terminal.set_scrollback_lines(2000)
background, foreground = Gdk.RGBA(), Gdk.RGBA()
background.parse("#0b0d11")
foreground.parse("#e6e8ee")
terminal.set_colors(foreground, background, [])
window.add(terminal)
window.show_all()


def tick():
    while Gtk.events_pending():
        Gtk.main_iteration_do(False)


def wait_for(check, label, seconds=30):
    deadline = time.monotonic() + seconds
    while time.monotonic() < deadline:
        tick()
        if check():
            return
        time.sleep(0.06)
    raise RuntimeError(f"Timed out waiting for {label}")


def screen_text():
    return terminal.get_text_format(Vte.Format.TEXT) or ""


def shot(name, markers):
    native = window.get_window()
    pixbuf = Gdk.pixbuf_get_from_window(native, 0, 0, native.get_width(), native.get_height())
    if not pixbuf or (pixbuf.get_width(), pixbuf.get_height()) != (2880, 1800):
        raise RuntimeError("Expected a native 2880×1800 terminal framebuffer")
    rows = screen_text().splitlines()
    w, h = map(int, (terminal.get_char_width(), terminal.get_char_height()))
    boxes = {"screen": {"x": 0, "y": 0, "w": 1440, "h": 900}}
    for key, marker in markers.items():
        line, text = next((i, row) for i, row in enumerate(rows) if marker in row)
        boxes[key] = {"x": 1 + text.index(marker) * w, "y": 1 + line * h,
                      "w": len(marker) * w, "h": h}
    file = name + ".png"
    pixbuf.savev(str(output / file), "png", [], [])
    shots[name] = {"file": file, "w": 1440, "h": 900, "scrollY": 0, "boxes": boxes}
    (output / "terminal-shots.json").write_text(json.dumps(shots, indent=2) + "\n")


@contextmanager
def record(name):
    native = window.get_window()
    segment = output / (name + ".mp4")
    log = segment.with_suffix(".ffmpeg.log")
    with log.open("w") as stderr:
        recorder = subprocess.Popen([
            "ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "warning", "-n",
            "-f", "x11grab", "-window_id", str(GdkX11.X11Window.get_xid(native)),
            "-draw_mouse", "0", "-framerate", "24", "-i", os.environ["DISPLAY"],
            "-vf", "scale=1440:900", "-an", "-c:v", "libx264", "-threads", "4",
            "-preset", "ultrafast", "-pix_fmt", "yuv420p", str(segment),
        ], stderr=stderr)
        try:
            time.sleep(0.6)
            if recorder.poll() is not None:
                raise RuntimeError(f"ffmpeg did not start; see {log}")
            yield
            time.sleep(0.7)
        finally:
            if recorder.poll() is None:
                recorder.send_signal(signal.SIGINT)
            recorder.wait(timeout=15)
    if not segment.stat().st_size:
        raise RuntimeError(f"Empty video segment: {segment}")
    segments.append(segment)


def submit(command):
    status.unlink(missing_ok=True)
    for char in command:
        terminal.feed_child(char.encode())
        tick()
        time.sleep(0.045)
    terminal.feed_child(b"\r")


def check_command(label, seconds=60):
    wait_for(lambda: status.is_file() and status.read_text().strip(), label, seconds)
    if status.read_text().strip() != "0":
        raise RuntimeError(f"{label} failed with status {status.read_text().strip()}")


def prepare_guest():
    subprocess.run([bundle / "box", "ssh", vm, "--", """set -eu
touch ~/.hushlogin
printf '\n%s\n' "PS1='studio > '" >> ~/.bashrc
sudo install -d -m 755 /opt/studio
sudo tee /opt/studio/release-notes.md >/dev/null <<'EOF'
# Studio Preview

- Run the preview on port 8000.
- Open it from the host to check the release.
- Follow the service logs during testing.
EOF
sudo tee /opt/studio/index.html >/dev/null <<'EOF'
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Studio Preview</title>
<style>
body { margin: 12vh auto; max-width: 38rem; padding: 3rem; background: #101722;
       color: #e3eef9; font: 22px/1.6 system-ui, sans-serif; }
h1 { line-height: 1.1; font-size: 3rem; }
</style>
<h1>Studio Preview</h1>
<p>The development server is running inside the Homebox VM.</p>
</html>
EOF
sudo tee /opt/studio/preview.py >/dev/null <<'EOF'
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

class Preview(SimpleHTTPRequestHandler):
    def log_message(self, pattern, *args):
        print(pattern % args, flush=True)

with ThreadingHTTPServer(("", 8000), Preview) as server:
    print("Preview ready on port 8000", flush=True)
    server.serve_forever()
EOF
sudo systemd-run --unit=demo-preview --property=WorkingDirectory=/opt/studio \
  python3 /opt/studio/preview.py
"""], check=True, timeout=30)
    url = subprocess.check_output([bundle / "box", "open", vm, "--print"],
                                  text=True, timeout=30).strip()
    if not re.fullmatch(r"http://127\.0\.0\.1:\d+/", url):
        raise RuntimeError("The demo server must publish on loopback")
    def server_ready():
        result = subprocess.run(["curl", "--noproxy", "*", "-fsS", "--max-time", "2", url],
                                capture_output=True, text=True)
        return "The development server is running" in result.stdout
    wait_for(server_ready, "loopback preview server", 25)


environment = dict(
    os.environ, PATH=f"{opener.parent}:{bundle}:{os.environ['PATH']}", TERM="xterm-256color",
    CAPTURE_STATUS=str(status), CAPTURE_DIAGNOSTICS=str(output / "cli-provision.log"),
)
started, _ = terminal.spawn_sync(
    Vte.PtyFlags.DEFAULT, str(scratch), ["/bin/bash", "--noprofile", "--rcfile", str(rc), "-i"],
    [f"{key}={value}" for key, value in environment.items()],
    GLib.SpawnFlags.DEFAULT, None, None, None,
)
if not started:
    raise RuntimeError("Could not start the capture terminal's shell")
wait_for(lambda: status.exists(), "private shell prompt")
command = f"box new {vm} --cpus 2 --memory 4 --disk 19"
with record("cli-create-start"):
    submit(command)
wait_for(lambda: f"Creating {vm}" in screen_text(), "real box new progress", 900)
with record("cli-create-progress"):
    shot("cli-create-start", {"command": command, "output": f"Creating {vm}"})
check_command("box new", 2700)
with record("cli-create-ready"):
    shot("cli-create-ready", {"command": command, "output": f"Provisioned {vm}"})

prepare_guest()

for action, args, marker in [
    ("ssh", "-- uname -sm", "Linux x86_64"),
    ("status", "", "port 8000"),
    ("open", "", f"box open {vm}"),
]:
    command = f"box {action} {vm}" + (f" {args}" if args else "")
    # Clear off-camera before the longer status output so the command stays on-screen.
    if action == "status":
        submit("clear")
        check_command("clear")
    with record("cli-" + action):
        submit(command)
        check_command(command)
        wait_for(lambda: marker in screen_text(), marker)
        markers = {"command": command, "output": marker, "focus": marker}
        shot("guest" if action == "ssh" else "cli-" + action, markers)
        if action == "open":
            html = (output / "browser.html").read_text()
            if "The development server is running inside the Homebox VM." not in html:
                raise RuntimeError("box open did not load the guest preview in the private browser")
            shots["cli-browser"] = {"file": "cli-browser.png", "w": 1440, "h": 900,
                                    "scrollY": 0, "boxes": {}}
            (output / "terminal-shots.json").write_text(json.dumps(shots, indent=2) + "\n")

playlist = output / "cli-segments.txt"
playlist.write_text("".join(f"file '{segment.name}'\n" for segment in segments))
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-n", "-f", "concat", "-safe", "1",
                "-i", playlist, "-c", "copy", output / "cli-sequence.mp4"], check=True)
