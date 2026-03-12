# Prompt: Build Basic x402 AVM Demo Using NautilusOSS Libraries

You are building a **minimal working demo** showing how to accept **x402
crypto payments on Algorand / Voi** using the following repositories:

-   https://github.com/NautilusOSS/x402
-   https://github.com/NautilusOSS/x402-avm-facilitator

The goal is to create the **simplest possible end-to-end example**
demonstrating:

Client → HTTP request → 402 payment requirement → wallet payment →
verification → response.

This demo should **not introduce new protocols or abstractions**. It
should reuse the mechanisms already implemented in the above
repositories wherever possible.

------------------------------------------------------------------------

# Objective

Create a small project called:

x402-basic-demo

that demonstrates **a single paid HTTP endpoint**.

The endpoint:

GET /premium/joke

requires payment of **0.01 VOI**.

------------------------------------------------------------------------

# Architecture

The system consists of:

1.  Express server
2.  x402 payment requirement
3.  client request
4.  payment transaction
5.  payment verification
6.  protected response

Flow:

Client\
→ GET /premium/joke\
→ Server responds with 402 Payment Required\
→ Client constructs payment txn\
→ Client signs txn\
→ Client submits payment proof\
→ Server verifies payment using x402 logic\
→ Server returns protected content

------------------------------------------------------------------------

# Important Implementation Rules

Follow these rules strictly.

1.  **Reuse code patterns from NautilusOSS/x402**
2.  **Reuse verification logic from NautilusOSS/x402-avm-facilitator**
3.  Do not invent a new protocol
4.  Do not add unnecessary abstractions
5.  Keep the implementation extremely small

This demo is intended to show **the minimal working x402 flow on AVM
chains**.

------------------------------------------------------------------------

# Project Structure

Create the following structure:

    x402-basic-demo/

    server/
      src/
        index.ts
        routes/premium.ts
        lib/paymentRequirement.ts
        lib/verifyPayment.ts

    client/
      src/
        requestPremium.ts
        buildPaymentTxn.ts

    README.md

------------------------------------------------------------------------

# Server Responsibilities

The server must:

1.  expose route

GET /premium/joke

2.  if payment proof is missing:

return HTTP 402

Example response:

``` json
{
  "error": "payment_required",
  "price": "0.01 VOI",
  "asset": "VOI",
  "receiver": "<SERVER_RECEIVER_ADDRESS>",
  "network": "voi:mainnet",
  "note": "x402 payment for /premium/joke"
}
```

3.  accept payment proof

Example:

``` json
{
  "signedTxns": ["base64EncodedTxn"]
}
```

4.  verify the payment

Use logic inspired by:

https://github.com/NautilusOSS/x402-avm-facilitator

Verification must check:

-   transaction validity
-   correct receiver
-   correct amount
-   expected note
-   correct network
-   transaction confirmation (or safe pending)

5.  if verification passes

return the protected resource:

``` json
{
  "joke": "Why do blockchain developers hate nature? Too many forks."
}
```

------------------------------------------------------------------------

# Client Responsibilities

The client script should:

1.  request the endpoint

GET /premium/joke

2.  detect 402 response

3.  construct payment transaction using Algorand / Voi SDK

Use patterns from:

https://github.com/NautilusOSS/x402

4.  sign the transaction

(for demo purposes use local mnemonic wallet)

5.  send payment proof back to server

POST /premium/joke/pay

or retry request with payment proof header.

6.  receive final response

------------------------------------------------------------------------

# Payment Transaction Requirements

The payment must:

receiver = server address\
amount = 0.01 VOI\
note = "x402 payment for /premium/joke"

Use **Algorand payment transaction format**.

------------------------------------------------------------------------

# Environment Configuration

Use environment variables:

SERVER_RECEIVER_ADDRESS\
ALGOD_ENDPOINT\
ALGOD_TOKEN\
NETWORK=voi-mainnet

------------------------------------------------------------------------

# Dependencies

Use:

-   express
-   algosdk
-   typescript
-   ts-node

If useful, import helpers from:

https://github.com/NautilusOSS/x402

------------------------------------------------------------------------

# README Requirements

Write a README explaining:

1.  what x402 is
2.  how the demo works
3.  how to run server
4.  how to run client
5.  expected request flow

------------------------------------------------------------------------

# Expected Outcome

Running the demo should look like:

Client:

requesting /premium/joke

Server:

402 payment required

Client:

constructing payment transaction\
signing transaction\
submitting payment

Server:

payment verified

Client receives:

``` json
{
  "joke": "Why do blockchain developers hate nature? Too many forks."
}
```

------------------------------------------------------------------------

# Final Goal

Produce a **very small, readable example** demonstrating:

Accepting x402 crypto payments on Voi / Algorand using NautilusOSS
libraries.

The code should be easy for developers to read and extend.

Do not add unnecessary complexity.

