import type { PaymentProvider } from '@bb/shared';
import { env } from '../env';
import type { PaymentGateway } from './gateway';
import { FlutterwaveGateway } from './flutterwave';
import { PaystackGateway } from './paystack';

const overrides = new Map<PaymentProvider, PaymentGateway>();
const instances = new Map<PaymentProvider, PaymentGateway>();

export function getGateway(provider: PaymentProvider = env().PAYMENT_PROVIDER): PaymentGateway {
  const o = overrides.get(provider);
  if (o) return o;
  let g = instances.get(provider);
  if (!g) {
    g = provider === 'flutterwave' ? new FlutterwaveGateway() : new PaystackGateway();
    instances.set(provider, g);
  }
  return g;
}

/** Test seam: inject a sandbox/fake gateway. */
export function setGatewayForTests(provider: PaymentProvider, gateway: PaymentGateway | null): void {
  if (gateway) overrides.set(provider, gateway);
  else overrides.delete(provider);
}
