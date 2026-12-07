import { describe, expect, it } from "vitest";
import { validateOutboundBaseUrl } from "@/lib/security/url-guard";

describe("validateOutboundBaseUrl (SSRF guard)", () => {
  it("allows valid public HTTPS endpoints and strips trailing slashes", () => {
    const res = validateOutboundBaseUrl("https://api.openai.com/v1///");
    expect(res.ok).toBe(true);
    expect(res.normalizedUrl).toBe("https://api.openai.com/v1");
  });

  it("blocks plain HTTP on public hosts", () => {
    const res = validateOutboundBaseUrl("http://api.openai.com/v1");
    expect(res.ok).toBe(false);
  });

  it("blocks localhost in production mode but allows it in local dev mode", () => {
    expect(
      validateOutboundBaseUrl("http://localhost:11434/v1", {
        allowLocalDev: false,
      }).ok
    ).toBe(false);

    const devRes = validateOutboundBaseUrl("http://localhost:11434/v1/", {
      allowLocalDev: true,
    });
    expect(devRes.ok).toBe(true);
    expect(devRes.normalizedUrl).toBe("http://localhost:11434/v1");
  });

  it("blocks private IPv4 ranges, link-local metadata, and internal hostnames", () => {
    const dangerous = [
      "https://127.0.0.1/v1",
      "https://10.0.0.5/v1",
      "https://172.16.0.1/v1",
      "https://192.168.1.10/v1",
      "https://169.254.169.254/latest/meta-data",
      "https://metadata.google.internal/computeMetadata/v1",
      "https://service.internal/v1",
      "https://printer.local/v1",
      "https://2130706433/v1",
      "https://[::1]/v1",
      "https://[::ffff:127.0.0.1]/v1",
      "https://user:pass@api.openai.com/v1",
    ];

    for (const url of dangerous) {
      expect(validateOutboundBaseUrl(url).ok, `expected blocked: ${url}`).toBe(
        false
      );
    }
  });
});
