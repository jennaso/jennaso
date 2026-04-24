

import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '광학 실험실 (Light Lab)',
  description: 'Solid · Volumetric · Hybrid 모드로 빛의 물성을 테스트하는 인터랙티브 프로토타입',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className="antialiased bg-lab-bg text-lab-text">
        {children}
      </body>
    </html>
  );
}
