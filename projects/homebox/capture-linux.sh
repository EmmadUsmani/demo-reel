#!/usr/bin/env bash
# Run with the production build from Homebox main.
set -euo pipefail
umask 077

source_repo="$(realpath -e "$1")"
evidence="$(realpath -e "$2")"
mode="${3:---native}"
case "$evidence" in
    "$HOME/projects/sandbox/tickets/homebox-demo-reel/capture/"*) ;;
    *) echo "Choose a run directory under the capture evidence root." >&2; exit 1 ;;
esac
case "$mode" in
    --native|--creation-only|--terminal-only) ;;
    *) echo "Unknown capture mode: $mode" >&2; exit 1 ;;
esac
if [[ ! -d "$evidence" || -n "$(find "$evidence" -mindepth 1 -maxdepth 1 -print -quit)" ]]; then
    echo "Choose an empty capture run directory." >&2
    exit 1
fi

bundle="$source_repo/desktop/dist/homebox-linux"
box="$bundle/box"
if [[ ! -x "$box" || ( "$mode" != "--terminal-only" && ! -x "$bundle/homebox" ) ]]; then
    echo "Build the Homebox production bundle before capturing." >&2
    exit 1
fi

scratch="$(mktemp -d "$HOME/.hb-demo.XXXXXX")"
export HOMEBOX_HOME="$scratch/b" LIMA_HOME="$scratch/b/lima" HOMEBOX_FIRST_INDEX=63
export HOME="$scratch" XDG_CACHE_HOME="$scratch/cache" XDG_CONFIG_HOME="$scratch/config"
export XDG_DATA_HOME="$scratch/data" XDG_STATE_HOME="$scratch/state" XDG_RUNTIME_DIR="$scratch/runtime"
export TMPDIR="$evidence/tmp" HOMEBOX_DESKTOP_SETTINGS="$scratch/settings"
export HOMEBOX_DESKTOP_SSH_CONFIG="$scratch/ssh-config" HOMEBOX_DESKTOP_SSH_KNOWN_HOSTS="$scratch/ssh-pins"
export GDK_BACKEND=x11 GDK_SCALE=2 NO_AT_BRIDGE=0 GTK_A11Y=atspi
unset DISPLAY WAYLAND_DISPLAY XAUTHORITY DBUS_SESSION_BUS_ADDRESS SSH_AUTH_SOCK SSH_AGENT_PID
mkdir -m 700 "$XDG_RUNTIME_DIR" "$TMPDIR"
touch "$HOMEBOX_DESKTOP_SSH_CONFIG" "$HOMEBOX_DESKTOP_SSH_KNOWN_HOSTS"

remove_vm() {
    local name="$1"
    if [[ -e "$HOMEBOX_HOME/boxes/$name/box.json" || -e "$LIMA_HOME/$name/lima.yaml" ]]; then
        "$box" rm -f "$name"
    fi
}
cleanup() {
    local result="$?" failed=0 name
    trap - EXIT
    for name in demo-studio demo-preview; do
        remove_vm "$name" || failed=1
    done
    if (( failed )); then
        echo "VM cleanup failed. Retained private state at $scratch." >&2
        exit 1
    fi
    # WebKit's document portal can leave a FUSE mount after the private bus exits.
    if findmnt -n --mountpoint "$XDG_RUNTIME_DIR/doc" -t fuse.portal >/dev/null; then
        fusermount3 -u "$XDG_RUNTIME_DIR/doc"
    fi
    rm -rf -- "$scratch" "$TMPDIR"
    echo "Capture VM cleanup complete."
    exit "$result"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

echo "Capture state: $scratch"
export GIO_USE_VFS=local PYTHONDONTWRITEBYTECODE=1
capture_dir="$(dirname "$0")"
run_x11() {
    dbus-run-session -- xvfb-run -a -s '-screen 0 2880x1800x24 -nolisten tcp' \
        /usr/bin/python3 -u "$@"
}
if [[ "$mode" == "--terminal-only" ]]; then
    "$box" host init --no-lan >"$evidence/host.log" 2>&1
else
    run_x11 "$capture_dir/capture-linux.py" "$source_repo" "$evidence" create >"$evidence/desktop.log" 2>&1
    remove_vm demo-studio >>"$evidence/desktop.log" 2>&1
fi
if [[ "$mode" != "--creation-only" ]]; then
    run_x11 "$capture_dir/capture-terminal.py" "$bundle" "$evidence" >"$evidence/terminal.log" 2>&1
fi
if [[ "$mode" == "--native" ]]; then
    run_x11 "$capture_dir/capture-linux.py" "$source_repo" "$evidence" preview >>"$evidence/desktop.log" 2>&1
fi
echo "Review the capture evidence at $evidence for privacy before publishing."
