import { Canvas } from '@react-three/fiber';
import { Leva } from 'leva';
import Scene from './Scene';

/**
 * 앱 최상위 컴포넌트.
 *
 * - <Canvas>  : React Three Fiber 가 WebGL 렌더러(THREE.WebGLRenderer)를 생성하고
 *               RAF(requestAnimationFrame) 기반 렌더 루프를 관리해 준다.
 * - <Leva>    : 우상단에 표시되는 GUI 컨트롤 패널. 요구사항에 맞춰
 *               collapsed=false, oneLineLabels=false, 기본 우상단 위치 유지.
 * - <Scene>   : 3D 씬 본문. 유리 구체, 굴절될 배경, 카메라/조명 포함.
 */
export default function App() {
  return (
    <>
      {/* 화면 좌상단 안내용 HUD (캔버스 바깥의 일반 DOM) */}
      <div className="hud">
        <h1>빛의 굴절 (Light Refraction)</h1>
        <p>
          우상단 패널에서 굴절률(IOR)을 조절해 보세요. 값이 커질수록 유리 구체
          뒤의 격자가 더 강하게 휘어 보입니다. 드래그로 카메라 회전,
          휠로 줌.
        </p>
      </div>

      {/* Leva 컨트롤 패널: 기본 위치가 우상단이므로 별도 좌표 지정이 필요 없다. */}
      <Leva collapsed={false} oneLineLabels={false} titleBar={{ title: '굴절 제어판' }} />

      <Canvas
        // DPR(Device Pixel Ratio)을 1~2 로 제한하여 고해상도에서도 성능 유지.
        dpr={[1, 2]}
        // 카메라의 초기 위치/시야각. fov 가 작을수록 원근감이 약해진다.
        camera={{ position: [0, 0, 6], fov: 45, near: 0.1, far: 100 }}
        // 물리 기반 렌더링(PBR) 환경에서 빛의 총량을 실측 단위로 다루게 함.
        // MeshPhysicalMaterial 의 transmission(투과) 효과가 보다 자연스럽게 표현된다.
        gl={{
          antialias: true,
          // alpha=false 로 두면 배경이 완전히 렌더러의 clearColor 로 칠해져
          // 굴절 샘플링이 깔끔하게 이루어진다.
          alpha: false,
          powerPreference: 'high-performance',
        }}
      >
        <Scene />
      </Canvas>
    </>
  );
}
