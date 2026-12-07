import { cookies, headers } from 'next/headers';
import { getUserLayer } from '@/utils/get-user-layer';
import Upsell1WhitePage from '@/components/white-pages/upsells/Upsell1WhitePage';

export const metadata = {
  title: 'Urban Oasis Indoor Plants — Houseplant Guide',
  description: 'Learn how to grow healthy houseplants in apartments and small indoor spaces.',
};

export default async function Page() {
  const cks = await cookies();
  const hdrs = await headers();
  await getUserLayer({ cks, hdrs });

  return (
    <Upsell1WhitePage
      checkoutLink="https://www.checkout-ds24.com/answer/yes?template=light"
      declineLink="https://www.checkout-ds24.com/answer/no"
    />
  );
}
