import { Html } from '@react-three/drei';

/**
 * Volumetric Mode — "형태가 없는 입자(volumetric)" 의 빛 산란/밀도 실험.
 *
 * ▶ 현재는 플레이스홀더 상태입니다.
 *   다음 단계에서 아래 구조로 본 구현을 추가할 예정:
 *     • THREE.Points + ShaderMaterial 로 입자 구름 렌더
 *     • 프래그먼트 셰이더에서 밀도(density) · 산란(scattering) · 흡수(extinction)
 *       파라미터를 uniform 으로 받아 각 입자의 알파/색을 계산
 *     • 광원 위치(PointLight) 를 uniform 으로 전달해 Mie/Rayleigh 근사 산란 구현
 *
 *   Leva 제어 예정:
 *     - 입자 수 (particleCount)
 *     - 클라우드 반지름 (radius)
 *     - 밀도 (density)     : 전체 알파 스케일
 *     - 산란 계수 (g)       : Henyey–Greenstein phase function 의 비대칭 인자
 *     - 흡수 계수 (extinction): 빛이 매질에서 잃는 비율
 *     - 입자 크기 (pointSize)
 *
 * 이 플레이스홀더는 사용자가 Volumetric 모드를 선택했을 때 화면에서
 * 무엇을 볼 수 있는지 알 수 있도록 안내 라벨 하나만 표시한다.
 */
export default function VolumetricMode() {
  return (
    <group>
      {/* HTML 라벨을 3D 공간에 띄운다 — 향후 구현 시 제거. */}
      <Html
        center
        position={[0, 0.2, 0]}
        distanceFactor={8}
        style={{
          pointerEvents: 'none',
          whiteSpace: 'nowrap',
          fontSize: '11px',
          letterSpacing: '0.06em',
          color: '#8b90a3',
          textAlign: 'center',
        }}
      >
        VOLUMETRIC MODE
        <br />
        <span style={{ opacity: 0.6 }}>(다음 단계에서 구현)</span>
      </Html>
    </group>
  );
}
