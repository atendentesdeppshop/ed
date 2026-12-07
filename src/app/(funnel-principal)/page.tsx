import { cookies, headers } from 'next/headers';
import { getUserLayer } from '@/utils/get-user-layer';
import ClarityLayer from '@/components/clarity-layer';
import MainWhitePage from '@/components/white-pages/main/MainWhitePage';

export const metadata = {
  title: 'Inner Bloom System — Home Landscaping',
  description: 'Learn residential gardening and landscaping step by step.',
};

export default async function Page() {
  const cks = await cookies();
  const hdrs = await headers();
  const userLayer = await getUserLayer({ cks, hdrs });

  return (
    <>
      <ClarityLayer layer={userLayer} />
      <MainWhitePage />
    </>
  );
}
