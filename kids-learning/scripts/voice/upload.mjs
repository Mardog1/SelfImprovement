// Sends finished clips from the owner's PC to the site and switches the site to them.
//   node upload.mjs init            makes the key pair (once); the public half goes into src/lib/voice-store.ts
//   node upload.mjs v2              uploads v2 and puts it into use
//   node upload.mjs use v1          goes back to a version uploaded earlier
import { createHash, createPrivateKey, generateKeyPairSync, sign } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const site = process.env.VOICE_SITE ?? "https://it-learning-eta.vercel.app";
const keyFile = join(here, "upload-key.pem");
const [cmd, arg] = process.argv.slice(2);
const stop = (text) => { console.error(text); process.exit(1); };

if (cmd === "init") {
  if (existsSync(keyFile)) stop("upload-key.pem already exists.");
  const { publicKey, privateKey } = generateKeyPairSync("ed25519");
  writeFileSync(keyFile, privateKey.export({ type: "pkcs8", format: "pem" }), { mode: 0o600 });
  console.log(publicKey.export({ type: "spki", format: "der" }).toString("base64"));
  process.exit(0);
}

const version = cmd === "use" ? arg : cmd;
if (!/^v\d{1,4}$/.test(version ?? "")) stop("Usage: node upload.mjs v2 | use v1 | init");
const key = createPrivateKey(readFileSync(keyFile));

async function send(method, path, body = Buffer.alloc(0)) {
  for (let tries = 0; ; tries++) {
    const time = Date.now();
    const said = [method, path, time, createHash("sha256").update(body).digest("hex")].join("\n");
    const res = await fetch(site + path, {
      method, body: method === "GET" ? undefined : body,
      headers: { "x-voice-time": String(time), "x-voice-sign": sign(null, Buffer.from(said), key).toString("base64") },
    }).catch((e) => ({ ok: false, status: 0, text: async () => String(e) }));
    if (res.ok || res.status === 409) return res;
    if (tries === 4 || [400, 401].includes(res.status)) stop(`${method} ${path}: ${res.status} ${await res.text()}`);
    await new Promise((r) => setTimeout(r, 1000 * 2 ** tries));
  }
}

const there = new Set(await (await send("GET", `/api/voice/${version}`)).json());
let clips = [...there];
if (cmd !== "use") {
  const dir = join(here, version);
  clips = readdirSync(dir).filter((f) => /^[0-9a-f]{14}\.mp3$/.test(f)).map((f) => f.slice(0, 14));
  const todo = clips.filter((c) => !there.has(c));
  console.log(`${clips.length} clips, ${todo.length} to send`);
  let done = 0;
  await Promise.all(Array.from({ length: 8 }, async () => {
    for (let c; (c = todo.pop()); ) {
      await send("PUT", `/api/voice/${version}/${c}`, readFileSync(join(dir, `${c}.mp3`)));
      if (++done % 200 === 0) console.log(done);
    }
  }));
}
const res = await send("PUT", "/api/voice", Buffer.from(JSON.stringify({ version, clips })));
if (!res.ok) stop(`Not switched: ${(await res.text()).slice(0, 300)}`);
console.log(`The site now speaks with ${version}:`, await res.text());
