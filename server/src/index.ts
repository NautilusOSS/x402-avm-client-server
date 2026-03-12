import "dotenv/config";
import express from "express";
import premiumRouter from "./routes/premium.js";

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(premiumRouter);

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "x402-basic-demo" });
});

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => {
  console.log(`x402-basic-demo server listening on http://localhost:${port}`);
});
