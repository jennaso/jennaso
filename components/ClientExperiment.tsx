'use client';

import dynamic from 'next/dynamic';

/**
 * Three.js / R3F 는 브라우저 WebGL 이 필요하므로 SSR 에서 실행되면 안 된다.
 *
 * Next.js 15 부터 `dynamic({ ssr: false })` 는 Server Component 에서 호출할 수 없게
 * 되어, 이렇게 "use client" 가 달린 얇은 래퍼 안에서 dynamic import 를 수행한다.
 * app/page.tsx (서버 컴포넌트) 에서는 이 래퍼를 일반 import 로 가져다 쓰면 된다.
 */
const Experiment = dynamic(() => import('./Experiment'), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 flex items-center justify-center text-lab-sub text-sm">
      씬을 로딩하는 중…
    </div>
  ),
});

export default Experiment;
