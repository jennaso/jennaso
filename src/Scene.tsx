import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { OrbitControls, MeshTransmissionMaterial } from '@react-three/drei';
import { useControls, folder } from 'leva';
import * as THREE from 'three';

/**
 * 3D 씬 본문.
 *
 * 구성 요소:
 *   1) 배경 격자 평면(CheckerPlane) — 굴절 효과를 눈으로 확인하기 위한 레퍼런스
 *   2) 중앙 구체(CenterSphere)      — 선택된 매터리얼(유리/금속/일반)에 따라
 *                                     MeshTransmissionMaterial · MeshStandardMaterial
 *                                     중 하나로 렌더링된다.
 *   3) 조명(AmbientLight + DirectionalLight)
 *   4) OrbitControls
 *
 * 상태 관리 전략:
 *   - Leva 의 useControls 가 돌려주는 값이 곧 "목표(target) 상태" 역할을 한다.
 *   - 목표 값이 바뀌면 useFrame 안에서 THREE.MathUtils.damp 를 사용해 현재 값을
 *     프레임 단위로 보간하므로, 슬라이더를 조작하거나 매터리얼을 바꿀 때
 *     파라미터가 튀지 않고 부드럽게 업데이트된다.
 */

type MaterialType = 'Glass' | 'Metal' | 'Standard';

export default function Scene() {
  // ──────────────────────────────────────────────────────────────
  // Leva 컨트롤
  //
  // `render: (get) => boolean` 을 사용해, 선택된 매터리얼에 따라
  // 관련 있는 파라미터만 UI 에 노출한다.
  //   - Glass   → 굴절률(IOR), 두께, 분산(Dispersion)
  //   - Metal   → 거칠기(Roughness), 금속성(Metalness)
  //   - Standard → 거칠기(Roughness)  (투명도는 absorption 과 연동되어 자동)
  //
  // "흡수(Absorption)" 한 개의 슬라이더가 매터리얼 색상과 다음과 같이
  // 묶여 있다:
  //   - Glass    : 흡수량 ↑ ⇒ attenuationDistance ↓ (Beer–Lambert 에 따라
  //                  매질 안에서 빠르게 빛이 흡수되어 색이 짙어 보임).
  //   - Metal    : 흡수량 ↑ ⇒ 기본 색을 어둡게 스케일 (금속의 흡수는 곧 반사 스펙트럼의
  //                  에너지 손실).
  //   - Standard : 흡수량 ↑ ⇒ opacity ↓ (빛이 더 많이 흡수되어 통과하는 양이 줄어 감 ➜
  //                  여기서는 시각적으로 더 투명하게 보이도록 매핑).
  // ──────────────────────────────────────────────────────────────
  const {
    materialType,
    color,
    absorption,
    ior,
    thickness,
    dispersion,
    chromaticAberration,
    transmission,
    roughness,
    metalness,
    sphereRadius,
    backgroundTiles,
    spin,
  } = useControls({
    // 매터리얼 타입은 최상위에 두어 render() 조건식의 경로를 단순하게 유지한다.
    materialType: {
      value: 'Glass' as MaterialType,
      options: {
        '유리 (Glass)': 'Glass',
        '금속 (Metal)': 'Metal',
        '일반 (Standard)': 'Standard',
      },
      label: '매터리얼',
    },
    color: {
      value: '#9fd7ff',
      label: '색상',
    },
    absorption: {
      value: 0.35,
      min: 0,
      max: 1,
      step: 0.01,
      label: '흡수 (Absorption)',
    },
    '굴절 / 유리 속성': folder(
      {
        ior: {
          value: 1.5,
          min: 1.0,
          max: 2.5,
          step: 0.01,
          label: '굴절률 (IOR)',
          render: (get) => get('materialType') === 'Glass',
        },
        thickness: {
          value: 1.2,
          min: 0,
          max: 5,
          step: 0.01,
          label: '유효 두께',
          render: (get) => get('materialType') === 'Glass',
        },
        dispersion: {
          value: 0.2,
          min: 0,
          max: 2,
          step: 0.01,
          label: '분산 (Dispersion)',
          render: (get) => get('materialType') === 'Glass',
        },
        chromaticAberration: {
          value: 0.05,
          min: 0,
          max: 1,
          step: 0.01,
          label: '색수차',
          render: (get) => get('materialType') === 'Glass',
        },
        transmission: {
          value: 1.0,
          min: 0,
          max: 1,
          step: 0.01,
          label: '투과율',
          render: (get) => get('materialType') === 'Glass',
        },
      },
      { collapsed: false },
    ),
    '표면 속성': folder(
      {
        roughness: {
          value: 0.25,
          min: 0,
          max: 1,
          step: 0.01,
          label: '거칠기 (Roughness)',
          // Roughness 는 금속/일반에서만 노출 (유리는 투과 샘플링이 다르게 처리).
          render: (get) => get('materialType') !== 'Glass',
        },
        metalness: {
          value: 1.0,
          min: 0,
          max: 1,
          step: 0.01,
          label: '금속성 (Metalness)',
          render: (get) => get('materialType') === 'Metal',
        },
      },
      { collapsed: false },
    ),
    '씬 설정': folder(
      {
        sphereRadius: {
          value: 1.2,
          min: 0.3,
          max: 2.5,
          step: 0.01,
          label: '구체 반지름',
        },
        backgroundTiles: {
          value: 10,
          min: 2,
          max: 40,
          step: 1,
          label: '배경 격자 수',
        },
        spin: {
          value: true,
          label: '구체 자동 회전',
        },
      },
      { collapsed: true },
    ),
  });

  return (
    <>
      {/* ───── 조명 ─────
          AmbientLight    : 방향성이 없는 전역 기저광. 명암 대비를 완화.
          DirectionalLight: 태양광처럼 평행 광선. 유리·금속의 스페큘러 하이라이트 생성. */}
      <ambientLight intensity={0.45} />
      <directionalLight position={[5, 6, 4]} intensity={1.6} color="#ffffff" />
      <directionalLight position={[-4, -2, -3]} intensity={0.4} color="#88aaff" />

      {/* 배경 격자 평면 */}
      <CheckerPlane tiles={backgroundTiles} />

      {/* 중앙 구체 — 선택된 매터리얼에 따라 내부에서 분기 */}
      <CenterSphere
        materialType={materialType as MaterialType}
        radius={sphereRadius}
        spin={spin}
        color={color}
        absorption={absorption}
        ior={ior}
        thickness={thickness}
        dispersion={dispersion}
        chromaticAberration={chromaticAberration}
        transmission={transmission}
        roughness={roughness}
        metalness={metalness}
      />

      {/* 카메라 컨트롤 */}
      <OrbitControls
        enableDamping
        dampingFactor={0.08}
        minDistance={3}
        maxDistance={15}
      />
    </>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  배경 체커보드 평면                                                          */
/* ─────────────────────────────────────────────────────────────────────────── */

/**
 * CanvasTexture 로 런타임에 체커 + 컬러 스트라이프 패턴을 그려
 * 굴절/왜곡 효과를 시각적으로 확인하기 좋은 배경을 만든다.
 */
function CheckerPlane({ tiles }: { tiles: number }) {
  const texture = useMemo(() => {
    const size = 1024;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const cell = size / tiles;

    for (let y = 0; y < tiles; y++) {
      for (let x = 0; x < tiles; x++) {
        const odd = (x + y) % 2 === 0;
        ctx.fillStyle = odd ? '#101826' : '#f5f5ff';
        ctx.fillRect(x * cell, y * cell, cell, cell);
      }
    }

    const stripes = ['#ff3b3b', '#ffd93b', '#3bff88', '#3ba9ff', '#c03bff'];
    const stripeH = size / (stripes.length * 2);
    stripes.forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.fillRect(0, i * stripeH * 2, size, stripeH);
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  }, [tiles]);

  return (
    <mesh position={[0, 0, -3]}>
      <planeGeometry args={[14, 9]} />
      <meshStandardMaterial
        map={texture}
        emissive="#ffffff"
        emissiveMap={texture}
        emissiveIntensity={0.15}
        roughness={1}
        metalness={0}
      />
    </mesh>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  중앙 구체 (매터리얼 스위처)                                                  */
/* ─────────────────────────────────────────────────────────────────────────── */

interface CenterSphereProps {
  materialType: MaterialType;
  radius: number;
  spin: boolean;
  color: string;
  absorption: number;
  ior: number;
  thickness: number;
  dispersion: number;
  chromaticAberration: number;
  transmission: number;
  roughness: number;
  metalness: number;
}

function CenterSphere(props: CenterSphereProps) {
  const { materialType, radius, spin, color, absorption } = props;

  const meshRef = useRef<THREE.Mesh>(null);

  // 매터리얼 타입이 바뀔 때 "팝" 애니메이션용 현재 스케일을 ref 로 들고 있다가
  // 프레임마다 1 로 감쇠(damp) 보간한다. 덕분에 매터리얼 스위치가 부드럽게 보인다.
  const scaleRef = useRef(1);
  const prevTypeRef = useRef<MaterialType>(materialType);

  useEffect(() => {
    if (prevTypeRef.current !== materialType) {
      prevTypeRef.current = materialType;
      // 0.82 로 줄였다가 다시 1 로 복귀 — 시각적으로 매터리얼 교체 순간을 인지시킨다.
      scaleRef.current = 0.82;
    }
  }, [materialType]);

  useFrame((_, dt) => {
    if (!meshRef.current) return;

    // 스케일 감쇠 — damp(현재, 목표, 람다, dt) 는 프레임 레이트 비의존형 lerp.
    scaleRef.current = THREE.MathUtils.damp(scaleRef.current, 1, 8, dt);
    meshRef.current.scale.setScalar(scaleRef.current);

    if (spin) meshRef.current.rotation.y += dt * 0.15;
  });

  // ────────────────────────────────────────────────────────────────
  // 흡수(Absorption) ↔ 색상/투명도 커플링.
  //
  // useMemo 덕분에 동일 입력일 때 객체를 재생성하지 않아
  // three.js 유니폼 업데이트를 최소화한다.
  // ────────────────────────────────────────────────────────────────
  const derived = useMemo(() => {
    const base = new THREE.Color(color);

    // Beer–Lambert: 흡수량이 클수록 매질 안에서 빛이 더 빨리 흡수되어야 한다.
    // attenuationDistance 를 작게 만들면 구체를 통과하는 빛이 짧은 거리에서
    // 흡수되어 색이 짙어 보인다.
    const attenuationDistance = THREE.MathUtils.lerp(8.0, 0.25, absorption);

    // Metal: 금속은 빛을 투과하지 않고 반사 스펙트럼이 곧 "흡수되지 않고 남은" 색.
    // 흡수량이 커질수록 반사광의 에너지가 줄어들므로 색을 어둡게 스케일한다.
    const metalColor = base.clone().multiplyScalar(1 - absorption * 0.55);

    // Standard: 일반 재질에서는 "흡수량 ↑ ⇒ 빛이 더 많이 흡수되어 통과량(opacity)
    // 이 줄어든다" 는 단순화된 교육적 매핑. 0.2 ~ 1.0 사이로 클램프.
    const standardOpacity = THREE.MathUtils.clamp(1 - absorption * 0.85, 0.15, 1);

    return { base, metalColor, attenuationDistance, standardOpacity };
  }, [color, absorption]);

  return (
    <mesh ref={meshRef} position={[0, 0, 0]}>
      {/* 곡률이 매끈해야 굴절/반사 법선이 깨끗하게 나오므로 세그먼트를 넉넉하게. */}
      <sphereGeometry args={[radius, 128, 128]} />

      {materialType === 'Glass' && <GlassMaterial {...props} attenuationDistance={derived.attenuationDistance} />}
      {materialType === 'Metal' && <MetalMaterial {...props} tintedColor={derived.metalColor} />}
      {materialType === 'Standard' && <StandardMaterial {...props} opacity={derived.standardOpacity} />}
    </mesh>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  각 매터리얼 프리셋                                                            */
/* ─────────────────────────────────────────────────────────────────────────── */

/**
 * Glass (유리):
 *  drei 의 <MeshTransmissionMaterial> 를 사용해 실시간 backside refraction 구현.
 *  - ior            : 스넬의 법칙을 지배하는 굴절률
 *  - thickness      : 빛이 매질을 지나는 유효 경로 길이 → 왜곡 크기
 *  - dispersion     : 파장별 굴절률 차이(three r163+)
 *  - chromatic...   : 컬러 프린징(샘플링 기반 보조 효과)
 *  - attenuation*   : Beer–Lambert 색 흡수 (absorption 슬라이더와 연동)
 */
function GlassMaterial({
  ior,
  thickness,
  dispersion,
  chromaticAberration,
  transmission,
  color,
  attenuationDistance,
}: CenterSphereProps & { attenuationDistance: number }) {
  return (
    <MeshTransmissionMaterial
      samples={10}
      resolution={512}
      ior={ior}
      thickness={thickness}
      dispersion={dispersion}
      chromaticAberration={chromaticAberration}
      transmission={transmission}
      roughness={0}
      anisotropicBlur={0.1}
      distortion={0}
      distortionScale={0.2}
      temporalDistortion={0}
      attenuationColor={color}
      attenuationDistance={attenuationDistance}
      background={new THREE.Color('#0a0a12')}
      transparent
    />
  );
}

/**
 * Metal (금속):
 *  meshStandardMaterial + metalness=1 로 기본 PBR 금속을 표현.
 *  - color    : "흡수되지 않고 반사되는" 스펙트럼 (absorption 에 따라 어두워짐)
 *  - roughness: 미세표면 거칠기. 0 = 거울, 1 = 브러시드 메탈
 *  - metalness: 1 이면 비유전체(금속), 0 이면 유전체. 보통 0 또는 1 만 의미 있음.
 */
function MetalMaterial({
  roughness,
  metalness,
  tintedColor,
}: CenterSphereProps & { tintedColor: THREE.Color }) {
  return (
    <meshStandardMaterial
      color={tintedColor}
      roughness={roughness}
      metalness={metalness}
      envMapIntensity={1}
    />
  );
}

/**
 * Standard (일반):
 *  금속/유리가 아닌 기본 디퓨즈 매터리얼. 흡수량을 "시각적 투명도" 로 매핑해
 *  사용자가 absorption 슬라이더의 물리적 의미를 체감할 수 있게 한다.
 *  - opacity   : 1 - absorption * 0.85 (흡수 ↑ ⇒ 투과 ↓, 시각적으로는 더 투명)
 *  - roughness : 미세표면 거칠기
 */
function StandardMaterial({
  color,
  roughness,
  opacity,
}: CenterSphereProps & { opacity: number }) {
  return (
    <meshStandardMaterial
      color={color}
      roughness={roughness}
      metalness={0}
      transparent
      opacity={opacity}
      depthWrite={opacity > 0.98}
    />
  );
}
