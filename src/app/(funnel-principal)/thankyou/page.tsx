import { cookies, headers } from 'next/headers';
import { getUserLayer } from '@/utils/get-user-layer';
import ThankyouWhitePage from '@/components/white-pages/thankyou/ThankyouWhitePage';

export const metadata = {
  title: 'Thank You For Your Purchase',
  description: 'Your order has been received successfully.',
};

export default async function Page() {
  const cks = await cookies();
  const hdrs = await headers();
  await getUserLayer({ cks, hdrs });

  return <ThankyouWhitePage />;
}
