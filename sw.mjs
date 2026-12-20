import { readdirSync, writeFileSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const files = readdirSync("dist", { recursive: true }).filter(
  (f) => /\.(html|js|css|png|webmanifest|svg|woff2)$/.test(f) && f !== "sw.js",
);
const hash = createHash("sha256");
for (const f of files) hash.update(f).update(readFileSync("dist/" + f));
writeFileSync(
  "dist/sw.js",
  `
const name="zhizhan-408-${hash.digest("hex").slice(0, 16)}"
self.oninstall=e=>e.waitUntil(caches.open(name).then(c=>c.addAll(${JSON.stringify(files)})))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("zhizhan-408-")&&k!==name).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith(caches.open(name).then(async c=>(await c.match(e.request.mode==='navigate'?'index.html':e.request,{ignoreVary:true}))||fetch(e.request)))
}
`,
);
