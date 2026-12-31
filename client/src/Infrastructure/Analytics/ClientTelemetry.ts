import crypto from "crypto";

function cleanIpCandidate(raw: string): string | null {
  let value = raw.trim().replace(/^"|"$/g, "");
  if (!value) return null;

  if (value.startsWith("[")) {
    const end = value.indexOf("]");
    if (end > 1) {
      value = value.slice(1, end);
    }
  } else if (/^\d{1,3}(\.\d{1,3}){3}:\d+$/.test(value)) {
    value = value.split(":")[0] ?? value;
  }

  if (value.toLowerCase().startsWith("::ffff:")) {
    value = value.slice(7);
  }

  if (value === "::1" || value === "0:0:0:0:0:0:0:1") {
    return "127.0.0.1";
  }

  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(value)) {
    return value;
  }
  if (/^[0-9a-fA-F:]+$/.test(value) && value.includes(":")) {
    return value.toLowerCase();
  }
  return null;
}

function isPrivateOrLocalIp(ip: string): boolean {
  return (
    ip === "127.0.0.1" ||
    ip.startsWith("10.") ||
    ip.startsWith("192.168.") ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(ip) ||
    ip.startsWith("fc") ||
    ip.startsWith("fd") ||
    ip.startsWith("fe80:")
  );
}

export function resolveVisitorIp(req: Request): string {
  const directHeaders = [
    "cf-connecting-ip",
    "true-client-ip",
    "x-vercel-forwarded-for",
    "x-real-ip",
    "x-client-ip",
  ];

  const candidates: string[] = [];

  for (const name of directHeaders) {
    const val = req.headers.get(name);
    if (!val) continue;
    for (const part of val.split(",")) {
      const cleaned = cleanIpCandidate(part);
      if (cleaned) candidates.push(cleaned);
    }
  }

  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    for (const part of xff.split(",")) {
      const cleaned = cleanIpCandidate(part);
      if (cleaned) candidates.push(cleaned);
    }
  }

  const forwarded = req.headers.get("forwarded");
  if (forwarded) {
    const matches = forwarded.matchAll(/for=([^;,\s]+)/gi);
    for (const match of matches) {
      const cleaned = cleanIpCandidate(match[1] ?? "");
      if (cleaned) candidates.push(cleaned);
    }
  }

  const publicIp = candidates.find((ip) => !isPrivateOrLocalIp(ip));
  if (publicIp) return publicIp;
  return candidates[0] ?? "127.0.0.1";
}

export function resolveCountry(req: Request, ip: string): string {
  const header =
    req.headers.get("x-vercel-ip-country") ??
    req.headers.get("cf-ipcountry") ??
    req.headers.get("x-country-code");
  if (header && header.trim() && header.trim().toUpperCase() !== "XX") {
    return header.trim().toUpperCase();
  }
  return isPrivateOrLocalIp(ip) ? "Local" : "Unknown";
}

export function parseUserAgent(uaRaw: string): {
  deviceType: string;
  browser: string;
  os: string;
} {
  const ua = uaRaw || "";
  const lower = ua.toLowerCase();

  let deviceType = "Desktop";
  if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(ua)) {
    deviceType = "Tablet";
  } else if (/mobile|iphone|ipod|android.*mobile|windows phone/i.test(ua)) {
    deviceType = "Mobile";
  }

  let browser = "Other";
  if (lower.includes("edg/")) browser = "Edge";
  else if (lower.includes("opr/") || lower.includes("opera")) browser = "Opera";
  else if (lower.includes("firefox/")) browser = "Firefox";
  else if (lower.includes("chrome/") && !lower.includes("edg/"))
    browser = "Chrome";
  else if (lower.includes("safari/") && !lower.includes("chrome/"))
    browser = "Safari";

  let os = "Other";
  if (lower.includes("windows")) os = "Windows";
  else if (lower.includes("iphone") || lower.includes("ipad")) os = "iOS";
  else if (lower.includes("android")) os = "Android";
  else if (lower.includes("mac os") || lower.includes("macintosh"))
    os = "macOS";
  else if (lower.includes("linux")) os = "Linux";

  return { deviceType, browser, os };
}

export function parseReferrerDomain(
  referrer: string,
  hostHeader: string | null
): string {
  if (!referrer || !referrer.trim()) return "Direct";
  try {
    const parsed = new URL(referrer);
    const refHost = parsed.host.toLowerCase().replace(/^www\./, "");
    const ownHost = (hostHeader ?? "").toLowerCase().replace(/^www\./, "");
    if (!refHost || (ownHost && refHost === ownHost)) return "Direct";
    return refHost;
  } catch {
    return "Direct";
  }
}

export function computeVisitorHash(ip: string, ua: string): string {
  const day = new Date().toISOString().slice(0, 10);
  return crypto
    .createHash("sha256")
    .update(`${ip}|${ua}|${day}`)
    .digest("hex")
    .slice(0, 24);
}
