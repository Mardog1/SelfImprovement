import "server-only";
import { LAB_SCRIPTS } from "./lab-bash";

export const setupScript = (id: string) => `set -e
sudo mkdir -p /lab /var/tmp/itlab && sudo chown "$(id -u):$(id -g)" /lab /var/tmp/itlab
cd /lab
${LAB_SCRIPTS[id].setup}`;

// Prints one 1 or 0 per task, in order.
export const checkScript = (id: string) => `cd /lab || exit 1
mode() { stat -c %a "$1" 2>/dev/null; }
alive() { [ -r "/proc/$1/stat" ] && ! grep -q '^State:.*Z' "/proc/$1/status"; }
only() { tr -d '[:space:]' < "$1" 2>/dev/null; }
${LAB_SCRIPTS[id].checks.map((c, i) => `t${i}() { ${c}\n}`).join("\n")}
for t in ${LAB_SCRIPTS[id].checks.map((_, i) => `t${i}`).join(" ")}; do if $t >/dev/null 2>&1; then printf 1; else printf 0; fi; done`;
