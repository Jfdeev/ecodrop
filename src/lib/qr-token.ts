import { SignJWT, jwtVerify } from "jose";

export type QrPayload = {
  partnerId: string;
  productType: string;
  weightKg: number;
  nonce: string;
};

function secret(): Uint8Array {
  const s = process.env.QR_SECRET;
  if (!s) throw new Error("QR_SECRET is not set in .env.local");
  return new TextEncoder().encode(s);
}

const TTL_SECONDS = 60 * 10;

export async function signQr(payload: QrPayload): Promise<string> {
  return await new SignJWT({
    partnerId: payload.partnerId,
    productType: payload.productType,
    weightKg: payload.weightKg,
    nonce: payload.nonce,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${TTL_SECONDS}s`)
    .setIssuer("ecodrop-machine")
    .sign(secret());
}

export class QrTokenError extends Error {
  code: "invalid" | "expired";
  constructor(code: "invalid" | "expired", message: string) {
    super(message);
    this.code = code;
  }
}

export async function verifyQr(token: string): Promise<QrPayload> {
  try {
    const { payload } = await jwtVerify(token, secret(), {
      issuer: "ecodrop-machine",
    });
    const partnerId = String(payload.partnerId ?? "");
    const productType = String(payload.productType ?? "");
    const weightKg = Number(payload.weightKg ?? 0);
    const nonce = String(payload.nonce ?? "");
    if (!partnerId || !productType || !nonce) {
      throw new QrTokenError("invalid", "QR Code com payload incompleto.");
    }
    return { partnerId, productType, weightKg, nonce };
  } catch (err) {
    if (err instanceof QrTokenError) throw err;
    const message = (err as Error)?.message ?? "";
    if (message.toLowerCase().includes("expired")) {
      throw new QrTokenError("expired", "QR Code expirado. Peça outro.");
    }
    throw new QrTokenError("invalid", "QR Code inválido.");
  }
}
