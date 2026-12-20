import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function DashboardContentRedirectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  redirect(`/slumfilms/content/${slug}`);
}
