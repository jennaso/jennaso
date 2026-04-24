'use client';

import { Canvas } from '@react-three/fiber';
import { Leva } from 'leva';
import Scene from './Scene';

/**
 * 실험실 최상위 클라이언트 컴포넌트.
 *
 * 역할:
 *   • Leva 제어 패널(우상단)을 렌더링
 *   • R3F <Canvas> 를 띄워 내부에 <Scene> 을 마운트
 *
 * `Scene` 이 Canvas 내부에서 모드 분기와 조명/후처리를 모두 담당하므로,
 * 이 컴포넌트는 얇은 컨테이너 역할만 수행한다.
 *
 * Next.js 의 App Router 에서 R3F 는 브라우저 전용이라 app/page.tsx 에서
 * `dynamic(() => import('./Experiment'), { ssr: false })` 로 불러온다.
 */
export default function Experiment() {
  return (
    <>
      {/*
        Leva: 우상단 제어 패널.
        - collapsed=false  → 기본 열린 상태
        - oneLineLabels    → 라벨이 길 때 한 줄로 접기
        - titleBar         → 상단 타이틀 커스텀
      */}
      <Leva
        collapsed={false}
        oneLineLabels={false}
        titleBar={{ title: '실험 제어판' }}
      />

      <Canvas
        // DPR(Device Pixel Ratio) 1~2 로 제한해 고해상도 레티나에서도 성능 안정.
        dpr={[1, 2]}
        // 카메라: 눈 높이 약간 위에서 앞을 바라보게.
        camera={{ position: [0, 0.6, 5.5], fov: 45, near: 0.1, far: 100 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
        }}
        // 그림자 활성화(포인트 라이트가 그림자를 드리울 수 있도록).
        shadows
        className="absolute inset-0"
      >
        {/* 캔버스 배경색 — body 의 어두운 톤과 맞춘다. */}
        <color attach="background" args={['#07080c']} />
        <Scene />
      </Canvas>
    </>
  );
}
