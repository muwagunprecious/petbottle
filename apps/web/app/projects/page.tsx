import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default function ProjectsRedirectPage() {
  redirect('/about#our-projects');
}
