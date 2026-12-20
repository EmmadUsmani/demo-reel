"""Record the production GTK app on the capture runner's private Xvfb."""

import ctypes
import importlib.util
import json
import os
import re
import subprocess
import sys
import time
from pathlib import Path

source, output = map(Path, sys.argv[1:3])
(phase,) = sys.argv[3:]
if phase not in {"create", "preview"}:
    raise ValueError("Choose the desktop create or preview phase")
sys.path.insert(0, str(source / "desktop/scripts"))
spec = importlib.util.spec_from_file_location("verify_linux", source / "desktop/scripts/verify-linux.py")
ui = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ui)
Atspi = ui.Atspi
bundle = source / "desktop/dist/homebox-linux"
box = bundle / "box"
vm = "demo-preview"
state = Path(os.environ["HOMEBOX_HOME"])
if state != Path.home() / "b" or not Path.home().name.startswith(".hb-demo.") or not os.environ.get("DISPLAY"):
    raise RuntimeError("Start native capture with the private Xvfb runner")
shot_index = output / "native-shots.json"
shots = json.loads(shot_index.read_text()) if phase == "preview" else {}


def cli(*args, timeout=30):
    return subprocess.check_output([box, *args], text=True, timeout=timeout)


def guest(command, timeout=30):
    return cli("ssh", vm, "--", command, timeout=timeout)


def native_shot(name, *anchors):
    time.sleep(0.35)
    _, native = ui.x11_window(app.pid, "homebox")
    pixels = ui.Gdk.pixbuf_get_from_window(native, 0, 0, native.get_width(), native.get_height())
    if not pixels:
        raise RuntimeError("Homebox X11 window has no capturable pixels")
    scale = 2
    w, h = pixels.get_width() // scale, pixels.get_height() // scale
    boxes = {"screen": {"x": 0, "y": 0, "w": w, "h": h}}
    menu = next(node for node in ui.descendants(window) if node.get_role_name() == "menu bar")
    menu_height = Atspi.Component.get_extents(menu, Atspi.CoordType.WINDOW).height
    for key, node in anchors:
        rect = Atspi.Component.get_extents(node, Atspi.CoordType.WINDOW)
        rect.y += menu_height
        if not (0 <= rect.x < w and 0 <= rect.y < h and rect.width > 0 and rect.height > 0):
            raise RuntimeError(f"Offscreen anchor {name}/{key}: {rect.x},{rect.y} in {w}x{h}")
        boxes[key] = {"x": rect.x, "y": rect.y, "w": min(rect.width, w - rect.x),
                      "h": min(rect.height, h - rect.y)}
    file = name + ".png"
    pixels.savev(str(output / file), "png", [], [])
    shots[name] = {"file": file, "w": w, "h": h, "scrollY": 0, "boxes": boxes}
    if phase == "preview":
        save_shot_index()
    print(f"Captured {name} ({w}x{h} at {scale}x)", flush=True)


def save_shot_index():
    pending = shot_index.with_suffix(".json.part")
    pending.write_text(json.dumps(shots, indent=2) + "\n")
    pending.replace(shot_index)


class Keyboard(ui.Keyboard):
    def type(self, text):
        punctuation = {" ": "space", "-": "minus", ".": "period", "/": "slash"}
        for character in text:
            self.key(punctuation.get(character, character))

    def scroll_down(self, node):
        rect = Atspi.Component.get_extents(node, Atspi.CoordType.SCREEN)
        self.xtst.XTestFakeMotionEvent.argtypes = [ctypes.c_void_p, ctypes.c_int, ctypes.c_int,
                                                   ctypes.c_int, ctypes.c_ulong]
        self.xtst.XTestFakeButtonEvent.argtypes = [ctypes.c_void_p, ctypes.c_uint,
                                                   ctypes.c_int, ctypes.c_ulong]
        scale = int(os.environ["GDK_SCALE"])
        x, y = (rect.x + rect.width // 2) * scale, (rect.y + rect.height // 2) * scale
        self.xtst.XTestFakeMotionEvent(self.display, -1, x, y, 0)
        for _ in range(3):
            self.xtst.XTestFakeButtonEvent(self.display, 5, True, 0)
            self.xtst.XTestFakeButtonEvent(self.display, 5, False, 0)
        self.x11.XFlush(self.display)


def tab(name):
    ui.press(window, name, "page tab")


def capture_creation():
    name = "demo-studio"
    ui.named(window, "No VMs on this host", "heading")
    ui.press(window, "Set up this host")
    ui.operation(window, "Host setup complete", "Host setup failed", 60)
    if json.loads((state / "host.json").read_text())["lan"]:
        raise RuntimeError("Capture host unexpectedly publishes to the LAN")
    ui.press(window, "Dismiss progress")
    ui.press(window, "New VM")
    ui.enabled(window, "Create VM")
    keyboard = Keyboard(app.pid)
    for label, value in [("VM name", name), ("CPUs", "2"), ("Memory (GiB)", "4"), ("Disk (GiB)", "19")]:
        ui.enter(window, keyboard, label, value)
    native_shot("desktop-create-form", ("form", ui.named(window, "New VM", "dialog")),
                ("create", ui.enabled(window, "Create VM")))
    ui.press(window, "Create VM")
    message = ui.visible_text(window, "Creating VM…")
    native_shot("desktop-creating", ("progress", message))
    success = f"VM created · {name}"
    ui.operation(window, success, "VM creation failed", 2700)
    row = f"{name}.*\\brunning"
    ui.named(window, row, "button", 60)
    log = ui.visible_text(window, f"Provisioned {name}", timeout=60)
    status = json.loads(cli("status", name, "--json"))
    provision = status.get("provisioning", {})
    if (status["name"] != name or status["state"] != "running" or not status.get("guest")
            or status.get("errors") or not provision.get("finished_at") or provision.get("error")):
        raise RuntimeError("Homebox did not report a healthy provisioned demo VM")
    keyboard.scroll_down(ui.named(window, "Servers", "heading"))
    native_shot("desktop-created", ("result", ui.visible_text(window, success)),
                ("vm", ui.named(window, row, "button")),
                ("status", ui.named(window, "VM status and actions")),
                ("health", ui.named(window, "Health and provisioning", "heading")),
                ("log", log))
    print(f"{name}: GUI confirmed creation, VM running with guest readings, "
          f"provisioned at {provision['finished_at']}, LAN publishing disabled")
    save_shot_index()


def capture_running_guest():
    if guest("systemctl is-active demo-preview.service").strip() != "active":
        raise RuntimeError("The CLI preview service is required for desktop capture")
    ui.named(window, vm + r".*", "button", 60)
    ui.press(window, vm + r".*")
    ui.named(window, "Servers", "heading")
    native_shot("desktop-list", ("vm", ui.named(window, vm + r".*", "button")),
                ("other_hosts", ui.named(window, "(?i)Other hosts", "heading")))
    ui.visible_text(window, "Open in browser", timeout=40)
    native_shot("desktop-status", ("servers", ui.named(window, "Servers", "heading")),
                ("health", ui.named(window, "Health and provisioning", "heading")))
    keyboard = Keyboard(app.pid)
    tab("Terminal")
    terminal = ui.named(window, "Terminal input")
    ui.visible_text(window, "Terminal connected", timeout=30)
    ui.visible_text(window, "studio >", timeout=30)
    Atspi.Component.grab_focus(terminal)
    keyboard.type("uname -sm")
    keyboard.key("Return")
    keyboard.type("touch terminal-ok")
    keyboard.key("Return")
    ui.wait_for(lambda: guest("test -f terminal-ok && echo ready; true").strip() == "ready",
                "command executed in the guest", 25)
    ui.visible_text(window, "Linux x86_64", timeout=15)
    native_shot("desktop-terminal", ("tab", ui.named(window, "Terminal", "page tab")))
    tab("Files")
    ui.enter(window, keyboard, "VM folder path", "/opt/studio")
    keyboard.key("Return")
    ui.press(window, "release-notes.md")
    ui.named(window, "File editor")
    native_shot("desktop-files", ("editor", ui.named(window, "File editor")),
                ("file", ui.named(window, "release-notes.md", "button")))

    tab("Logs")
    ui.press(window, "Guest", "toggle button")
    ui.enter(window, keyboard, "Unit", "demo-preview.service")
    ui.press(window, "Apply")
    guest("curl -fsS localhost:8000/ >/dev/null")
    ui.visible_text(window, "Preview ready", timeout=30)
    native_shot("desktop-logs", ("filters", ui.named(window, "Log filters")),
                ("output", ui.named(window, "Log output")))

    # Feed the app Homebox's own generated key and pins through its remote SSH path.
    # localhost exercises this path through the relay without adding a LAN listener.
    config = (state / "ssh/config").read_text()
    pins = Path(os.environ["HOMEBOX_DESKTOP_SSH_KNOWN_HOSTS"])
    pins.write_text((state / "ssh/known_hosts").read_text())
    Path(os.environ["HOMEBOX_DESKTOP_SSH_CONFIG"]).write_text(
        config.replace(f"Host {vm}\n", "Host demo-lab\n")
        .replace("HostName 127.0.0.1", "HostName localhost")
        .replace(str(state / "ssh/known_hosts"), str(pins))
    )
    ui.press(window, "Add a host")
    ui.enter(window, keyboard, "SSH alias", "demo-lab")
    ui.press(window, "Add host")
    capture_other_host()


def capture_other_host():
    remote = ui.named(window, r"demo-lab.*\breachable", "button", 60)
    ui.press(window, re.escape(remote.get_name()))
    ui.named(window, "Check again", "button")
    tab("Overview")
    ui.named(window, "Servers", "heading")
    native_shot("desktop-other-hosts", ("remote", remote),
                ("other_hosts", ui.named(window, "(?i)Other hosts", "heading")))

    capture_viewer()


def capture_viewer():
    ui.press(window, vm + r".*")
    tab("Desktop")
    ui.press(window, "Connect")
    result = ui.wait_for(
        lambda: next((node.get_name() for node in ui.descendants(window)
                      if node.get_name() in {"Install desktop", "Copy from VM", "Reconnect"}), None),
        "desktop connection state", 60,
    )
    if result == "Reconnect":
        raise RuntimeError("Homebox reported a viewer connection error")
    if result == "Install desktop":
        ui.press(window, "Install desktop")
        ui.visible_text(window, "Installing the desktop layer", timeout=20)
        native_shot("desktop-installing", ("tab", ui.named(window, "Desktop", "page tab")))
        ui.enabled(window, "Connect", timeout=1200)
        ui.press(window, "Connect")
    ui.named(window, "Copy from VM", "button", 90)
    guest("pgrep -x Xkasmvnc >/dev/null && pgrep -x xfce4-session >/dev/null")
    time.sleep(3)
    guest("printf 'Studio Preview' | /usr/local/lib/homebox-desktop/clipboard paste")
    ui.press(window, "Copy from VM")
    ui.visible_text(window, "Text copied to host clipboard.", timeout=20)
    native_shot("desktop-viewer", ("tab", ui.named(window, "Desktop", "page tab")),
                ("clipboard", ui.named(window, "Desktop clipboard")))
    print("Pinned remote SSH and Xfce/KasmVNC session verified", flush=True)


if __name__ == "__main__":
    app = subprocess.Popen([bundle / "homebox"])
    try:
        window = ui.wait_for(lambda: ui.app_window(app.pid), "Homebox window", 30)
        if phase == "create":
            capture_creation()
        else:
            capture_running_guest()
    finally:
        app.terminate()
        try:
            app.wait(timeout=10)
        except subprocess.TimeoutExpired:
            app.kill()
            app.wait()
