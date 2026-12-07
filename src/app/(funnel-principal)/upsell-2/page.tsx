import { cookies, headers } from 'next/headers';
import { getUserLayer } from '@/utils/get-user-layer';
import Upsell2WhitePage from '@/components/white-pages/upsells/Upsell2WhitePage';

export const metadata = {
  title: 'Flowers & Colors: The Blooming Guide',
  description: 'Learn how to stimulate blooms, vibrant colors, and longer-lasting flowers.',
};

export default async function Page() {
  const cks = await cookies();
  const hdrs = await headers();
  await getUserLayer({ cks, hdrs });

  return (
    <Upsell2WhitePage
      checkoutLink="https://www.checkout-ds24.com/answer/yes?template=light"
      declineLink="https://www.checkout-ds24.com/answer/no"
    />
  );
}
