export interface PaymentRequirement {
  price: string;
  asset: string;
  receiver: string;
  network: string;
  note: string;
  amountMicrounits: number;
}

export function getPaymentRequirement(): PaymentRequirement {
  const receiver = process.env.SERVER_RECEIVER_ADDRESS;
  if (!receiver) throw new Error("SERVER_RECEIVER_ADDRESS not set");

  return {
    price: "0.01 VOI",
    asset: "VOI",
    receiver,
    network: process.env.NETWORK ?? "voi:mainnet",
    note: "x402 payment for /premium/joke",
    amountMicrounits: 10_000,
  };
}
