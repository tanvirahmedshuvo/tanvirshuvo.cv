import type { Metadata } from 'next';
import StoriesAdmin from '../components/StoriesAdmin';

export const metadata: Metadata = {
  title: 'Post a story',
  description: 'Private page for posting work updates.',
  robots: { index: false, follow: false },
  alternates: { canonical: '/stories-admin/' },
};

export default function StoriesAdminPage() {
  return <main id="main" className="sa"><StoriesAdmin /></main>;
}
