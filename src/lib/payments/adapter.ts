import type { PaymentMethod, PaymentStatus } from "@/types/database";

export interface PaymentIntentInput {
  orderNumber: string;
  amountCents: number;
  currency: string;
  customerEmail: string;
  method: PaymentMethod;
}

export interface PaymentIntentResult {
  provider: string;
  method: PaymentMethod;
  status: PaymentStatus;
  clientSecret?: string;
  redirectUrl?: string;
  instructions: string;
}

export interface PaymentProviderAdapter {
  readonly method: PaymentMethod;
  readonly label: string;
  readonly enabled: boolean;
  readonly description: string;
  createPaymentIntent(
    input: PaymentIntentInput
  ): Promise<PaymentIntentResult>;
}

const codProvider: PaymentProviderAdapter = {
  method: "cod",
  label: "Cash on Delivery",
  enabled: true,
  description:
    "Settle upon insured courier delivery via cash or portable terminal.",
  async createPaymentIntent() {
    return {
      provider: "khora-cod",
      method: "cod",
      status: "unpaid",
      instructions:
        "Payment will be collected upon arrival by our white-glove courier.",
    };
  },
};

const cardProvider: PaymentProviderAdapter = {
  method: "card",
  label: "Card Payment (Coming Soon)",
  enabled: false,
  description:
    "Stripe Checkout adapter pre-wired for encrypted card & Apple Pay processing.",
  async createPaymentIntent() {
    throw new Error("Online card processing is not yet activated.");
  },
};

const wireProvider: PaymentProviderAdapter = {
  method: "wire",
  label: "Private Bank Wire (Coming Soon)",
  enabled: false,
  description:
    "Reserved for bespoke atelier commissions and numbered collector editions.",
  async createPaymentIntent() {
    throw new Error("Bank wire automation is not yet activated.");
  },
};

export const PAYMENT_PROVIDERS: Record<PaymentMethod, PaymentProviderAdapter> =
  {
    cod: codProvider,
    card: cardProvider,
    wire: wireProvider,
  };

export function getAvailablePaymentProviders(): PaymentProviderAdapter[] {
  return Object.values(PAYMENT_PROVIDERS);
}
