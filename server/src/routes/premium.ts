import { Router } from "express";
import { getPaymentRequirement } from "../lib/paymentRequirement.js";
import { verifyPayment } from "../lib/verifyPayment.js";

const router = Router();

router.get("/premium/joke", (_req, res) => {
  const req402 = getPaymentRequirement();
  res.status(402).json({
    error: "payment_required",
    price: req402.price,
    asset: req402.asset,
    receiver: req402.receiver,
    network: req402.network,
    note: req402.note,
  });
});

router.post("/premium/joke/pay", async (req, res) => {
  const { signedTxns } = req.body as { signedTxns?: string[] };
  if (!signedTxns || !Array.isArray(signedTxns) || signedTxns.length === 0) {
    res.status(400).json({ error: "Missing signedTxns array" });
    return;
  }

  const requirement = getPaymentRequirement();
  const result = await verifyPayment(signedTxns, requirement);

  if (!result.ok) {
    res.status(400).json({ error: "payment_invalid", details: result.errors });
    return;
  }

  console.log(`Payment verified — txId: ${result.txId}`);

  res.json({
    joke: "Why do blockchain developers hate nature? Too many forks.",
  });
});

export default router;
