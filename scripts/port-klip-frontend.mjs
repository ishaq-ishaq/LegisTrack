import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const root = process.cwd();
const klip = join(root, "KLIP");
const web = join(root, "apps/web");

const routeMap = {
  "homepage.html": "/",
  "bills-list.html": "/bills",
  "bill-detail.html": "/bills/sample",
  "motions.html": "/motions",
  "member-profile.html": "/members",
  "committees.html": "/committees",
  "documents.html": "/documents",
  "analytics.html": "/analytics",
  "admin.html": "/admin"
};

const pageMap = {
  "homepage.jsx": "src/app/page.tsx",
  "bills-list.jsx": "src/app/bills/page.tsx",
  "bill-detail.jsx": "src/app/bills/[id]/page.tsx",
  "motions.jsx": "src/app/motions/page.tsx",
  "member-profile.jsx": "src/app/members/page.tsx",
  "committees.jsx": "src/app/committees/page.tsx",
  "documents.jsx": "src/app/documents/page.tsx",
  "analytics.jsx": "src/app/analytics/page.tsx",
  "admin.jsx": "src/app/admin/page.tsx"
};

function rewriteRoutes(source) {
  let out = source
    .replaceAll("../assets/katsina-seal.png", "/ktsha.png")
    .replaceAll("../uploads/ktsha.png", "/ktsha.png")
    .replaceAll("assets/katsina-seal.png", "/ktsha.png")
    .replaceAll("uploads/ktsha.png", "/ktsha.png")
    .replaceAll("location.href =", "window.location.href =");

  for (const [from, to] of Object.entries(routeMap)) {
    out = out.replaceAll(from, to);
  }

  return out;
}

function writeEnsured(relativePath, content) {
  const target = join(web, relativePath);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content);
}

mkdirSync(join(web, "public"), { recursive: true });
copyFileSync(join(root, "ktsha.png"), join(web, "public/ktsha.png"));

let chrome = readFileSync(join(klip, "components/Chrome.jsx"), "utf8");
chrome = rewriteRoutes(chrome)
  .replace("const Icon =", "export const Icon =")
  .replace("const TopStrip =", "export const TopStrip =")
  .replace("const Header =", "export const Header =")
  .replace("const Footer =", "export const Footer =")
  .replace("const Status =", "export const Status =")
  .replace(/\nObject\.assign\(window, \{ Icon, TopStrip, Header, Footer, Status \}\);\s*$/m, "");
writeEnsured("src/components/klip-chrome.tsx", chrome);

for (const [sourceName, targetName] of Object.entries(pageMap)) {
  let source = readFileSync(join(klip, "pages", sourceName), "utf8");
  source = rewriteRoutes(source);
  const match = source.match(/ReactDOM\.createRoot\(document\.getElementById\("root"\)\)\.render\(<([A-Za-z0-9_]+)\/>\);/);
  if (!match) {
    throw new Error(`Could not find root component for ${sourceName}`);
  }

  const component = match[1];
  source = source.replace(/ReactDOM\.createRoot\(document\.getElementById\("root"\)\)\.render\(<[A-Za-z0-9_]+\/>\);/, `export default ${component};`);
  source = `"use client";\n\nimport React from "react";\nimport { Footer, Header, Icon, Status, TopStrip } from "@/components/klip-chrome";\n\n${source}`;
  writeEnsured(targetName, source);
}

const cssFiles = [
  "styles.css",
  "pages/homepage.css",
  "pages/bills-list.css",
  "pages/bill-detail.css",
  "pages/motions.css",
  "pages/member-profile.css",
  "pages/committees.css",
  "pages/analytics.css",
  "pages/admin.css"
];

const css = cssFiles
  .map((file) => `/* ${file} */\n${readFileSync(join(klip, file), "utf8")}`)
  .join("\n\n");

writeEnsured(
  "src/app/globals.css",
  `${css}\n\n@media (max-width: 720px) {\n  .footer-bar { flex-direction: column; gap: 8px; }\n}\n`
);

writeEnsured(
  "src/app/layout.tsx",
  `import type { Metadata } from "next";\nimport "./globals.css";\n\nexport const metadata: Metadata = {\n  title: "Katsina LegisTrack",\n  description: "Legislative intelligence and tracking platform for the Katsina State House of Assembly."\n};\n\nexport default function RootLayout({ children }: { children: React.ReactNode }) {\n  return (\n    <html lang="en">\n      <body>{children}</body>\n    </html>\n  );\n}\n`
);
