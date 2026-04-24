/**
 * Hybrid Mode — Solid + Volumetric 공존 상태.
 *
 * Scene.tsx 의 라우팅 규칙에 따라 hybrid 가 선택되면 <SolidMode /> 와
 * <VolumetricMode /> 가 이미 동시에 마운트된다. 이 컴포넌트는 두 모드가
 * 함께 켜졌을 때 "추가로 필요한" 연결 연출(예: 입자가 유리 구체 주변에
 * 밀집되도록 하는 장식 요소, 또는 유리 배경 헤일로) 만을 담당한다.
 *
 * ▶ 현재는 플레이스홀더. 향후 확장 지점은 아래와 같다:
 *   - 구체 주변에 파티클 수를 가중시키는 "밀집 영역" 효과
 *   - 구체 내부에서 굴절된 빛이 입자 구름을 타고 번지는 god-ray 시뮬레이션
 *   - 입자와 구체의 충돌/반사(간이 물리) 처리
 */
export default function HybridMode() {
  return null;
}
