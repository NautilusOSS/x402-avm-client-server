import "dotenv/config";
import algosdk from "algosdk";
import { buildPaymentTxn } from "./buildPaymentTxn.js";

const SERVER_URL = process.env.SERVER_URL ?? "http://localhost:3000";
const ALGOD_ENDPOINT = process.env.ALGOD_ENDPOINT ?? "https://mainnet-api.voi.nodely.dev";
const ALGOD_TOKEN = process.env.ALGOD_TOKEN ?? "";
const MNEMONIC = process.env.CLIENT_MNEMONIC ?? "";

async function main() {
  if (!MNEMONIC) {
    console.error("Set CLIENT_MNEMONIC in .env");
    process.exit(1);
  }

  const account = algosdk.mnemonicToSecretKey(MNEMONIC);
  const algod = new algosdk.Algodv2(ALGOD_TOKEN, ALGOD_ENDPOINT, "");

  // 1. Request the premium endpoint
  console.log("→ Requesting GET /premium/joke ...");
  const res402 = await fetch(`${SERVER_URL}/premium/joke`);

  if (res402.status !== 402) {
    console.log(`Unexpected status: ${res402.status}`);
    console.log(await res402.text());
    return;
  }

  const paymentReq = (await res402.json()) as {
    price: string;
    receiver: string;
    note: string;
  };
  console.log(`← 402 Payment Required — ${paymentReq.price}`);

  // 2. Build payment transaction
  console.log("→ Constructing payment transaction ...");
  const txn = await buildPaymentTxn({
    sender: account.addr.toString(),
    receiver: paymentReq.receiver,
    amountMicrounits: 10_000,
    note: paymentReq.note,
    algodClient: algod,
  });

  // 3. Sign transaction
  console.log("→ Signing transaction ...");
  const signedTxn = txn.signTxn(account.sk);
  const b64 = Buffer.from(signedTxn).toString("base64");

  // 4. Submit payment proof
  console.log("→ Submitting payment proof to POST /premium/joke/pay ...");
  const payRes = await fetch(`${SERVER_URL}/premium/joke/pay`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ signedTxns: [b64] }),
  });

  if (!payRes.ok) {
    console.error(`Payment rejected: ${payRes.status}`);
    console.error(await payRes.text());
    return;
  }

  // 5. Receive protected content
  const data = await payRes.json();
  console.log("← Payment verified! Response:");
  console.log(JSON.stringify(data, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
