// Bash for each lab, run in /lab as the learner's own user. `checks` follow the task order in labs.ts.
export const LAB_SCRIPTS: Record<string, { setup: string; checks: string[] }> = {
  "linux-files": {
    setup: `mkdir inbox
echo "Sales report, November" > inbox/report1.txt
echo "Sales report, December" > inbox/report2.txt
echo "Budget draft" > inbox/draft.txt
touch inbox/cache1.tmp inbox/cache2.tmp inbox/old.tmp
for i in $(seq 1 60); do
  if [ $((i % 9)) -eq 0 ]; then echo "10:$i ERROR disk is almost full"; else echo "10:$i INFO request ok"; fi
done > inbox/app.log`,
    checks: [
      `[ -d archive/2026 ]`,
      `[ "$(cat archive/2026/report1.txt)" = "Sales report, November" ] && [ -f inbox/report1.txt ]`,
      `[ "$(cat inbox/final.txt)" = "Budget draft" ] && [ ! -e inbox/draft.txt ]`,
      `! ls inbox/*.tmp && [ -f inbox/report1.txt ] && [ -f inbox/report2.txt ] && [ -f inbox/app.log ]`,
      `[ "$(only errors.txt)" = 6 ]`,
    ],
  },
  "linux-permissions": {
    setup: `printf '#!/bin/bash\\necho "backup finished"\\n' > backup.sh
echo "not-a-real-key" > secret.key
echo "Welcome" > public.txt
mkdir team
echo "Quarterly report" > report.txt
chmod 644 backup.sh secret.key report.txt
chmod 600 public.txt
chmod 777 team
sudo chown root:root report.txt`,
    checks: [
      `[ -x backup.sh ] && grep -q "backup finished" backup.out`,
      `[ "$(mode secret.key)" = 600 ]`,
      `[ "$(mode public.txt)" = 644 ]`,
      `[ "$(mode team)" = 750 ]`,
      `[ -O report.txt ]`,
    ],
  },
  "linux-processes": {
    setup: `command -v ps >/dev/null
cat > /var/tmp/itlab/stubborn <<'SH'
trap '' TERM INT HUP
while true; do sleep 2; done
SH
setsid bash -c 'echo $$ > /var/tmp/itlab/runaway.pid; exec -a runaway sleep 100000' </dev/null >/dev/null 2>&1 &
setsid bash -c 'echo $$ > /var/tmp/itlab/stubborn.pid; exec bash /var/tmp/itlab/stubborn' </dev/null >/dev/null 2>&1 &
for i in 1 2 3 4 5 6 7 8 9 10; do [ -s /var/tmp/itlab/runaway.pid ] && [ -s /var/tmp/itlab/stubborn.pid ] && break; sleep 0.2; done
[ -s /var/tmp/itlab/runaway.pid ] && [ -s /var/tmp/itlab/stubborn.pid ]`,
    checks: [
      `[ "$(only pid.txt)" = "$(only /var/tmp/itlab/runaway.pid)" ]`,
      `! alive "$(only /var/tmp/itlab/runaway.pid)"`,
      `! alive "$(only /var/tmp/itlab/stubborn.pid)"`,
      `pgrep -fx "sleep 3000"`,
      `head -1 processes.txt | grep -q PID && [ "$(wc -l < processes.txt)" -ge 4 ]`,
    ],
  },
};
