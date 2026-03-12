# x402 Basic Demo — AVM Payments on Voi

A minimal working example showing how to accept **x402 crypto payments** on
**Voi / Algorand** using patterns from:

- [NautilusOSS/x402](https://github.com/NautilusOSS/x402) — the x402 open
  standard for internet-native payments
- [NautilusOSS/x402-avm-facilitator](https://github.com/NautilusOSS/x402-avm-facilitator)
  — AVM payment verification & submission

## What is x402?

**x402** is an open standard that brings the HTTP `402 Payment Required` status
code to life. A server responds with **402** when a resource requires payment,
the client constructs and signs a blockchain transaction, then submits payment
proof back to the server. Once verified, the server returns the protected
resource.

This demo implements the simplest possible end-to-end flow:

```
Client → GET /premium/joke
       ← 402 Payment Required (price, receiver, note)
       → builds & signs VOI payment transaction
       → POST /premium/joke/pay { signedTxns }
       ← server verifies, submits, and confirms on-chain
       ← { joke: "..." }
```

## Project Structure

```
server/
  src/
    index.ts                    Express server entry point
    routes/premium.ts           GET /premium/joke & POST /premium/joke/pay
    lib/paymentRequirement.ts   Payment requirement definition
    lib/verifyPayment.ts        Transaction decode, validate, submit & confirm

client/
  src/
    requestPremium.ts           Full client flow: request → pay → receive
    buildPaymentTxn.ts          Build native AVM payment transaction
```

## Setup

```bash
npm install
cp .env.example .env
```

Edit `.env`:

- **`SERVER_RECEIVER_ADDRESS`** — your Voi wallet address (receives payments)
- **`CLIENT_MNEMONIC`** — 25-word mnemonic for the paying wallet (must hold VOI)

The defaults use Voi mainnet via the free [Nodely](https://nodely.dev) endpoint.

## Run

Start the server:

```bash
npm run server
```

In another terminal, run the client:

```bash
npm run client
```

## Expected Output

**Client:**

```
→ Requesting GET /premium/joke ...
← 402 Payment Required — 0.01 VOI
→ Constructing payment transaction ...
→ Signing transaction ...
→ Submitting payment proof to POST /premium/joke/pay ...
← Payment verified! Response:
{
  "joke": "Why do blockchain developers hate nature? Too many forks."
}
```

**Server:**

```
x402-basic-demo server listening on http://localhost:3000
Payment verified — txId: ABC123...
```

## How Verification Works

The server reuses the validation pattern from
[x402-avm-facilitator](https://github.com/NautilusOSS/x402-avm-facilitator):

1. Decode base64 signed transactions via `algosdk.decodeSignedTransaction`
2. Verify genesis hash matches the expected network (Voi mainnet)
3. Find a `pay` transaction matching the required **receiver**, **amount**, and
   **note**
4. Submit the signed transaction group to the network
5. Wait for on-chain confirmation

## Payment Details

| Field    | Value                               |
| -------- | ----------------------------------- |
| Amount   | 0.01 VOI (10,000 microunits)        |
| Asset    | VOI (native)                        |
| Network  | `voi:mainnet`                       |
| Note     | `x402 payment for /premium/joke`    |

## Dependencies

- **algosdk** — Algorand/Voi SDK for transaction construction & signing
- **express** — HTTP server
- **dotenv** — environment configuration
- **tsx** — TypeScript execution
