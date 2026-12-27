"use client";

import {
  CavaCheckoutModal,
  type CavaCheckoutModalProps,
  type CavaGateTier,
} from "@incodiy/cavagate";
import { readCavaTier } from "./env";

export type CraftPaymentProps = CavaCheckoutModalProps & {
  tier?: CavaGateTier;
};

/**
 * Thin adapter wrapping @incodiy/cavagate for server-authoritative checkout & BYO gateways (ADR-019).
 */
export function CraftPayment({ tier, ...props }: CraftPaymentProps) {
  const resolvedTier = readCavaTier("NEXT_PUBLIC_CAVAGATE_TIER", tier);
  return (
    <div data-payment-tier={resolvedTier}>
      <CavaCheckoutModal {...props} />
    </div>
  );
}

export {
  PaymentGatewayConfigForm as CraftGatewayConfigForm,
  PaymentMethodSelector as CraftPaymentMethodSelector,
  PaymentInstructionsAccordion as CraftPaymentInstructions,
  CountdownTimer as CraftReservationCountdown,
  SandboxHelperPanel as CraftSandboxHelperPanel,
  MIDTRANS_SANDBOX_DATA,
  XENDIT_SANDBOX_DATA,
  validateKeyEnvironment,
  maskSecret,
} from "@incodiy/cavagate";
