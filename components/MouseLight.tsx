import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { kelvinToRgb } from '@/lib/kelvinToRgb';

interface MouseLightProps {
  /** true 이면 마우스 커서를 따라간다. false 이면 manualPosition 사용. */
  follow: boolean;
  /** 색온도(Kelvin). 1500=촛불 ~ 10000=푸른하늘. */
  temperatureK: number;
  /** 광원 세기 (디자이너 직관값 0~30). */
  intensity: number;
  /** 마우스 추적이 꺼졌을 때의 수동 위치 [x, y, z]. */
  manualPosition: [number, number, number];
  /** 광원이 닿는 거리 (0 이면 무한대). */
  distance: number;
  /** 거리에 따른 감쇠 지수 (기본 2 = 물리 정확). */
  decay: number;
  /** 광원 위치를 작은 흰 점으로 시각화할지. */
  showHelper: boolean;
}

/**
 * 마우스 추적형 PointLight.
 *
 * 구현 메모:
 *   • useFrame 안에서 state.pointer (NDC 좌표, x/y ∈ [-1,1])를 읽어
 *     카메라 앞 가상 평면 위의 월드 좌표로 사상한다.
 *   • 곧바로 대입하지 않고 Vector3.lerp 로 부드럽게 보간 → 커서와 살짝 딜레이가
 *     생기며 "공기 같은" 추적 느낌을 준다.
 *   • 색온도는 매 프레임 Kelvin→RGB 변환 후 light.color 에 기록.
 *     (매우 가벼운 연산이라 성능 영향 없음)
 */
export default function MouseLight({
  follow,
  temperatureK,
  intensity,
  manualPosition,
  distance,
  decay,
  showHelper,
}: MouseLightProps) {
  const lightRef = useRef<THREE.PointLight>(null);
  const helperRef = useRef<THREE.Mesh>(null);

  // 매 프레임 재사용하는 임시 객체들 — GC 압박을 줄이기 위해 useMemo.
  const targetPos = useMemo(() => new THREE.Vector3(1.5, 1.5, 2.5), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);

  useFrame((state, dt) => {
    const light = lightRef.current;
    if (!light) return;

    if (follow) {
      // pointer.x / pointer.y 는 NDC (-1 ~ 1).
      // 실험실 스케일에 맞게 가로 ±4, 세로 ±2.2 범위로 펼친다.
      // z 는 구체 앞쪽(양수) 고정 — 빛이 앞에서 비추도록.
      targetPos.set(state.pointer.x * 4.0, state.pointer.y * 2.2 + 0.4, 2.8);
    } else {
      targetPos.set(manualPosition[0], manualPosition[1], manualPosition[2]);
    }

    // 프레임레이트 독립 보간. lambda 값이 클수록 반응이 빠름.
    const lambda = follow ? 12 : 18;
    const alpha = 1 - Math.exp(-lambda * dt);
    light.position.lerp(targetPos, alpha);

    // 색온도 → RGB → 광원 색 반영.
    const [r, g, b] = kelvinToRgb(temperatureK);
    tmpColor.setRGB(r, g, b);
    light.color.copy(tmpColor);
    light.intensity = intensity;
    light.distance = distance;
    light.decay = decay;

    // 디버그 헬퍼(작은 점)도 같은 위치/색으로.
    if (helperRef.current) {
      helperRef.current.position.copy(light.position);
      (helperRef.current.material as THREE.MeshBasicMaterial).color.copy(
        tmpColor,
      );
    }
  });

  return (
    <>
      <pointLight ref={lightRef} castShadow />
      {showHelper && (
        <mesh ref={helperRef} renderOrder={999}>
          {/* 광원 위치를 나타내는 작은 발광 점. 크기 0.06 구체. */}
          <sphereGeometry args={[0.06, 16, 16]} />
          <meshBasicMaterial toneMapped={false} />
        </mesh>
      )}
    </>
  );
}
