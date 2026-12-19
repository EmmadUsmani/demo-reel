// Write for Kokoro here. Use written() for captions and speaker notes.
export const SCRIPT: Record<string, string> = {
  title: 'Homebox gives your coding agent a machine of its own.',

  premise1: 'Imagine asking an agent to fix a failing test. It needs to install packages. Should it have access to your personal files?',
  premise2: 'Homebox runs a virtual machine on your own hardware. Connect to it from your laptop over S.S.H.',
  premise3: 'Inside Ubuntu, the agent can start Docker containers and test a fix in Playwright. Claude Code and Codex are already installed.',

  session1: 'On the host, run box new and give the machine a name. You can set its processor count, memory, and disk size.',
  session2: 'Here, box S.S.H. runs a command in the guest. The reply tells us we’re running Linux on an Arm processor.',
  session3: 'Once the app listens on port eight thousand in the guest, run box open on the host to see it in your browser.',

  workspace1: 'The desktop app uses Wails to connect a React interface to Go. You can create, start, or stop machines here.',
  workspace2: 'Open a shell over pinned S.S.H., or browse files over S.F.T.P. to make a quick edit.',
  editor: 'In the app, X term dot J.S. draws the terminal, and Monaco edits the files. Both share one connection to the guest.',
  workspace3: 'Watch resource use, listeners, and live logs. Homebox pulls guest data over S.S.H. when you ask for it.',

  images1: 'With a managed Ubuntu base ready, box new clones the provisioned disk and runs a short update.',
  images2: 'Save a stopped Ubuntu box to reuse its disk. A clone gets fresh host keys, identity, and ports.',
  images3: 'Fresh keys don’t erase old secrets. If you signed into an agent before saving the disk, its login can travel with every copy.',
  images4: 'For autostart, launch D on the Mac, or system D on Linux, boots marked machines from disk. Resuming live processes is future work.',

  profiles1: 'Apple silicon Macs and supported Ubuntu systems can host boxes. Ubuntu can run Windows guests. Windows hosting is planned.',
  profiles2: 'The default Ubuntu guest includes Node and Python, managed by meez. Playwright can drive Chromium for browser tests.',
  profiles3: 'On Apple silicon, Homebox copies a matching mac O.S. installer checkpoint before first boot. Each copy creates its own account and keys.',
  profiles4: 'For i O.S. development, Homebox can attach signed Xcode as read-only media and register the matching Simulator runtime.',
  profiles5: 'For Windows Server, the Ubuntu host pairs secure boot with a virtual T.P.M. The guest starts its own Open S.S.H. server.',

  nested1: 'Opt into nested K.V.M. on supported Linux hosts to give an Ubuntu guest hardware acceleration for the Android emulator.',
  nested2: 'The team even ran Homebox inside Homebox. The inner machine worked, but overlapping addresses confused two network checks.',
  nested3: 'Inside Ubuntu, an optional Node supervisor gives Codex one task at a time, then checks project health before publishing changes.',

  core1: 'Follow a create request. In the command line, Cobra parses the flags. On the desktop, Wails receives the same choices from React.',
  core2: 'Both call the same Go service. It allocates ports, prepares the disk, and starts isolation before the guest runs.',
  core3: 'The driver writes a YAML configuration and calls Lima’s command line tool. The guest profile supplies the image and provisioning scripts.',

  hosts1: 'On a Mac, Lima’s V.Z. driver uses Apple’s Virtualization framework. Separate Seatbelt profiles restrict Lima and the gateway.',
  hosts2: 'On Ubuntu, Lima launches cue em you to provide the virtual hardware. K.V.M. lets guest code run directly on the processor.',
  hosts3: 'Each machine gets an index in local storage. For the first Ubuntu box, port twenty two oh one takes you to S.S.H.',

  files1: 'Start with the threat model. Assume an agent or anything it downloads might have root access inside the guest.',
  files2: 'Guests get their own disk and kernel. Ubuntu and mac O.S. guests have no host folder mounts or S.S.H. agent forwarding.',
  files3: 'Host helpers have file allowlists too. On Linux, Landlock restricts file access, and seccomp blocks selected system calls.',

  egress1: 'Now follow a package download. The guest sends packets through a second virtual network card to its own gateway on the host.',
  netstack: 'Packets cross a Unix socket. The gateway uses G visor’s network stack to handle connections before opening any socket to the internet.',
  egress2: 'The gateway allows public I.P. version four traffic for things like web requests and package downloads, and drops version six.',
  egress3: 'Try the same request against your router, and the gateway refuses it. Changing routes inside the guest can’t override that decision.',
  egress4: 'Guests use public D.N.S. resolvers. The gateway checks the numeric destination of each new flow after name resolution.',
  egress5: 'On Linux, restricted slurp carries the S.S.H. forward on a separate card. The host gateway handles public egress.',

  ssh1: 'By default, only the host can connect. For laptop access, enable local network publishing and install the exported S.S.H. alias.',
  ssh2: 'Before forwarding any bytes, the relay checks that the connection leads to the expected process. If it can’t verify ownership, it disconnects.',
  ssh3: 'The laptop checks something different. Does the server answering that connection have the guest host key you pinned earlier?',
  ssh4: 'A key mismatch stops the connection. After an intentional guest key change, review the replacement before updating the pin.',
  ssh5: 'Web traffic takes a separate path. By default, the first Ubuntu box maps host port ten thousand one hundred to guest port eight thousand.',

  display1: 'For graphical work in Ubuntu, install the optional X.F.C.E. desktop. Kasm V.N.C. serves the display on guest loopback.',
  display2: 'A one-time link opens the local viewer. The proxy carries its Web Socket traffic to the guest over pinned S.S.H.',
  display3: 'For Windows, a no V.N.C. viewer connects to Tight V.N.C. over S.S.H. The Mac prototype authenticated but showed a black screen.',

  github1: 'Suppose the fix is ready to push. On the host, you can enable the GitHub proxy for a stopped Ubuntu guest.',
  github2: 'For an existing branch, a confined verifier checks that the new commit descends from the old one. Deletions are refused.',
  github3: 'The guest sends a placeholder. Only after checking the request does the gateway attach the host’s token and forward it to GitHub.',
  github4: 'An accepted push can still trigger GitHub Actions. And logins for Claude Code and Codex still live inside the guest.',

  limits1: 'An agent can upload anything it can read to a public server. Choose what goes into the guest with that in mind.',
  limits2: 'Run box doctor to probe public egress, denied access to the host and router, and confinement of host processes.',

  end: 'That’s Homebox. Your agent gets a machine of its own, and you keep working from your laptop.',
};

const writtenForms: [RegExp, string][] = [
  [/X term dot J\.S\./g, 'xterm.js'],
  [/G visor’s network stack/g, 'gVisor’s netstack'],
  [/box S\.S\.H\./g, 'box ssh'],
  [/Kasm V\.N\.C\./g, 'KasmVNC'],
  [/X\.F\.C\.E\./g, 'Xfce'],
  [/no V\.N\.C\./g, 'noVNC'],
  [/Tight V\.N\.C\./g, 'TightVNC'],
  [/Web Socket/g, 'WebSocket'],
  [/launch D/g, 'launchd'],
  [/system D/g, 'systemd'],
  [/meez/g, 'mise'],
  [/\bOpen S\.S\.H\./g, 'OpenSSH'],
  [/\bmac O\.S\./g, 'macOS'],
  [/\bi O\.S\./g, 'iOS'],
  [/\bcue em you\b/g, 'QEMU'],
  [/\brestricted slurp\b/g, 'restricted SLIRP'],
  [/\bI\.P\. version four\b/g, 'IPv4'],
  [/\bdrops version six\b/g, 'drops IPv6'],
  [/\btwenty two oh one\b/g, '2201'],
  [/\bten thousand one hundred\b/g, '10100'],
  [/\beight thousand\b/g, '8000'],
];

export function written(text: string): string {
  for (const [spoken, caption] of writtenForms) text = text.replace(spoken, caption);
  return text.replace(/\b(?:[A-Z]\.){2,}/g, (acronym: string, at: number) => {
    const endsSentence = /^(?:\s+[A-Z]|$)/.test(text.slice(at + acronym.length));
    return acronym.replaceAll('.', '') + (endsSentence ? '.' : '');
  });
}
