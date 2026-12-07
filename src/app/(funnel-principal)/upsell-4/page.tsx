import { cookies, headers } from 'next/headers';
import { getUserLayer } from '@/utils/get-user-layer';
import Upsell4WhitePage from '@/components/white-pages/upsells/Upsell4WhitePage';

export const metadata = {
  title: 'SOS Pests & Annual Fertilization Planner',
  description: 'Learn how to spot common pest and disease warning signs early.',
};

export default async function Page() {
  const cks = await cookies();
  const hdrs = await headers();
  await getUserLayer({ cks, hdrs });

  return (
    <Upsell4WhitePage
      checkoutLink="https://www.checkout-ds24.com/answer/yes?template=light"
      declineLink="https://www.checkout-ds24.com/answer/no"
    />
  );
}
