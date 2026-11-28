import CryptoJS from "crypto-js";

const RUNTIME_PEPPER = String.fromCharCode(
  83, 68, 95, 86, 50, 95, 71, 85, 65, 82, 68, 58, 58, 50, 48, 50, 54
);
const BASE_SECRET = `${process.env.NEXT_PUBLIC_CRYPTO_SECRET || "sd-core"}::${RUNTIME_PEPPER}`;
const SIGN_KEY = CryptoJS.SHA256(`${BASE_SECRET}:req-sign`).toString();

export interface EncryptedEnvelope {
  ok: 1;
  v: 2;
  ts: number;
  p: string;
}

function deriveBucketKey(ts: number): string {
  const bucket = Math.floor(ts / 60000);
  return CryptoJS.SHA256(`${BASE_SECRET}:${bucket}`).toString();
}

export function encryptData(data: unknown): string {
  const stringified = typeof data === "string" ? data : JSON.stringify(data);
  return CryptoJS.AES.encrypt(stringified, BASE_SECRET).toString();
}

export function encryptPayload(data: unknown): EncryptedEnvelope {
  const ts = Date.now();
  const stringified = typeof data === "string" ? data : JSON.stringify(data);
  const key = deriveBucketKey(ts);
  const p = CryptoJS.AES.encrypt(stringified, key).toString();
  return { ok: 1, v: 2, ts, p };
}

export function decryptData<T>(input: string | EncryptedEnvelope): T {
  try {
    let ciphertext: string;
    let key: string;

    if (input && typeof input === "object" && input.v === 2 && typeof input.p === "string") {
      ciphertext = input.p;
      key = deriveBucketKey(input.ts);
    } else if (typeof input === "string") {
      ciphertext = input;
      key = BASE_SECRET;
    } else {
      throw new Error("Invalid encrypted payload format");
    }

    const bytes = CryptoJS.AES.decrypt(ciphertext, key);
    const decryptedString = bytes.toString(CryptoJS.enc.Utf8);

    if (!decryptedString) {
      throw new Error("Decryption failed: Empty result");
    }

    return JSON.parse(decryptedString);
  } catch (error) {
    console.error("Decryption Error:", error);
    throw error;
  }
}

function canonicalizeSignTarget(pathWithQuery: string): string {
  const withoutHash = pathWithQuery.split("#")[0];
  const qIdx = withoutHash.indexOf("?");
  if (qIdx === -1) return withoutHash;
  const pathname = withoutHash.slice(0, qIdx);
  const rawSearch = withoutHash.slice(qIdx + 1);
  if (!rawSearch) return pathname;
  const params = new URLSearchParams(rawSearch);
  params.sort();
  const qs = params.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

export function createRequestSignature(pathWithQuery: string): {
  ts: string;
  nonce: string;
  sig: string;
} {
  const ts = Date.now().toString();
  const nonce =
    Math.random().toString(36).slice(2, 10) +
    Date.now().toString(36).slice(-4);
  const canonical = canonicalizeSignTarget(pathWithQuery);
  const sig = CryptoJS.HmacSHA256(
    `${canonical}|${ts}|${nonce}`,
    SIGN_KEY
  ).toString();
  return { ts, nonce, sig };
}

export function verifyRequestSignature(
  pathWithQuery: string,
  ts: string | null,
  nonce: string | null,
  sig: string | null
): boolean {
  if (!ts || !nonce || !sig) return false;
  const tsNum = Number(ts);
  if (!Number.isFinite(tsNum) || Math.abs(Date.now() - tsNum) > 120_000) {
    return false;
  }

  const canonical = canonicalizeSignTarget(pathWithQuery);
  const expected = CryptoJS.HmacSHA256(
    `${canonical}|${ts}|${nonce}`,
    SIGN_KEY
  ).toString();

  if (expected.length !== sig.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ sig.charCodeAt(i);
  }
  return diff === 0;
}
