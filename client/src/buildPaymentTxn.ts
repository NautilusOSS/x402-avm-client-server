import algosdk from "algosdk";

export interface PaymentParams {
  sender: string;
  receiver: string;
  amountMicrounits: number;
  note: string;
  algodClient: algosdk.Algodv2;
}

/**
 * Build an Algorand/Voi native payment transaction.
 * Uses the same pay-transaction format expected by the x402-avm-facilitator.
 */
export async function buildPaymentTxn(params: PaymentParams): Promise<algosdk.Transaction> {
  const sp = await params.algodClient.getTransactionParams().do();
  return algosdk.makePaymentTxnWithSuggestedParamsFromObject({
    sender: params.sender,
    receiver: params.receiver,
    amount: params.amountMicrounits,
    note: new TextEncoder().encode(params.note),
    suggestedParams: sp,
  });
}
