// Transaction and payment types used for Stripe payments and history.

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export type Transaction = {
  id: string;
  appointmentId: string;
  customerId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  stripeSessionId?: string;
};
