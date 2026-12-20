import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
const result = await build({
  entryPoints: ["src/main.tsx"],
  bundle: true,
  minify: true,
  write: false,
  format: "iife",
  outdir: "portable",
  loader: { ".woff": "dataurl", ".woff2": "dataurl", ".ttf": "dataurl" },
  define: {
    "import.meta.env.PROD": "false",
    "process.env.NODE_ENV": '"production"',
  },
});
const css = result.outputFiles.find((x) => x.path.endsWith(".css")).text;
const js = result.outputFiles.find((x) => x.path.endsWith(".js")).text;
const logo =
  "data:image/svg+xml;base64," +
  readFileSync("public/icon.svg").toString("base64");
const html = readFileSync("index.html", "utf8")
  .replace(/<link rel="manifest"[^>]*>/, "")
  .replace("</head>", () => "<style>" + css + "</style></head>")
  .replace(
    /<script[^>]*><\/script>/,
    () => "<script>" + js.replace(/<\/script/gi, "<\\/script") + "</script>",
  )
  .replaceAll("./icon.svg", logo);
const notices=readFileSync("public/NOTICE.txt","utf8").replaceAll("--","—");
writeFileSync("408-Study.html", html+"\n<!-- "+notices+" -->");
