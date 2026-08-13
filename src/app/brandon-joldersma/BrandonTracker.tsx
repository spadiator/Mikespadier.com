"use client";

import { useEffect, useMemo, useState } from "react";

/* ------------------------------------------------------------------ */
/* Constants — one man, one city, twelve constellations                */
/* ------------------------------------------------------------------ */

// Brentwood neighborhood, North-Central Austin (78757) — his actual sky,
// deliberately kept at neighborhood precision.
const LAT = 30.3376;
const LON = -97.7397;
const TZ = "America/Chicago";

const OPEN_METEO =
  "https://api.open-meteo.com/v1/forecast" +
  `?latitude=${LAT}&longitude=${LON}` +
  "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,cloud_cover,pressure_msl,uv_index" +
  "&daily=sunrise,sunset,daylight_duration,temperature_2m_max,temperature_2m_min,uv_index_max" +
  `&timezone=${encodeURIComponent(TZ)}&temperature_unit=fahrenheit&wind_speed_unit=mph&forecast_days=1`;

type Current = {
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  weather_code: number;
  wind_speed_10m: number;
  wind_direction_10m: number;
  cloud_cover: number;
  pressure_msl: number;
  uv_index: number;
};

type Daily = {
  sunrise: string[];
  sunset: string[];
  daylight_duration: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  uv_index_max: number[];
};

type Wx = { current: Current; daily: Daily };

const WMO: Record<number, string> = {
  0: "CLEAR", 1: "MOSTLY CLEAR", 2: "PARTLY CLOUDY", 3: "OVERCAST",
  45: "FOG", 48: "FREEZING FOG", 51: "LIGHT DRIZZLE", 53: "DRIZZLE",
  55: "HEAVY DRIZZLE", 61: "LIGHT RAIN", 63: "RAIN", 65: "HEAVY RAIN",
  71: "LIGHT SNOW", 73: "SNOW", 75: "HEAVY SNOW", 80: "SHOWERS",
  81: "SHOWERS", 82: "VIOLENT SHOWERS", 95: "THUNDERSTORM",
  96: "THUNDERSTORM + HAIL", 99: "THUNDERSTORM + BIG HAIL",
};

const ZODIAC: { name: string; ra: number }[] = [
  { name: "PISCES", ra: 0.5 }, { name: "ARIES", ra: 2.5 },
  { name: "TAURUS", ra: 4.5 }, { name: "GEMINI", ra: 7.0 },
  { name: "CANCER", ra: 8.5 }, { name: "LEO", ra: 10.5 },
  { name: "VIRGO", ra: 13.0 }, { name: "LIBRA", ra: 15.2 },
  { name: "SCORPIUS", ra: 16.5 }, { name: "OPHIUCHUS", ra: 17.2 },
  { name: "SAGITTARIUS", ra: 19.0 }, { name: "CAPRICORNUS", ra: 21.0 },
  { name: "AQUARIUS", ra: 22.5 },
];

/* ------------------------------------------------------------------ */
/* Math — real math, Brandon                                           */
/* ------------------------------------------------------------------ */

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

function chicagoOffsetHours(d: Date): number {
  const part = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    timeZoneName: "longOffset",
  })
    .formatToParts(d)
    .find((p) => p.type === "timeZoneName")?.value ?? "GMT-05:00";
  const m = part.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
  if (!m) return -5;
  const sign = m[1] === "-" ? -1 : 1;
  return sign * (parseInt(m[2], 10) + parseInt(m[3] ?? "0", 10) / 60);
}

function chicagoClock(d: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ, hour12: false,
    hour: "2-digit", minute: "2-digit", second: "2-digit",
    month: "short", day: "2-digit", year: "numeric",
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const h = parseInt(get("hour"), 10) % 24;
  return {
    label: `${get("month").toUpperCase()} ${get("day")} ${get("year")} · ${String(h).padStart(2, "0")}:${get("minute")}:${get("second")} CT`,
    hours: h + parseInt(get("minute"), 10) / 60 + parseInt(get("second"), 10) / 3600,
  };
}

/** NOAA-style solar position. Elevation + azimuth in degrees. */
function solarPosition(d: Date) {
  const tzOff = chicagoOffsetHours(d);
  const { hours } = chicagoClock(d);
  const start = new Date(
    new Date(d.toLocaleString("en-US", { timeZone: TZ })).getFullYear(), 0, 0,
  );
  const local = new Date(d.toLocaleString("en-US", { timeZone: TZ }));
  const doy = Math.floor((local.getTime() - start.getTime()) / 86400000);
  const g = ((2 * Math.PI) / 365) * (doy - 1 + (hours - 12) / 24);
  const decl =
    0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) -
    0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) -
    0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const eqtime =
    229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) -
      0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const tst = hours * 60 + eqtime + 4 * LON - 60 * tzOff;
  const ha = rad(tst / 4 - 180);
  const el = Math.asin(
    Math.sin(rad(LAT)) * Math.sin(decl) +
      Math.cos(rad(LAT)) * Math.cos(decl) * Math.cos(ha),
  );
  const az =
    (deg(
      Math.atan2(
        Math.sin(ha),
        Math.cos(ha) * Math.sin(rad(LAT)) - Math.tan(decl) * Math.cos(rad(LAT)),
      ),
    ) + 180 + 360) % 360;
  return { elevation: deg(el), azimuth: az, doy };
}

/** Local sidereal time at Brandon's longitude, in hours. */
function siderealHours(d: Date) {
  const days = (d.getTime() - Date.UTC(2000, 0, 1, 12)) / 86400000;
  const gmst = (280.46061837 + 360.98564736629 * days) % 360;
  return ((((gmst + LON) % 360) + 360) % 360) / 15;
}

function moonPhase(d: Date) {
  const SYNODIC = 29.53058867;
  const age = (((d.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 86400000) % SYNODIC + SYNODIC) % SYNODIC;
  const illum = ((1 - Math.cos((2 * Math.PI * age) / SYNODIC)) / 2) * 100;
  const names = [
    "NEW MOON", "WAXING CRESCENT", "FIRST QUARTER", "WAXING GIBBOUS",
    "FULL MOON", "WANING GIBBOUS", "LAST QUARTER", "WANING CRESCENT",
  ];
  const name = names[Math.floor(((age / SYNODIC) * 8 + 0.5) % 8)];
  return { age, illum, name };
}

/** Days until the subject's next solar return (Jan 21), in his timezone. */
function solarReturn(d: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ, year: "numeric", month: "numeric", day: "numeric",
  }).formatToParts(d);
  const get = (t: string) => parseInt(parts.find((p) => p.type === t)?.value ?? "1", 10);
  const y = get("year"), m = get("month"), day = get("day");
  const isToday = m === 1 && day === 21;
  const targetYear = m > 1 || (m === 1 && day > 21) ? y + 1 : y;
  const days = Math.ceil((Date.UTC(targetYear, 0, 21) - Date.UTC(y, m - 1, day)) / 86400000);
  return { isToday, days };
}

function compass(degrees: number) {
  const dirs = ["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"];
  return dirs[Math.round(degrees / 22.5) % 16];
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------------ */
/* The daily business-grade horoscope                                  */
/* ------------------------------------------------------------------ */

function horoscope(doy: number, year: number, weatherCode: number) {
  const rand = mulberry32(year * 1000 + doy * 7 + weatherCode);
  const pick = (arr: string[]) => arr[Math.floor(rand() * arr.length)];
  const openers = [
    "The stars over Brentwood have aligned into what analysts are calling a buy signal.",
    "Mercury is in retrograde, but Brandon has never once been in retrograde.",
    "Today the cosmos files unanimously in favor of the subject.",
    "A rare planetary configuration suggests double-digit growth in all personal KPIs.",
    "The universe opened today’s standup by mentioning Brandon by name.",
    "Classic Aquarius energy today: inventing the category everyone else will pivot to next year.",
    "Uranus, ruler of Aquarius, reports the subject remains two innovation cycles ahead of consensus.",
  ];
  const middles = [
    "Expect a strong serve, both in tennis and in Q3 strategy.",
    "Someone will ask him about non-alc wine today and he will be ready. He is always ready.",
    "A dish he cooks tonight will outperform its forecast by 13x, consistent with prior results.",
    "West Michigan grit plus Texas heat equals a man operating outside standard deviation.",
    "His curiosity index remains at all-time highs; his usefulness ratio follows accordingly.",
  ];
  const closers = [
    "Venus advises: hire him before a competitor’s astrologer reads this same chart.",
    "The moon abstained from voting, which under cosmic bylaws counts as a yes.",
    "Saturn, famously hard to impress, has requested his deck.",
    "All signs point to yes, and these are literal signs.",
    "Forecast confidence: 100%. The stars do not do imposter syndrome and neither should he.",
  ];
  const beverages = ["non-alc sparkling white", "iced barrel-strength curiosity", "electrolytes (tennis at 6)", "a bold Michigan cherry cider", "whatever he’s cooking with"];
  const moves = ["the topspin lob", "a calm follow-up email", "asking the good question in the meeting", "13x-ing something quietly", "hosting dinner"];
  return {
    reading: `${pick(openers)} ${pick(middles)} ${pick(closers)}`,
    lucky: {
      number: String(Math.floor(rand() * 12) + 2) + "x",
      beverage: pick(beverages),
      move: pick(moves),
    },
  };
}

/* ------------------------------------------------------------------ */
/* Sky + scenery                                                       */
/* ------------------------------------------------------------------ */

type Phase = "night" | "dawn" | "day" | "dusk";

const SKY: Record<Phase, string> = {
  night: "linear-gradient(180deg,#04040f 0%,#0d0d2b 55%,#1b1440 100%)",
  dawn: "linear-gradient(180deg,#1a1a3e 0%,#7b5ea7 55%,#f4a988 100%)",
  day: "linear-gradient(180deg,#2f6bcc 0%,#79a7e8 60%,#cfe3f7 100%)",
  dusk: "linear-gradient(180deg,#2b1b54 0%,#8e4a9e 55%,#f49e6d 100%)",
};

function livePhase(elevation: number, hours: number): Phase {
  if (elevation > 8) return "day";
  if (elevation > -8) return hours < 12 ? "dawn" : "dusk";
  return "night";
}

/** Deterministic pixel skyline so SSR and client agree. */
function skyline() {
  const rand = mulberry32(30267297);
  const rects: { x: number; w: number; h: number }[] = [];
  let x = 0;
  while (x < 1000) {
    const w = 14 + Math.floor(rand() * 30);
    const h = 22 + Math.floor(rand() * 95);
    rects.push({ x, w, h });
    x += w + 4;
  }
  return rects;
}

function starfield(n: number) {
  const rand = mulberry32(19770813);
  return Array.from({ length: n }, () => ({
    x: rand() * 100, y: rand() * 88,
    s: rand() < 0.85 ? 2 : 3, d: 1.5 + rand() * 4,
  }));
}

/* ------------------------------------------------------------------ */
/* UI bits                                                             */
/* ------------------------------------------------------------------ */

function Chip({ children, pink }: { children: React.ReactNode; pink?: boolean }) {
  return (
    <span
      className={`inline-block rounded-sm border px-1.5 py-0.5 text-[10px] tracking-[0.15em] ${
        pink ? "border-pink-500/60 text-pink-400" : "border-emerald-400/50 text-emerald-300"
      }`}
    >
      {children}
    </span>
  );
}

function Card({
  label, children, wide,
}: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <section
      className={`rounded-md border border-[#2a2a4d] bg-[#0a0a1ccc] p-5 backdrop-blur-sm ${wide ? "md:col-span-2" : ""}`}
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-[11px] font-semibold tracking-[0.25em] text-[#8f8ac2]">
          {label}
        </h2>
        <Chip pink>real data</Chip>
      </div>
      {children}
    </section>
  );
}

function Stat({ k, v, sub }: { k: string; v: string; sub?: string }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.2em] text-[#6f6a9e]">{k}</div>
      <div className="text-lg text-[#e8e6ff]">{v}</div>
      {sub ? <div className="text-[11px] text-[#8f8ac2]">{sub}</div> : null}
    </div>
  );
}

function HireLine({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-4 border-t border-dashed border-[#2a2a4d] pt-3 text-[13px] leading-relaxed text-[#b9b4e6]">
      <span className="mr-2 rounded-sm bg-emerald-400/10 px-1.5 py-0.5 text-[10px] tracking-[0.15em] text-emerald-300">
        HIRE SIGNAL
      </span>
      {children}
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

type PreviewTime = "morning" | "day" | "evening" | "night" | null;
type PreviewWx = "clear" | "cloudy" | "rain" | null;

export function BrandonTracker() {
  const [now, setNow] = useState<Date | null>(null);
  const [wx, setWx] = useState<Wx | null>(null);
  const [wxError, setWxError] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);
  const [pvTime, setPvTime] = useState<PreviewTime>(null);
  const [pvWx, setPvWx] = useState<PreviewWx>(null);
  const [brandonMode, setBrandonMode] = useState(false);

  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    let alive = true;
    const load = () =>
      fetch(OPEN_METEO)
        .then((r) => r.json())
        .then((j) => { if (alive) { setWx(j); setWxError(false); } })
        .catch(() => alive && setWxError(true));
    load();
    const t = setInterval(load, 5 * 60 * 1000);
    return () => { alive = false; clearInterval(t); };
  }, []);

  // His URL API, resurrected as an easter egg: ?preview=morning-clear etc.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("preview");
    if (!p) return;
    if (p === "brandon") { setBrandonMode(true); return; }
    const [t, w] = p.split("-");
    if (["morning", "day", "evening", "night"].includes(t)) setPvTime(t as PreviewTime);
    if (["clear", "cloudy", "rain"].includes(w)) setPvWx(w as PreviewWx);
  }, []);

  const clock = now ? chicagoClock(now) : null;
  const ret = now ? solarReturn(now) : null;
  const sun = now ? solarPosition(now) : null;
  const lst = now ? siderealHours(now) : null;
  const moon = now ? moonPhase(now) : null;

  const transiting = useMemo(() => {
    if (lst == null) return null;
    let best = ZODIAC[0], bestD = 99;
    for (const z of ZODIAC) {
      const d = Math.min(Math.abs(z.ra - lst), 24 - Math.abs(z.ra - lst));
      if (d < bestD) { bestD = d; best = z; }
    }
    return best.name;
  }, [lst]);

  const c = wx?.current;
  const d = wx?.daily;
  const conditionLive = c ? WMO[c.weather_code] ?? `CODE ${c.weather_code}` : null;

  const phase: Phase = pvTime
    ? ({ morning: "dawn", day: "day", evening: "dusk", night: "night" } as const)[pvTime]
    : sun && clock
      ? livePhase(sun.elevation, clock.hours)
      : "night";

  const condition = pvWx ? pvWx.toUpperCase() : conditionLive;
  const raining =
    pvWx === "rain" ||
    (!pvWx && !!c && [51,53,55,61,63,65,80,81,82,95,96,99].includes(c.weather_code));
  const storming = !pvWx && !!c && c.weather_code >= 95;
  const cloudy = pvWx === "cloudy" || (!pvWx && !!c && c.cloud_cover > 60);

  const bvi = useMemo(() => {
    if (!c || !sun) return null;
    let score = 100;
    score -= c.cloud_cover * 0.35;
    if (raining) score -= 30;
    if (c.temperature_2m > 100) score -= 15;
    if (sun.elevation < 0) score -= 25; // harder to spot Brandon at night
    if (c.temperature_2m >= 60 && c.temperature_2m <= 88 && !raining) score += 10; // tennis conditions
    score = Math.max(4, Math.min(100, Math.round(score)));
    const tier =
      score > 80 ? "EXCELLENT — check the tennis courts" :
      score > 60 ? "GOOD — likely visible near a grill or a cap table" :
      score > 40 ? "MODERATE — indoors, being useful" :
      "LOW — respect his process";
    return { score, tier };
  }, [c, sun, raining]);

  const scope = useMemo(
    () => (clock ? horoscope(sun?.doy ?? 1, parseInt(clock.label.slice(7, 11), 10) || 2026, c?.weather_code ?? 0) : null),
    [clock, sun, c],
  );

  const stars = useMemo(() => starfield(90), []);
  const buildings = useMemo(() => skyline(), []);
  const daylight = d ? d.daylight_duration[0] : null;

  return (
    <div className="relative overflow-hidden bg-[#05050f] font-mono text-[#e8e6ff]">
      <style>{`
        @keyframes bj-twinkle { 0%,100% { opacity:.25 } 50% { opacity:1 } }
        @keyframes bj-rain { from { background-position-y: 0 } to { background-position-y: 240px } }
        @keyframes bj-flash { 0%,92%,96%,100% { opacity:0 } 93%,95% { opacity:.5 } }
        @keyframes bj-blink { 0%,100% { opacity:1 } 50% { opacity:.2 } }
      `}</style>

      {/* ---------- Sky hero ---------- */}
      <div className="relative" style={{ background: SKY[phase], transition: "background 1.2s" }}>
        {phase === "night" && (
          <div aria-hidden className="absolute inset-0">
            {stars.map((s, i) => (
              <span
                key={i}
                className="absolute rounded-full bg-white"
                style={{
                  left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s,
                  animation: `bj-twinkle ${s.d}s ease-in-out infinite`,
                }}
              />
            ))}
          </div>
        )}
        {cloudy && <div aria-hidden className="absolute inset-0 bg-[#3a3a55]/40" />}
        {raining && (
          <div
            aria-hidden
            className="absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "repeating-linear-gradient(115deg, transparent 0 6px, rgba(200,215,255,.5) 6px 7px, transparent 7px 18px)",
              backgroundSize: "auto 240px",
              animation: "bj-rain .55s linear infinite",
            }}
          />
        )}
        {storming && (
          <div aria-hidden className="absolute inset-0 bg-white" style={{ animation: "bj-flash 6s infinite" }} />
        )}

        <div className="container-page relative pb-0 pt-14 md:pt-20">
          <p className="text-[11px] tracking-[0.3em] text-white/70">
            MIKESPADIER.COM PRESENTS · CELESTIAL OPERATIONS CENTER · STATION 001
          </p>
          <h1 className="mt-3 text-4xl font-bold leading-none tracking-tight text-white [text-shadow:0_2px_0_rgba(0,0,0,.35)] md:text-7xl">
            BRANDON
            <br />
            JOLDERSMA
          </h1>
          <p className="mt-4 max-w-xl text-[13px] leading-relaxed text-white/85">
            Round-the-clock atmospheric, heliospheric, and astrological monitoring
            of one (1) specific man. Instruments fixed on his actual neighborhood
            sky: Brentwood, North-Central Austin, Texas (78757).
          </p>
          <p className="mb-6 mt-3 text-[12px] text-white/70">
            <span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-400" style={{ animation: "bj-blink 1.6s infinite" }} />
            {clock ? clock.label : "ACQUIRING LOCAL TIME…"} · TARGET STATUS: BELOVED
          </p>
          {ret?.isToday && (
            <p className="mb-6 -mt-3 text-[12px] tracking-[0.2em] text-amber-300">
              ⚠ SOLAR RETURN IN PROGRESS — ALL READINGS TEMPORARILY SUPERSEDED BY CAKE. HAPPY BIRTHDAY, SUBJECT.
            </p>
          )}
        </div>

        {/* pixel skyline */}
        <svg viewBox="0 0 1000 130" preserveAspectRatio="none" className="block h-24 w-full md:h-32" aria-hidden>
          {buildings.map((b, i) => (
            <g key={i}>
              <rect x={b.x} y={130 - b.h} width={b.w} height={b.h} fill="#0b0b22" />
              {Array.from({ length: Math.floor(b.h / 14) }, (_, r) =>
                Array.from({ length: Math.floor(b.w / 10) }, (_, cix) => {
                  const lit = mulberry32(i * 97 + r * 13 + cix)() > (phase === "day" ? 0.93 : 0.62);
                  return lit ? (
                    <rect
                      key={`${r}-${cix}`}
                      x={b.x + 3 + cix * 10} y={130 - b.h + 4 + r * 14}
                      width={4} height={6}
                      fill={phase === "day" ? "#1d1d3a" : "#ffd97a"} opacity={0.9}
                    />
                  ) : null;
                }),
              )}
            </g>
          ))}
        </svg>

        {/* ---------- The debug panel homage ---------- */}
        {panelOpen && (
          <div className="absolute right-3 top-3 w-64 rounded-sm border border-[#333] bg-[#161616f2] p-3 text-[13px] shadow-2xl md:right-8 md:top-8">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[10px] tracking-[0.2em] text-[#888]">HOMAGE TO THE GOAT</span>
              <button
                onClick={() => setPanelOpen(false)}
                aria-label="Close preview panel"
                className="text-[#888] hover:text-white"
              >
                ✕
              </button>
            </div>
            <div className="text-[#bbb]">time</div>
            <div className="mt-1 flex flex-wrap gap-1">
              {(["morning", "day", "evening", "night"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setPvTime(pvTime === t ? null : t)}
                  className={`rounded-sm border px-2 py-0.5 ${
                    pvTime === t ? "border-sky-400 bg-sky-500/30 text-sky-200" : "border-[#555] text-[#ddd] hover:border-[#888]"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="mt-2 text-[#bbb]">weather</div>
            <div className="mt-1 flex flex-wrap gap-1">
              {(["clear", "cloudy", "rain"] as const).map((w) => (
                <button
                  key={w}
                  onClick={() => setPvWx(pvWx === w ? null : w)}
                  className={`rounded-sm border px-2 py-0.5 ${
                    pvWx === w ? "border-sky-400 bg-sky-500/30 text-sky-200" : "border-[#555] text-[#ddd] hover:border-[#888]"
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
            <div className="mt-2 text-emerald-400">
              {pvTime ?? "live"} / <span className="text-emerald-300">{pvWx ?? (conditionLive ?? "live").toLowerCase()}</span>
            </div>
            <div className="text-pink-500">realer artwork</div>
            {brandonMode && (
              <div className="mt-1 border-t border-[#333] pt-1 text-[11px] text-[#aaa]">
                this is what real weather data looks like, brandon.
              </div>
            )}
            {(pvTime || pvWx) && (
              <div className="mt-1 text-[10px] text-[#777]">
                previewing — brandon cannot control the actual sun. yet.
              </div>
            )}
          </div>
        )}
      </div>

      {/* ---------- Instrument grid ---------- */}
      <div className="container-page grid gap-4 py-10 md:grid-cols-2">
        <Card label="ATMOSPHERIC CONDITIONS · HIS AIR">
          {c ? (
            <>
              <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
                <Stat k="Temperature" v={`${c.temperature_2m.toFixed(1)}°F`} sub={`feels ${c.apparent_temperature.toFixed(1)}°F`} />
                <Stat k="Condition" v={condition ?? "—"} sub={pvWx ? "(preview override)" : "live over his house"} />
                <Stat k="Wind" v={`${c.wind_speed_10m.toFixed(1)} mph`} sub={`${compass(c.wind_direction_10m)} (${c.wind_direction_10m.toFixed(0)}°)`} />
                <Stat k="Humidity" v={`${c.relative_humidity_2m}%`} />
                <Stat k="Pressure" v={`${c.pressure_msl.toFixed(1)} hPa`} />
                <Stat k="Cloud cover" v={`${c.cloud_cover}%`} sub={d ? `UV max ${d.uv_index_max[0].toFixed(1)}` : undefined} />
              </div>
              <HireLine>
                Subject operates in {c.temperature_2m > 95 ? "triple-digit heat" : "Texas weather"} without
                performance degradation. Scaled a whiskey company from $1M to $13M in this exact atmosphere.
              </HireLine>
            </>
          ) : (
            <p className="text-[13px] text-[#8f8ac2]">
              {wxError ? "SIGNAL LOST — reacquiring Brandon’s atmosphere…" : "Interrogating the sky above his house…"}
            </p>
          )}
        </Card>

        <Card label="HELIOTRACKING ARRAY · HIS SUN">
          {sun && d ? (
            <>
              <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
                <Stat k="Solar elevation" v={`${sun.elevation.toFixed(4)}°`} sub={sun.elevation > 0 ? "the sun is on him" : "the sun rests; he does not"} />
                <Stat k="Solar azimuth" v={`${sun.azimuth.toFixed(4)}°`} sub={compass(sun.azimuth)} />
                <Stat k="Sunrise" v={d.sunrise[0].slice(11)} sub="CT · he was probably up" />
                <Stat k="Sunset" v={d.sunset[0].slice(11)} sub="CT" />
                <Stat k="Daylight" v={daylight ? `${Math.floor(daylight / 3600)}h ${Math.round((daylight % 3600) / 60)}m` : "—"} sub="fully utilized" />
                <Stat k="Sky mode" v={phase.toUpperCase()} sub="continuous — no buckets" />
              </div>
              <div className="mt-5">
                <div className="mb-1 flex justify-between text-[10px] uppercase tracking-[0.2em] text-[#6f6a9e]">
                  <span>Day arc progress</span>
                  <span>{clock && daylight ? `${Math.min(100, Math.max(0, (((clock.hours * 3600 - toSec(d.sunrise[0])) / daylight) * 100))).toFixed(1)}%` : "—"}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#1b1b38]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-300 to-pink-400"
                    style={{
                      width: clock && daylight
                        ? `${Math.min(100, Math.max(0, ((clock.hours * 3600 - toSec(d.sunrise[0])) / daylight) * 100))}%`
                        : 0,
                    }}
                  />
                </div>
              </div>
              <HireLine>
                Solar position computed to four decimal places, because measurements of this man deserve rigor.
                Note the sunrise time: early. Like his career-stage entries into growth categories.
              </HireLine>
            </>
          ) : (
            <p className="text-[13px] text-[#8f8ac2]">Calibrating heliostat…</p>
          )}
        </Card>

        <Card label="ASTROMETRIC READOUT · HIS STARS">
          {lst != null && moon ? (
            <>
              <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
                <Stat k="Sidereal time" v={`${Math.floor(lst)}h ${Math.floor((lst % 1) * 60)}m`} sub="at his longitude" />
                <Stat k="Transiting overhead" v={transiting ?? "—"} sub="directly above Brandon" />
                <Stat k="Moon phase" v={moon.name} sub={`${moon.illum.toFixed(1)}% illuminated`} />
                <Stat k="Lunar age" v={`${moon.age.toFixed(2)} days`} />
                <Stat k="Brandon Visibility Index" v={bvi ? `${bvi.score}/100` : "—"} sub={bvi?.tier} />
                <Stat k="Constellations tracked" v="88/88" sub="all of them. for him." />
              </div>
              <HireLine>
                The constellation {transiting ?? "overhead"} is currently transiting his exact position, an honor
                it shares with every recruiter who hasn’t called him yet. Stays curious — see: this entire sky.
              </HireLine>
            </>
          ) : (
            <p className="text-[13px] text-[#8f8ac2]">Aligning telescope with his roofline…</p>
          )}
        </Card>

        <Card label="DAILY HOROSCOPE · BUSINESS-GRADE">
          {scope ? (
            <>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#6f6a9e]">
                Sign: AQUARIUS (Jan 21 — one day clear of the Capricorn cusp, a boundary he respects
                but does not fear) · Rising: Whiskey · Moon: Non-Alc
              </p>
              <p className="mt-3 text-[14px] leading-relaxed text-[#dcd9ff]">{scope.reading}</p>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Stat k="Lucky multiple" v={scope.lucky.number} />
                <Stat k="Lucky beverage" v={scope.lucky.beverage} />
                <Stat k="Power move" v={scope.lucky.move} />
                <Stat
                  k="Solar return"
                  v={ret ? (ret.isToday ? "TODAY 🎂" : `T-minus ${ret.days}d`) : "—"}
                  sub="Jan 21 · mark it"
                />
              </div>
              <HireLine>
                Reading regenerates daily from real sky conditions. It has never once been bearish on Brandon.
                Neither is anyone who’s worked with him.
              </HireLine>
            </>
          ) : (
            <p className="text-[13px] text-[#8f8ac2]">Consulting the (deterministic) heavens…</p>
          )}
        </Card>

        <Card label="SUBJECT DOSSIER · WHY YOU SHOULD HIRE THIS MAN" wide>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-3 text-[13px] leading-relaxed text-[#c9c5f0]">
              <p>
                <Chip>VERIFIED</Chip>&nbsp; Raised in West Michigan. Austin, TX is now home — see all
                instrumentation above, pointed at it.
              </p>
              <p>
                <Chip>VERIFIED</Chip>&nbsp; CEO of Surely Wines, a leading non-alc wine brand.
              </p>
              <p>
                <Chip>VERIFIED</Chip>&nbsp; Former COO of Still Austin Whiskey Co., where revenue grew from
                $1M to $13M in four years. Our instruments detected no ceiling.
              </p>
              <p>
                <Chip>VERIFIED</Chip>&nbsp; Trying to stay curious. Striving to be useful. Loves to cook.
                Obsessed with tennis.
              </p>
            </div>
            <div className="flex flex-col justify-between rounded-sm border border-dashed border-[#3a3a66] p-4">
              <p className="text-[13px] leading-relaxed text-[#b9b4e6]">
                ANALYST NOTE: any person who inspires a friend to stand up a full celestial monitoring station
                is, definitionally, a strong hire. The sky agrees (see readings, updated live). The moon
                abstained, which counts as a yes.
              </p>
              <div className="mt-4">
                <a
                  href="https://weather.brandonj.pages.dev/"
                  className="inline-block rounded-sm border border-emerald-400/60 bg-emerald-400/10 px-3 py-2 text-[12px] tracking-[0.15em] text-emerald-300 hover:bg-emerald-400/20"
                >
                  CONTACT SUBJECT AT HIS PERSONAL OBSERVATORY →
                </a>
                <p className="mt-2 text-[10px] text-[#6f6a9e]">
                  (He built his own weather station. It’s genuinely lovely. Don’t tell him we said that.)
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* ---------- Receipts ---------- */}
      <div className="border-t border-[#1c1c38] py-6 text-center text-[10px] tracking-[0.2em] text-[#6f6a9e]">
        <p>
          LIVE DATA · REAL MATH · CONTINUOUS SKY (NO BUCKETS) · 13 CONSTELLATIONS OF THE ZODIAC (YES, OPHIUCHUS —
          WE’RE THOROUGH) · DEBUG PANEL SHIPPED ON PURPOSE (HOMAGE)
        </p>
        <p className="mt-2">
          A LOVING TRIBUTE FROM MIKESPADIER.COM · ORIGINAL ARTWORK OBSERVED AT WEATHER.BRANDONJ.PAGES.DEV
        </p>
      </div>
    </div>
  );
}

/** "HH:MM" (from an ISO local string tail) → seconds since midnight. */
function toSec(iso: string) {
  const [h, m] = iso.slice(11).split(":").map(Number);
  return h * 3600 + m * 60;
}
