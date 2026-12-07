'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { notFoundLabels } from '@/i18n/ui';

export default function NotFound() {
  const { lang } = useParams() ?? {};
  const locale = notFoundLabels[lang] ? lang : 'it';
  const labels = notFoundLabels[locale];
  return <div className="container" style={{ paddingBlock: '4rem' }}>
    <h1>{labels.title}</h1>
    <p>{labels.text}</p>
    <Link href={`/${locale}`}>{labels.home}</Link>
  </div>;
}
