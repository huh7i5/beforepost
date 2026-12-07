export interface UrlValidationResult {
  ok: boolean;
  normalizedUrl?: string;
  error?: string;
}

const PRIVATE_HOSTNAMES = new Set([
  "localhost",
  "localhost.localdomain",
  "ip6-localhost",
  "ip6-loopback",
  "metadata.google.internal",
  "metadata",
]);

function isPrivateIpv4(ip: string): boolean {
  const parts = ip.split(".").map((segment) => Number(segment));
  if (
    parts.length !== 4 ||
    parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)
  ) {
    return true;
  }

  const [a, b] = parts;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 127) return true; // 127.0.0.0/8
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local & cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
  if (a >= 224) return true; // multicast / reserved
  return false;
}

function isIpv4Literal(host: string): boolean {
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(host);
}

function isNumericOrHexIpTrick(host: string): boolean {
  return /^(0x[0-9a-f]+|\d+)$/i.test(host);
}

function isPrivateIpv6(host: string): boolean {
  const cleaned = host.replace(/^\[|\]$/g, "").toLowerCase();
  if (cleaned === "::1" || cleaned === "::") return true;
  if (cleaned.startsWith("fe80:") || cleaned.startsWith("fe9") || cleaned.startsWith("fea") || cleaned.startsWith("feb")) {
    return true;
  }
  if (cleaned.startsWith("fc") || cleaned.startsWith("fd")) return true;
  if (cleaned.startsWith("::ffff:")) {
    const mapped = cleaned.slice("::ffff:".length);
    if (isIpv4Literal(mapped)) {
      return isPrivateIpv4(mapped);
    }
    return true;
  }
  return false;
}

/**
 * Validates outbound user-configured LLM Base URLs in server proxy routes
 * to prevent SSRF attacks when deployed publicly.
 */
export function validateOutboundBaseUrl(
  rawUrl: string,
  options?: { allowLocalDev?: boolean }
): UrlValidationResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { ok: false, error: "API Base URL 不能为空。" };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, error: "API Base URL 格式无效，请检查是否包含 https:// 前缀。" };
  }

  if (parsed.username || parsed.password) {
    return { ok: false, error: "Base URL 不允许包含用户名或密码。" };
  }

  const allowLocalDev = Boolean(options?.allowLocalDev);
  const host = parsed.hostname.toLowerCase();
  const isLocalHost =
    host === "localhost" || host === "127.0.0.1" || host === "[::1]" || host === "::1";

  if (parsed.protocol !== "https:") {
    if (parsed.protocol === "http:" && allowLocalDev && isLocalHost) {
      return {
        ok: true,
        normalizedUrl: parsed.toString().replace(/\/+$/, ""),
      };
    }
    return {
      ok: false,
      error: "出于安全限制，服务端代理模式仅允许使用 https:// 协议的公网接口。",
    };
  }

  if (allowLocalDev && isLocalHost) {
    return {
      ok: true,
      normalizedUrl: parsed.toString().replace(/\/+$/, ""),
    };
  }

  if (
    PRIVATE_HOSTNAMES.has(host) ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".localhost")
  ) {
    return {
      ok: false,
      error: "安全策略拒绝访问本地或内网域名。若使用本地 Ollama，请在本地开发模式或切换到浏览器直连模式。",
    };
  }

  if (isNumericOrHexIpTrick(host)) {
    return { ok: false, error: "不允许使用纯数字或十六进制 IP 地址。" };
  }

  if (isIpv4Literal(host) && isPrivateIpv4(host)) {
    return { ok: false, error: "安全策略拒绝访问内网、保留或云元数据 IP 地址。" };
  }

  if (host.includes(":") && isPrivateIpv6(host)) {
    return { ok: false, error: "安全策略拒绝访问内网或本地 IPv6 地址。" };
  }

  return {
    ok: true,
    normalizedUrl: parsed.toString().replace(/\/+$/, ""),
  };
}
