import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";

type Market = "ETH" | "SOL" | "BTC" | "HYPE" | "BASE";
type Bias = "LONG" | "SHORT" | "FLAT";
type Leverage = "x2" | "x5" | "x10" | "x20" | "x50";
type Mood = "CALM" | "CHAOS" | "REKT" | "DIAMOND" | "GODCANDLE";

type Traits = {
  Market: Market;
  Bias: Bias;
  Leverage: Leverage;
  Mood: Mood;
  Glitch: 0 | 1 | 2 | 3 | 4 | 5;
};

type Metadata = {
  name: string;
  description: string;
  image: string;
  attributes: Array<{ trait_type: keyof Traits; value: Traits[keyof Traits] }>;
};

const COLLECTION = {
  name: "ONCHAIN SIGNALS",
  description:
    "ONCHAIN SIGNALS is a 3,333-piece collection of purple-glitch market posters. Each Signal captures a moment of pure onchain delusion: a market, a bias, a leverage, a mood, and a glitch level. Not financial advice. Just vibes.",
};

const OUT = path.resolve(process.cwd(), "out");
const OUT_SVG = path.join(OUT, "svg");
const OUT_PNG = path.join(OUT, "png");
const OUT_META = path.join(OUT, "metadata");

function ensureDir(p: string) {
  fs.mkdirSync(p, { recursive: true });
}

function pad(n: number, width = 4) {
  return String(n).padStart(width, "0");
}

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashToSeed(input: string) {
  const h = crypto.createHash("sha256").update(input).digest();
  // 32-bit seed
  return h.readUInt32LE(0);
}

function pick<T>(rng: () => number, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)]!;
}

const MARKETS: readonly Market[] = ["ETH", "SOL", "BTC", "HYPE", "BASE"];
const BIASES: readonly Bias[] = ["LONG", "SHORT", "FLAT"];
const LEVS: readonly Leverage[] = ["x2", "x5", "x10", "x20", "x50"];
const MOODS: readonly Mood[] = ["CALM", "CHAOS", "REKT", "DIAMOND", "GODCANDLE"];

const SLOGANS = [
  "PURE ONCHAIN VIBES",
  "DELUSION MODE: ON",
  "NO SLEEP, JUST CANDLES",
  "FUNDING IS CALLING",
  "WICK TO THE FACE",
  "SIZE UP",
  "THIS IS FINE",
  "MARKET PRINTS, I OBEY",
  "LIQUIDITY HUNTER",
  "NOT FINANCIAL ADVICE",
] as const;

function clamp01(x: number) {
  return Math.max(0, Math.min(1, x));
}

function makeMiniSeries(rng: () => number, points = 40) {
  let v = rng() * 0.4 + 0.3;
  const out: number[] = [];
  for (let i = 0; i < points; i++) {
    v += (rng() - 0.5) * 0.18;
    v = clamp01(v);
    out.push(v);
  }
  return out;
}

function seriesToPath(series: number[], x0: number, y0: number, w: number, h: number) {
  const n = series.length;
  const dx = w / (n - 1);
  let d = "";
  for (let i = 0; i < n; i++) {
    const x = x0 + i * dx;
    const y = y0 + (1 - series[i]!) * h;
    d += i === 0 ? `M ${x.toFixed(2)} ${y.toFixed(2)}` : ` L ${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  return d;
}

function renderSvg(id: number, traits: Traits) {
  const seed = hashToSeed(`onchain-signals:${id}:${traits.Market}:${traits.Bias}:${traits.Mood}:${traits.Leverage}:${traits.Glitch}`);
  const rng = mulberry32(seed);

  const slogan = pick(rng, SLOGANS);
  const bgHue = 268 + (rng() - 0.5) * 20; // purple-ish
  const accentHue = 292 + (rng() - 0.5) * 30;

  const noiseOpacity = 0.10 + traits.Glitch * 0.03;
  const glitchShift = traits.Glitch * 2;

  const series = makeMiniSeries(rng);
  const p = seriesToPath(series, 110, 260, 980, 220);

  // A few “orderbook bars”
  const bars = Array.from({ length: 18 }, (_, i) => {
    const w = 120 + Math.floor(rng() * 520);
    const x = 110;
    const y = 520 + i * 12;
    const a = 0.12 + rng() * 0.25;
    const color = traits.Bias === "SHORT" ? "#fb7185" : traits.Bias === "LONG" ? "#a78bfa" : "#94a3b8";
    return `<rect x="${x}" y="${y}" width="${w}" height="6" rx="3" fill="${color}" opacity="${a.toFixed(2)}" />`;
  }).join("\n");

  const title = `${COLLECTION.name} #${pad(id)}`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 1200 1200">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="hsl(${bgHue.toFixed(0)}, 55%, 14%)" />
      <stop offset="100%" stop-color="hsl(${(bgHue + 14).toFixed(0)}, 55%, 8%)" />
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="hsl(${accentHue.toFixed(0)}, 90%, 70%)" />
      <stop offset="100%" stop-color="hsl(${(accentHue + 20).toFixed(0)}, 90%, 62%)" />
    </linearGradient>
    <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="6" result="blur" />
      <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.7 0" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="glitch" x="-20%" y="-20%" width="140%" height="140%">
      <feOffset dx="${glitchShift}" dy="0" />
    </filter>
    <pattern id="noise" width="120" height="120" patternUnits="userSpaceOnUse">
      <rect width="120" height="120" fill="transparent"/>
      ${Array.from({ length: 90 }, () => {
        const x = Math.floor(rng() * 120);
        const y = Math.floor(rng() * 120);
        const s = rng() * 1.6 + 0.3;
        const o = rng() * 0.35;
        return `<rect x="${x}" y="${y}" width="${s.toFixed(2)}" height="${s.toFixed(2)}" fill="#ffffff" opacity="${o.toFixed(2)}"/>`;
      }).join("\n")}
    </pattern>
  </defs>

  <rect width="1200" height="1200" fill="url(#bg)" />

  <!-- Header -->
  <g filter="url(#glitch)">
    <text x="110" y="150" fill="#e2e8f0" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace" font-size="54" font-weight="800">${escapeXml(title)}</text>
  </g>
  <rect x="110" y="175" width="980" height="10" rx="5" fill="url(#accent)" opacity="0.85" filter="url(#softGlow)" />
  <text x="110" y="220" fill="#a78bfa" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace" font-size="26" font-weight="700" letter-spacing="1">${escapeXml(slogan)}</text>

  <!-- Chart panel -->
  <g>
    <rect x="90" y="250" width="1020" height="360" rx="24" fill="#0b0b14" opacity="0.65" stroke="#a78bfa" stroke-opacity="0.25" />
    <path d="${p}" fill="none" stroke="url(#accent)" stroke-width="6" stroke-linecap="round" filter="url(#softGlow)" />
    <path d="${p}" fill="none" stroke="#ffffff" stroke-opacity="0.15" stroke-width="2" stroke-linecap="round" />
  </g>

  <!-- Tape / traits -->
  <g>
    <rect x="90" y="640" width="1020" height="430" rx="24" fill="#0b0b14" opacity="0.55" stroke="#a78bfa" stroke-opacity="0.20" />

    <text x="120" y="710" fill="#e2e8f0" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace" font-size="28" font-weight="800">MARKET</text>
    <text x="120" y="750" fill="#a78bfa" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace" font-size="44" font-weight="900">${traits.Market}</text>

    <text x="450" y="710" fill="#e2e8f0" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace" font-size="28" font-weight="800">BIAS</text>
    <text x="450" y="750" fill="#e2e8f0" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace" font-size="44" font-weight="900">${traits.Bias}</text>

    <text x="720" y="710" fill="#e2e8f0" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace" font-size="28" font-weight="800">LEV</text>
    <text x="720" y="750" fill="#e2e8f0" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace" font-size="44" font-weight="900">${traits.Leverage}</text>

    <text x="120" y="840" fill="#e2e8f0" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace" font-size="28" font-weight="800">MOOD</text>
    <text x="120" y="880" fill="#e2e8f0" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace" font-size="44" font-weight="900">${traits.Mood}</text>

    <text x="720" y="840" fill="#e2e8f0" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace" font-size="28" font-weight="800">GLITCH</text>
    <text x="720" y="880" fill="#a78bfa" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace" font-size="44" font-weight="900">${traits.Glitch}</text>

    <g transform="translate(120, 940)">
      ${bars}
    </g>

    <text x="120" y="1090" fill="#94a3b8" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace" font-size="22" font-weight="700">BASE • ZORA • 3333 SUPPLY • ${escapeXml(new Date().getUTCFullYear().toString())}</text>
  </g>

  <!-- Noise overlay -->
  <rect width="1200" height="1200" fill="url(#noise)" opacity="${noiseOpacity.toFixed(2)}" />
</svg>`;
}

function escapeXml(s: string) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function makeTraits(id: number): Traits {
  const rng = mulberry32(hashToSeed(`onchain-signals-traits:${id}`));

  // Weighted-ish glitch: more low values
  const r = rng();
  const glitch = (r < 0.35 ? 0 : r < 0.60 ? 1 : r < 0.77 ? 2 : r < 0.88 ? 3 : r < 0.96 ? 4 : 5) as Traits["Glitch"];

  return {
    Market: pick(rng, MARKETS),
    Bias: pick(rng, BIASES),
    Leverage: pick(rng, LEVS),
    Mood: pick(rng, MOODS),
    Glitch: glitch as 0 | 1 | 2 | 3 | 4 | 5,
  };
}

async function main() {
  ensureDir(OUT_SVG);
  ensureDir(OUT_PNG);
  ensureDir(OUT_META);

  const total = 3333;

  const args = new Map<string, string>();
  for (let i = 2; i < process.argv.length; i++) {
    const a = process.argv[i]!;
    const next = process.argv[i + 1];
    if (a.startsWith("--") && next && !next.startsWith("--")) {
      args.set(a.slice(2), next);
      i++;
    }
  }

  const start = Number(args.get("start") || process.env.START || 1);
  const end = Number(args.get("end") || process.env.END || total);

  const allPath = path.join(OUT, "_all.json");
  const all: Metadata[] = fs.existsSync(allPath) ? JSON.parse(fs.readFileSync(allPath, "utf8")) : [];

  for (let i = start; i <= end; i++) {
    const traits = makeTraits(i);
    const svg = renderSvg(i, traits);

    const fileBase = pad(i, 4);
    const svgPath = path.join(OUT_SVG, `${fileBase}.svg`);
    const pngPath = path.join(OUT_PNG, `${fileBase}.png`);
    const metaPath = path.join(OUT_META, `${fileBase}.json`);

    if (!fs.existsSync(svgPath)) fs.writeFileSync(svgPath, svg, "utf8");

    // SVG -> PNG
    if (!fs.existsSync(pngPath)) await sharp(Buffer.from(svg)).png({ quality: 95 }).toFile(pngPath);

    const meta: Metadata = {
      name: `${COLLECTION.name} #${fileBase}`,
      description: COLLECTION.description,
      image: `${fileBase}.png`,
      attributes: (Object.keys(traits) as Array<keyof Traits>).map((k) => ({
        trait_type: k,
        value: traits[k],
      })),
    };

    if (!fs.existsSync(metaPath)) fs.writeFileSync(metaPath, JSON.stringify(meta, null, 2) + "\n", "utf8");

    // keep _all.json append-only-ish (avoid duplicates if rerun)
    if (!all.find((m) => m.name === meta.name)) all.push(meta);

    if (i % 100 === 0) console.log(`generated ${i}/${total}`);
  }

  fs.writeFileSync(allPath, JSON.stringify(all, null, 2) + "\n", "utf8");
  console.log("done");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
