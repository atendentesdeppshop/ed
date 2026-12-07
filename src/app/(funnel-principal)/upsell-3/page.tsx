import { cookies, headers } from 'next/headers';
import { getUserLayer } from '@/utils/get-user-layer';
import Upsell3WhitePage from '@/components/white-pages/upsells/Upsell3WhitePage';

export const metadata = {
  title: 'Palms & Premium Landscaping',
  description: 'Learn how to use palms and ornamental plants to create a resort-style high-impact garden.',
};

export default async function Page() {
  const cks = await cookies();
  const hdrs = await headers();
  await getUserLayer({ cks, hdrs });

  return (
    <Upsell3WhitePage
      checkoutLink="https://www.checkout-ds24.com/answer/yes?template=light"
      declineLink="https://www.checkout-ds24.com/answer/no"
    />
  );
}
