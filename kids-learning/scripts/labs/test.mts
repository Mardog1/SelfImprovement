// Solves every lab in a real Vercel Sandbox and checks that each task turns green in turn. Run after changing a lab:
//   node --env-file=.env.development.local --experimental-strip-types scripts/labs/test.mts [lab-id ...]
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { Sandbox } from "@vercel/sandbox";

const LIB = new URL("../../src/it/lib/", import.meta.url);
const { LABS } = await import(new URL("labs.ts", LIB).href);
// The same scripts the site runs, without the server-only guard.
const copy = new URL("lab-scripts.tmp.ts", LIB);
writeFileSync(
  copy,
  readFileSync(new URL("lab-scripts.ts", LIB), "utf8").replace('import "server-only";', "").replace('"./lab-bash"', '"./lab-bash.ts"'),
);
const { setupScript, checkScript } = await import(copy.href).finally(() => rmSync(copy));

const w = (f: string, t: string) => `cat > ${f} <<'X'\n${t}\nX\nchmod +x ${f}`;
// The model answer to each task, in order.
const ANSWERS: Record<string, string[]> = {
  "linux-files": ["mkdir -p archive/2026","cp inbox/report1.txt archive/2026/","mv inbox/draft.txt inbox/final.txt","rm inbox/*.tmp","grep -c ERROR inbox/app.log > errors.txt"],
  "linux-permissions": ["chmod u+x backup.sh; ./backup.sh > backup.out","chmod 600 secret.key","chmod 644 public.txt","chmod 750 team","sudo chown $(whoami) report.txt"],
  "linux-processes": ["cat /var/tmp/itlab/runaway.pid > pid.txt","kill $(cat pid.txt); sleep 0.5","kill -9 $(cat /var/tmp/itlab/stubborn.pid); sleep 0.5","setsid sleep 3000 >/dev/null 2>&1 & sleep 0.3","ps -ef > processes.txt"],
  "linux-text": ["wc -l < access.log > total.txt","grep ' 500$' access.log > errors.log","cut -d' ' -f1 access.log | sort -u > ips.txt","cut -d' ' -f1 access.log | sort | uniq -c | sort -rn | head -1 | awk '{print $2}' > top.txt","sed -i 's|http://|https://|g' links.txt"],
  "linux-find": ["find srv -name '*.conf' > conf.txt","find srv -size +1M > big.txt","find srv -type f -empty -delete","find srv -type f -mtime +30 -exec mv {} old/ \\;"],
  "linux-archive": ["tar -czf site.tar.gz site","tar -tzf backup.tar.gz > list.txt","mkdir restore; tar -xzf backup.tar.gz -C restore","gzip big.log"],
  "linux-links": ["ln -sfn releases/v3 current","ln data.txt data.hard","find links -xtype l -delete","stat -c %i data.txt > inode.txt"],
  "linux-users": ["sudo groupadd devs","sudo useradd -m -s /bin/sh dorj","sudo usermod -aG devs dorj","sudo usermod -s /bin/bash dorj","sudo chgrp devs project; chmod 770 project"],
  "shell-first": [w("hello.sh",'#!/bin/bash\necho "Hello, $1"'),w("hello.sh",'#!/bin/bash\necho "Hello, ${1:-World}"'),w("count.sh",'#!/bin/bash\nls "$1" | wc -l')],
  "shell-if": [w("check.sh",'#!/bin/bash\nif [ -f "$1" ]; then echo file; fi'),w("check.sh",'#!/bin/bash\nif [ -f "$1" ]; then echo file; elif [ -d "$1" ]; then echo dir; fi'),w("check.sh",'#!/bin/bash\nif [ -f "$1" ]; then echo file; elif [ -d "$1" ]; then echo dir; else echo missing; fi'),w("check.sh",'#!/bin/bash\nif [ -f "$1" ]; then echo file; elif [ -d "$1" ]; then echo dir; else echo missing; exit 1; fi')],
  "shell-loops": ["mkdir homes; while read -r n; do mkdir homes/$n; done < users.txt",'for f in photos/*.jpeg; do mv "$f" "${f%.jpeg}.jpg"; done',w("sum.sh","t=0\nwhile read -r n; do t=$((t+n)); done < nums.txt\necho $t")],
  "git-first": ["cd app; git init -q; git config user.name A; git config user.email a@b.c","echo .env > app/.gitignore","cd app; git add index.html .gitignore; git commit -qm one","cd app; echo hi >> index.html; git commit -qam two"],
  "git-branch": ["cd app; git switch -qc feature; echo a > about.html; git add .; git commit -qm about","cd app; git switch -q main; git merge -q feature","cd app; git branch -d feature","cd app; git log --oneline > /lab/log.txt"],
  "git-conflict": ["cd app; git merge feature || true","echo price=150 > app/price.txt","cd app; git add price.txt; git commit -q --no-edit"],
  "git-undo": ["cd app; git restore app.txt","cd app; git restore --staged secret.txt","cd app; git revert --no-edit HEAD~1","cd app; git log --oneline | grep 'Add login' | cut -d' ' -f1 > /lab/hash.txt"],
  "sql-select": ["echo \"SELECT name FROM customers WHERE city = 'Darkhan';\" > q1.sql","echo 'select product, amount from orders where amount > 50000 order by amount desc' > q2.sql","echo 'SELECT COUNT(*) FROM orders;' > q3.sql","sql \"UPDATE customers SET city='Erdenet' WHERE id=3\""],
  "sql-join": ["echo 'SELECT c.name, o.product FROM orders o JOIN customers c ON c.id = o.customer_id;' > q1.sql","echo \"SELECT c.name, o.amount FROM customers c JOIN orders o ON c.id = o.customer_id WHERE c.city='Erdenet';\" > q2.sql","echo 'SELECT c.name FROM customers c LEFT JOIN orders o ON c.id=o.customer_id WHERE o.id IS NULL;' > q3.sql"],
  "sql-group": ["echo 'SELECT product, SUM(amount) s FROM orders GROUP BY product ORDER BY s DESC;' > q1.sql","echo 'SELECT city, COUNT(*) FROM customers GROUP BY city;' > q2.sql","echo 'SELECT c.name, SUM(o.amount) FROM orders o JOIN customers c ON c.id=o.customer_id GROUP BY c.name HAVING SUM(o.amount) > 100000;' > q3.sql","echo 'SELECT c.name, COUNT(o.id) FROM customers c LEFT JOIN orders o ON c.id=o.customer_id GROUP BY c.name;' > q4.sql"],
  "python-functions": [w("mathx.py","def is_even(n):\n    return n % 2 == 0"),"cat >> mathx.py <<'X'\ndef average(nums):\n    return sum(nums)/len(nums)\nX",w("mathx.py","def is_even(n):\n    return n % 2 == 0\ndef average(nums):\n    if not nums:\n        return 0\n    return sum(nums)/len(nums)"),w("main.py","from mathx import average\nprint(average([4, 8, 9]))")],
  "python-files": [w("total.py","import csv\nprint(sum(int(r['amount']) for r in csv.DictReader(open('sales.csv'))))"),w("cities.py","import csv,json\nt={}\nfor r in csv.DictReader(open('sales.csv')): t[r['city']]=t.get(r['city'],0)+int(r['amount'])\njson.dump(t,open('result.json','w'))")+"; python3 cities.py",w("top.py","import json\nt=json.load(open('result.json'))\nprint(max(t,key=t.get))")],
  "web-server": ["setsid python3 -m http.server 8080 --directory site >/dev/null 2>&1 & sleep 1","curl -s -o page.html http://localhost:8080/","curl -s -o /dev/null -w '%{http_code}' http://localhost:8080/missing > code.txt","curl -sI http://localhost:8080/ > headers.txt"],
  "tls-cert": ["openssl genrsa -out server.key 2048; chmod 644 server.key","chmod 600 server.key","openssl req -x509 -key server.key -out server.crt -days 365 -subj /CN=lab.local","openssl x509 -in old.crt -noout -enddate > expiry.txt"],
  "hash-verify": ["sha256sum report.pdf > hash.txt","cd files; sha256sum -c SHA256SUMS 2>/dev/null | grep FAILED | cut -d: -f1 > ../changed.txt","cp backup/setup.sh files/"]};

async function run(id: string, n: number): Promise<string> {
  const sandbox = await Sandbox.create({ resources: { vcpus: 1 }, timeout: 5 * 60_000, persistent: false, networkPolicy: "deny-all" });
  const sh = async (script: string) => {
    const r = await sandbox.runCommand("bash", ["-c", script]);
    return { code: r.exitCode, out: (await r.stdout()).trim(), err: (await r.stderr()).trim() };
  };
  try {
    const setup = await sh(setupScript(id));
    if (setup.code) return `setup failed: ${setup.err}`;
    for (let i = 0; i <= n; i++) {
      const got = (await sh(checkScript(id))).out;
      const want = "1".repeat(i) + "0".repeat(n - i);
      if (got !== want) return `after task ${i}: got ${got}, want ${want}`;
      if (i < n) await sh(`cd /lab; ${ANSWERS[id][i]}`);
    }
    return "ok";
  } finally {
    await sandbox.stop();
  }
}

const only = process.argv.slice(2);
const queue = LABS.filter((l: { id: string }) => !only.length || only.includes(l.id));
let failed = 0;
await Promise.all(
  [1, 2, 3, 4].map(async () => {
    for (let lab = queue.shift(); lab; lab = queue.shift()) {
      const result = await run(lab.id, lab.tasks.length).catch((e) => `error: ${e.message}`);
      if (result !== "ok") failed++;
      console.log(lab.id, result);
    }
  }),
);
process.exit(failed ? 1 : 0);
