import algosdk from "algosdk";
import type { PaymentRequirement } from "./paymentRequirement.js";

const GENESIS_HASHES: Record<string, string> = {
  "algorand:mainnet": "wGHE2Pwdvd7S12BL5FaOP20EGYesN73ktiC1qzkkit8=",
  "algorand:testnet": "SGO1GKSzyE7IEPItTxCByw9x8FmnrCDexi9/cOUJOiI=",
  "voi:mainnet": "r20fSQI8gWe/kFZziNonSPCXLwcQmH/nxROvnnueWOk=",
};

function getAlgodClient(): algosdk.Algodv2 {
  const url = process.env.ALGOD_ENDPOINT ?? "https://mainnet-api.voi.nodely.dev";
  const token = process.env.ALGOD_TOKEN ?? "";
  return new algosdk.Algodv2(token, url, "");
}

export interface VerifyResult {
  ok: boolean;
  txId: string;
  errors: string[];
}

/**
 * Verify a signed payment transaction group against expected requirements.
 * Follows the validation pattern from NautilusOSS/x402-avm-facilitator.
 */
export async function verifyPayment(
  signedTxns: string[],
  requirement: PaymentRequirement,
): Promise<VerifyResult> {
  const errors: string[] = [];

  if (!signedTxns.length) {
    return { ok: false, txId: "", errors: ["signedTxns is empty"] };
  }

  let decoded: { signed: algosdk.SignedTransaction; txn: algosdk.Transaction; raw: Uint8Array }[];
  try {
    decoded = signedTxns.map((b64, i) => {
      const raw = new Uint8Array(Buffer.from(b64, "base64"));
      const signed = algosdk.decodeSignedTransaction(raw);
      return { raw, signed, txn: signed.txn };
    });
  } catch (err) {
    return { ok: false, txId: "", errors: [`Failed to decode transactions: ${err}`] };
  }

  const expectedHash = GENESIS_HASHES[requirement.network];
  if (expectedHash) {
    for (let i = 0; i < decoded.length; i++) {
      const gh = decoded[i].txn.genesisHash;
      const txnHash = gh ? Buffer.from(gh).toString("base64") : "";
      if (txnHash !== expectedHash) {
        errors.push(`Transaction ${i} genesis hash mismatch`);
      }
    }
  }

  const payTxn = decoded.find((entry) => {
    const txn = entry.txn;
    if (txn.type !== "pay") return false;
    if (!txn.payment) return false;

    const receiver = txn.payment.receiver.toString();
    if (receiver !== requirement.receiver) return false;

    if (Number(txn.payment.amount) < requirement.amountMicrounits) return false;

    const noteStr = txn.note?.length ? Buffer.from(txn.note).toString("utf-8") : "";
    if (noteStr !== requirement.note) return false;

    return true;
  });

  if (!payTxn) {
    errors.push("No matching payment transaction found in group");
    return { ok: false, txId: "", errors };
  }

  if (errors.length > 0) {
    return { ok: false, txId: "", errors };
  }

  const client = getAlgodClient();

  try {
    const rawGroup = decoded.map((e) => e.raw);
    const resp = await client.sendRawTransaction(rawGroup).do();
    const txId: string = resp.txid;

    const confirmed = await algosdk.waitForConfirmation(client, txId, 5);
    return { ok: true, txId, errors: [] };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { ok: false, txId: "", errors: [`Submission/confirmation failed: ${msg}`] };
  }
}
