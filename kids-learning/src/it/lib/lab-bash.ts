// A small `sql` command for the database labs, so they need nothing installed. PLAIN=1 prints tab-separated rows only.
const SHOP = (extra = "") => `sudo tee /usr/local/bin/sql >/dev/null <<'PY'
#!/usr/bin/env python3
import os, sqlite3, sys
query = " ".join(sys.argv[1:]) or sys.stdin.read()
db = sqlite3.connect("/lab/shop.db")
try:
    parts, part = [], ""
    for piece in query.split(";"):
        part += piece + ";"
        if sqlite3.complete_statement(part):
            parts.append(part)
            part = ""
    if part.strip(" \\n;"):
        parts.append(part)
    for p in parts:
        if not p.strip(" \\n;"):
            continue
        cur = db.execute(p)
        if not cur.description:
            print(f"{max(cur.rowcount, 0)} мөр өөрчлөгдлөө", file=sys.stderr)
            continue
        rows = [["NULL" if v is None else str(v) for v in r] for r in cur]
        if os.environ.get("PLAIN"):
            for r in rows:
                print("\\t".join(r))
            continue
        table = [[d[0] for d in cur.description]] + rows
        width = [max(len(r[i]) for r in table) for i in range(len(table[0]))]
        table.insert(1, ["-" * w for w in width])
        for r in table:
            print("  ".join(v.ljust(w) for v, w in zip(r, width)).rstrip())
    db.commit()
except sqlite3.Error as e:
    sys.exit(f"SQL алдаа: {e}")
PY
sudo chmod 755 /usr/local/bin/sql
sql "CREATE TABLE customers(id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT NOT NULL);
CREATE TABLE orders(id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customers(id), product TEXT NOT NULL, amount INTEGER NOT NULL);
INSERT INTO customers VALUES (1,'Bat','Ulaanbaatar'),(2,'Saraa','Darkhan'),(3,'Dorj','Ulaanbaatar'),(4,'Nomin','Erdenet'),(5,'Tuya','Darkhan'),(6,'Ganaa','Ulaanbaatar');
INSERT INTO orders VALUES (1,1,'keyboard',85000),(2,1,'mouse',35000),(3,2,'monitor',520000),(4,4,'mouse',35000),(5,4,'cable',12000),(6,5,'keyboard',90000),(7,6,'cable',15000),(8,2,'cable',12000),(9,4,'keyboard',85000);"${extra}`;
// Same rows as the model answer; `ordered` also compares their order.
const rows = (file: string, answer: string, ordered = false) => {
  const sort = ordered ? "" : " | sort";
  return `[ "$(PLAIN=1 sql < ${file}${sort})" = "$(PLAIN=1 sql "${answer}"${sort})" ]`;
};
const REPO = `mkdir app && cd app && git init -q -b main && git config user.name Lab && git config user.email lab@example.com`;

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
  "linux-text": {
    setup: `for i in $(seq 1 240); do
  case $((i % 8)) in 0|3|5) ip=10.0.0.7;; 1|6) ip=10.0.0.21;; 2) ip=192.168.1.4;; *) ip=172.16.0.9;; esac
  if [ $((i % 16)) -eq 0 ]; then code=500; elif [ $((i % 11)) -eq 0 ]; then code=404; else code=200; fi
  echo "$ip GET /page/$((i * 50)) $code"
done > access.log
printf 'http://example.com\\nhttps://example.org\\nhttp://a.example.com/x http://b.example.com\\n' > links.txt`,
    checks: [
      `[ "$(only total.txt)" = 240 ]`,
      `[ "$(cat errors.log)" = "$(awk '$4 == 500' access.log)" ]`,
      `[ "$(cat ips.txt)" = "$(awk '{print $1}' access.log | sort -u)" ]`,
      `[ "$(only top.txt)" = 10.0.0.7 ]`,
      `! grep -q 'http://' links.txt && [ "$(grep -o 'https://' links.txt | wc -l)" = 4 ]`,
    ],
  },
  "linux-find": {
    setup: `mkdir -p srv/web/conf.d srv/db/data srv/logs/2025 old
echo a > srv/web/nginx.conf; echo b > srv/web/conf.d/site.conf; echo c > srv/db/db.conf; echo d > srv/web/index.html; echo e > srv/db/confirm.txt
head -c 3000000 /dev/zero > srv/db/data/dump.bin; head -c 2000000 /dev/zero > srv/logs/app.log; head -c 5000 /dev/zero > srv/logs/small.log
touch srv/web/empty.html srv/logs/2025/empty.log
echo x > srv/logs/2025/jan.log; echo y > srv/logs/2025/feb.log
touch -d '90 days ago' srv/logs/2025/jan.log; touch -d '45 days ago' srv/logs/2025/feb.log; touch -d '10 days ago' srv/web/index.html`,
    checks: [
      `[ "$(xargs -n1 basename < conf.txt | sort | xargs)" = "db.conf nginx.conf site.conf" ]`,
      `[ "$(xargs -n1 basename < big.txt | sort | xargs)" = "app.log dump.bin" ]`,
      `[ -z "$(find srv -type f -empty)" ] && [ -f srv/web/index.html ] && [ -f srv/logs/small.log ]`,
      `[ -s old/jan.log ] && [ -s old/feb.log ] && [ "$(ls old | wc -l)" = 2 ] && [ -z "$(find srv -name jan.log -o -name feb.log)" ]`,
    ],
  },
  "linux-archive": {
    setup: `mkdir -p site/img tmp/etc
echo "<h1>Home</h1>" > site/index.html; echo "body {}" > site/style.css; echo logo > site/img/logo.svg
echo "port=8080" > tmp/etc/app.ini; echo "Customer list" > tmp/customers.txt
tar -czf backup.tar.gz -C tmp etc customers.txt && rm -r tmp
for i in $(seq 1 5000); do echo "line $i"; done > big.log`,
    checks: [
      `[ "$(tar -xzOf site.tar.gz --wildcards '*index.html')" = "<h1>Home</h1>" ] && tar -tzf site.tar.gz | grep -q 'img/logo.svg'`,
      `grep -q 'etc/app.ini' list.txt && grep -q 'customers.txt' list.txt`,
      `[ "$(cat restore/etc/app.ini)" = "port=8080" ] && [ -f restore/customers.txt ]`,
      `[ ! -e big.log ] && [ "$(gzip -dc big.log.gz | wc -l)" = 5000 ]`,
    ],
  },
  "linux-links": {
    setup: `mkdir -p releases/v1 releases/v2 releases/v3 links
for v in v1 v2 v3; do echo "$v" > releases/$v/version; done
ln -s releases/v1 current; echo "important" > data.txt
ln -s ../data.txt links/a; ln -s ../releases/v9 links/b; ln -s ../releases links/c`,
    checks: [
      `[ -L current ] && [ "$(cat current/version)" = v3 ] && [ ! -e releases/v1/v3 ]`,
      `[ ! -L data.hard ] && [ data.hard -ef data.txt ]`,
      `[ ! -L links/b ] && [ -e links/a ] && [ -e links/c ]`,
      `[ "$(only inode.txt)" = "$(stat -c %i data.txt)" ]`,
    ],
  },
  "linux-users": {
    setup: `command -v useradd >/dev/null; mkdir project; chmod 755 project; echo plan > project/plan.txt`,
    checks: [
      `getent group devs`,
      `getent passwd dorj | grep -q ':/home/dorj:' && [ -d /home/dorj ]`,
      `id -nG dorj | tr ' ' '\\n' | grep -qx devs`,
      `getent passwd dorj | grep -q ':/bin/bash$'`,
      `[ "$(stat -c %G project)" = devs ] && [ "$(mode project)" = 770 ]`,
    ],
  },
  "shell-first": {
    setup: `mkdir data; touch data/a data/b data/c data/d data/e data/f data/g`,
    checks: [
      `[ "$(timeout 5 ./hello.sh Bat </dev/null)" = "Hello, Bat" ] && [ "$(timeout 5 ./hello.sh Anu </dev/null)" = "Hello, Anu" ]`,
      `[ "$(timeout 5 ./hello.sh </dev/null)" = "Hello, World" ]`,
      `d=$(mktemp -d); touch $d/1 $d/2 $d/3; [ "$(timeout 5 ./count.sh data </dev/null | tr -d ' ')" = 7 ] && [ "$(timeout 5 ./count.sh $d </dev/null | tr -d ' ')" = 3 ]`,
    ],
  },
  "shell-if": {
    setup: `echo hi > notes.txt; mkdir docs`,
    checks: [
      `[ "$(timeout 5 ./check.sh notes.txt </dev/null)" = file ]`,
      `[ "$(timeout 5 ./check.sh docs </dev/null)" = dir ]`,
      `[ "$(timeout 5 ./check.sh no-such-thing </dev/null)" = missing ]`,
      `[ -x check.sh ] && { timeout 5 ./check.sh no-such-thing </dev/null; [ $? = 1 ]; } && timeout 5 ./check.sh docs </dev/null && timeout 5 ./check.sh notes.txt </dev/null`,
    ],
  },
  "shell-loops": {
    setup: `printf 'bat\\nsaraa\\ndorj\\nnomin\\n' > users.txt
mkdir photos; for i in $(seq 1 12); do echo "photo $i" > photos/img$i.jpeg; done; echo note > photos/readme.txt
printf '14\\n3\\n25\\n8\\n50\\n' > nums.txt`,
    checks: [
      `[ "$(ls homes | sort | xargs)" = "bat dorj nomin saraa" ]`,
      `[ "$(ls photos/*.jpg | wc -l)" = 12 ] && ! ls photos/*.jpeg && [ "$(cat photos/img7.jpg)" = "photo 7" ] && [ -f photos/readme.txt ]`,
      `[ -f sum.sh ] && [ "$(timeout 5 bash sum.sh </dev/null | tr -d ' ')" = 100 ]`,
    ],
  },
  "git-first": {
    setup: `command -v git >/dev/null; mkdir app; echo "<h1>My site</h1>" > app/index.html; echo "DB_PASSWORD=not-a-real-one" > app/.env`,
    checks: [
      `[ -d app/.git ] && git -C app config user.name && git -C app config user.email`,
      `[ -d app/.git ] && git -C app check-ignore -q .env`,
      `git -C app ls-files --error-unmatch index.html .gitignore && git -C app rev-parse HEAD && [ -z "$(git -C app log --all --format=%h -- .env)" ]`,
      `[ "$(git -C app log --format=%h -- index.html | wc -l)" -ge 2 ]`,
    ],
  },
  "git-branch": {
    setup: `${REPO}
echo "<h1>Home</h1>" > index.html; git add . && git commit -qm "Add home page"`,
    checks: [
      `git -C app log --all --format=%h -- about.html | grep -q .`,
      `git -C app cat-file -e main:about.html`,
      `git -C app log -g --format=%gs HEAD | grep -q 'to feature' && ! git -C app rev-parse -q --verify refs/heads/feature`,
      `[ "$(wc -l < log.txt)" -ge 2 ] && grep -q "Add home page" log.txt`,
    ],
  },
  "git-conflict": {
    setup: `${REPO}
echo "price=100" > price.txt; git add . && git commit -qm "Add price"
git switch -qc feature; echo "price=150" > price.txt; git commit -qam "Raise price to 150"
git switch -q main; echo "price=120" > price.txt; git commit -qam "Raise price to 120"`,
    checks: [
      `[ -f app/.git/MERGE_HEAD ] || git -C app merge-base --is-ancestor feature main`,
      `[ "$(cat app/price.txt)" = "price=150" ]`,
      `git -C app merge-base --is-ancestor feature main && [ "$(git -C app show main:price.txt)" = "price=150" ] && [ -z "$(git -C app status --porcelain)" ]`,
    ],
  },
  "git-undo": {
    setup: `${REPO}
echo "app v1" > app.txt; echo "mode=safe" > config.txt; git add . && git commit -qm "First version"
echo "login" > login.txt; git add . && git commit -qm "Add login"
echo "mode=broken" > config.txt; git commit -qam "Break config"
echo "help" > help.txt; git add . && git commit -qm "Add help"
echo "oops oops" > app.txt; echo "token=not-real" > secret.txt; git add secret.txt`,
    checks: [
      `[ "$(cat app/app.txt)" = "app v1" ]`,
      `[ -f app/secret.txt ] && ! git -C app ls-files --error-unmatch secret.txt && [ -z "$(git -C app log --all --format=%h -- secret.txt)" ]`,
      `[ "$(git -C app show HEAD:config.txt)" = "mode=safe" ] && git -C app log --format=%s | grep -qx "Break config" && git -C app log --format=%s | grep -qx "Add help"`,
      `h=$(only hash.txt); [ \${#h} -ge 4 ] && [ "$(git -C app rev-parse "$h")" = "$(git -C app log --format=%H --grep='^Add login$')" ]`,
    ],
  },
  "sql-select": {
    setup: SHOP(),
    checks: [
      rows("q1.sql", "SELECT name FROM customers WHERE city = 'Darkhan'"),
      rows("q2.sql", "SELECT product, amount FROM orders WHERE amount > 50000 ORDER BY amount DESC, id", true).replace(
        " ]",
        ` ] || ${rows("q2.sql", "SELECT product, amount FROM orders WHERE amount > 50000 ORDER BY amount DESC, id DESC", true)}`,
      ),
      rows("q3.sql", "SELECT COUNT(*) FROM orders"),
      `[ "$(PLAIN=1 sql "SELECT city FROM customers ORDER BY id" | xargs)" = "Ulaanbaatar Darkhan Erdenet Erdenet Darkhan Ulaanbaatar" ]`,
    ],
  },
  "sql-join": {
    setup: SHOP(),
    checks: [
      rows("q1.sql", "SELECT c.name, o.product FROM orders o JOIN customers c ON c.id = o.customer_id"),
      rows("q2.sql", "SELECT c.name, o.amount FROM orders o JOIN customers c ON c.id = o.customer_id WHERE c.city = 'Erdenet'"),
      rows("q3.sql", "SELECT name FROM customers WHERE id NOT IN (SELECT customer_id FROM orders)"),
    ],
  },
  "sql-group": {
    setup: SHOP(),
    checks: [
      rows("q1.sql", "SELECT product, SUM(amount) FROM orders GROUP BY product ORDER BY 2 DESC", true),
      rows("q2.sql", "SELECT city, COUNT(*) FROM customers GROUP BY city"),
      rows("q3.sql", "SELECT c.name, SUM(o.amount) FROM orders o JOIN customers c ON c.id = o.customer_id GROUP BY c.id HAVING SUM(o.amount) > 100000"),
      rows("q4.sql", "SELECT c.name, COUNT(o.id) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id"),
    ],
  },
  "python-functions": {
    setup: `command -v python3 >/dev/null`,
    checks: [
      `timeout 5 python3 -c 'from mathx import is_even as f; assert f(4) is True and f(7) is False and f(0) is True'`,
      `timeout 5 python3 -c 'from mathx import average as f; assert f([1, 2, 6]) == 3 and f([1, 2]) == 1.5'`,
      `timeout 5 python3 -c 'from mathx import average as f; assert f([]) == 0'`,
      `grep -q mathx main.py && [ "$(timeout 5 python3 main.py </dev/null)" = 7.0 ]`,
    ],
  },
  "python-files": {
    setup: `command -v python3 >/dev/null
printf 'city,amount\\nDarkhan,120\\nErdenet,300\\nDarkhan,80\\nUlaanbaatar,450\\nErdenet,40\\nUlaanbaatar,210\\n' > sales.csv`,
    checks: [
      `[ "$(timeout 5 python3 total.py </dev/null)" = 1200 ]`,
      `[ -f cities.py ] && python3 -c 'import json; assert json.load(open("result.json")) == {"Darkhan": 200, "Erdenet": 340, "Ulaanbaatar": 660}'`,
      `[ "$(timeout 5 python3 top.py </dev/null)" = Ulaanbaatar ]`,
    ],
  },
  "web-server": {
    setup: `command -v python3 >/dev/null; command -v curl >/dev/null; mkdir site; echo "<h1>Lab server works</h1>" > site/index.html`,
    checks: [
      `curl -s --max-time 3 http://localhost:8080/ | grep -q "Lab server works"`,
      `grep -q "Lab server works" page.html`,
      `[ "$(only code.txt)" = 404 ]`,
      `head -1 headers.txt | grep -q '^HTTP/.* 200' && grep -qi '^content-type:' headers.txt`,
    ],
  },
  "tls-cert": {
    setup: `openssl req -x509 -newkey rsa:2048 -nodes -keyout /dev/null -out old.crt -days 30 -subj /CN=old.local 2>/dev/null`,
    checks: [
      `openssl rsa -in server.key -noout -check -passin pass: && [ "$(openssl rsa -in server.key -noout -modulus -passin pass: | wc -c)" -ge 520 ]`,
      `[ "$(mode server.key)" = 600 ]`,
      `openssl x509 -in server.crt -noout -subject | grep -q 'lab\\.local' && [ "$(openssl x509 -in server.crt -noout -pubkey)" = "$(openssl pkey -in server.key -pubout -passin pass:)" ]`,
      `grep -qF "$(openssl x509 -in old.crt -noout -enddate | cut -d= -f2)" expiry.txt`,
    ],
  },
  "hash-verify": {
    setup: `mkdir files backup; echo "Report of the year" > report.pdf
for f in setup.sh users.db config.yml; do echo "original $f" > files/$f; done
(cd files && sha256sum setup.sh users.db config.yml > SHA256SUMS); cp files/setup.sh files/users.db files/config.yml backup/
echo "curl evil.example" >> files/setup.sh`,
    checks: [
      `grep -q "$(sha256sum report.pdf | cut -d' ' -f1)" hash.txt`,
      `[ "$(only changed.txt)" = setup.sh ]`,
      `(cd files && sha256sum -c SHA256SUMS) && [ "$(cat files/setup.sh)" = "original setup.sh" ]`,
    ],
  },
};
