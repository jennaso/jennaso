import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { useControls, folder } from 'leva';
import * as THREE from 'three';

/**
 * Solid Mode — "형태가 있는 오브젝트" 의 빛 반응을 실험한다.
 *
 * 사용 매터리얼: MeshPhysicalMaterial (Three.js 기본 PBR + 굴절 지원)
 *   굴절(Transmission):
 *     • transmission       : 0 불투명 ↔ 1 완전 투과. 물/유리의 "투명도" 와 가깝지만
 *                            opacity 와 달리 굴절/IBL 까지 고려되어 유리감이 자연스럽다.
 *     • ior                : 굴절률 (Index Of Refraction). 공기=1.0, 물=1.33,
 *                            유리=1.5, 다이아몬드=2.42. 높을수록 빛이 크게 휜다.
 *     • thickness          : 매질을 통과하는 유효 두께. 값이 클수록 왜곡/흡수 효과가 커진다.
 *   흡수(Attenuation, Beer–Lambert):
 *     • attenuationColor   : 매질 안에서 "통과하여 살아남는" 색. 예) 빨간 유리면 빨간색.
 *     • attenuationDistance: 빛이 해당 색의 1/e 로 줄어드는 거리. 작을수록 색이 짙게 깔린다.
 *   표면:
 *     • roughness          : 미세표면 거칠기. 0=거울, 1=매트. 유리에서는 0 근처 권장.
 *     • metalness          : 보통 유리는 0. 1 이면 "금속 유리" 같은 이질적 표현도 가능.
 *
 * 팁:
 *   • IOR 과 Thickness 를 조금 올리면 뒤쪽 체커 배경이 더 극적으로 휜다.
 *   • Attenuation Distance 를 줄이면(=흡수 강화) 스테인드 글라스 같은 느낌.
 *   • 금속성(metalness) 을 살짝 주면 유리+거울 반사가 섞인 재미있는 결과가 나온다.
 */
export default function SolidMode() {
  const {
    shape,
    color,
    ior,
    thickness,
    transmission,
    roughness,
    metalness,
    attenuationColor,
    attenuationDistance,
    clearcoat,
    clearcoatRoughness,
    autoRotate,
  } = useControls('Solid Mode (형태)', {
    shape: {
      value: 'sphere',
      options: {
        '구체 (Sphere)': 'sphere',
        '라운디드 패널 (Rounded Panel)': 'panel',
      },
      label: '형태',
    },
    color: { value: '#ffffff', label: '기본 색' },
    '굴절': folder(
      {
        ior: {
          value: 1.5,
          min: 1.0,
          max: 2.5,
          step: 0.01,
          label: '굴절률 (IOR)',
        },
        thickness: {
          value: 1.4,
          min: 0,
          max: 5,
          step: 0.01,
          label: '두께 (Thickness)',
        },
        transmission: {
          value: 1.0,
          min: 0,
          max: 1,
          step: 0.01,
          label: '투과율 (Transmission)',
        },
      },
      { collapsed: false },
    ),
    '흡수 (Beer–Lambert)': folder(
      {
        attenuationColor: {
          value: '#a8caff',
          label: '흡수 색',
        },
        attenuationDistance: {
          value: 1.8,
          min: 0.1,
          max: 10,
          step: 0.05,
          label: '흡수 거리',
        },
      },
      { collapsed: false },
    ),
    '표면': folder(
      {
        roughness: {
          value: 0.04,
          min: 0,
          max: 1,
          step: 0.01,
          label: '거칠기 (Roughness)',
        },
        metalness: {
          value: 0.0,
          min: 0,
          max: 1,
          step: 0.01,
          label: '금속성 (Metalness)',
        },
        clearcoat: {
          value: 0.6,
          min: 0,
          max: 1,
          step: 0.01,
          label: '클리어코트',
        },
        clearcoatRoughness: {
          value: 0.08,
          min: 0,
          max: 1,
          step: 0.01,
          label: '코트 거칠기',
        },
      },
      { collapsed: true },
    ),
    autoRotate: { value: true, label: '자동 회전' },
  });

  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((_, dt) => {
    if (autoRotate && meshRef.current) {
      meshRef.current.rotation.y += dt * 0.15;
    }
  });

  // 색상/흡수색을 THREE.Color 로 변환해 매터리얼에 전달.
  // Leva 의 color string 은 JSX 에서 그대로 넘겨도 되지만, 명시적으로
  // Color 객체를 만들어두면 이후 동적 색 조작(예: 애니메이션)에 재활용 가능.
  const baseColor = useMemo(() => new THREE.Color(color), [color]);
  const absColor = useMemo(
    () => new THREE.Color(attenuationColor),
    [attenuationColor],
  );

  // JSX 를 두 군데(구체/패널)에서 똑같이 쓰므로 공용 함수로 꺼낸다.
  // 여기선 ReactNode 대신 render prop 패턴을 피하고 단순히 변수에 담는다.
  const material = (
    <meshPhysicalMaterial
      color={baseColor}
      transmission={transmission}
      ior={ior}
      thickness={thickness}
      attenuationColor={absColor}
      attenuationDistance={attenuationDistance}
      roughness={roughness}
      metalness={metalness}
      clearcoat={clearcoat}
      clearcoatRoughness={clearcoatRoughness}
      transparent
      // 앞/뒤 모두 렌더해야 얇은 패널에서도 굴절이 자연스럽게 보인다.
      side={THREE.DoubleSide}
    />
  );

  return (
    <>
      {shape === 'sphere' && (
        <mesh
          ref={meshRef}
          position={[0, 0, 0]}
          castShadow
          receiveShadow
        >
          {/* 곡률이 매끈해야 굴절 법선이 깨끗 → segments 를 넉넉히. */}
          <sphereGeometry args={[1.15, 128, 128]} />
          {material}
        </mesh>
      )}

      {shape === 'panel' && (
        <RoundedBox
          ref={meshRef as React.Ref<THREE.Mesh>}
          args={[1.9, 2.4, 0.35]}
          radius={0.18}
          smoothness={6}
          position={[0, 0, 0]}
          castShadow
          receiveShadow
        >
          {material}
        </RoundedBox>
      )}

      {/* 굴절을 눈으로 확인할 수 있도록 뒤쪽에 체커보드 배경 평면을 둔다. */}
      <CheckerBackdrop />
    </>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  CheckerBackdrop — 굴절 효과를 눈으로 확인하기 위한 컬러 체커보드 배경        */
/* ─────────────────────────────────────────────────────────────────────────── */

/**
 * 런타임에 Canvas 2D 로 체커 + 컬러 스트라이프 텍스처를 한 번 그려
 * 평면 메쉬에 입힌다. 굴절되는 오브젝트 뒤에 두면 휘는 정도가 한눈에 보인다.
 */
function CheckerBackdrop() {
  const texture = useMemo(() => {
    // SSR 방지: 이 컴포넌트는 'use client' 상위 체인 안에서만 마운트되므로
    // document 접근이 안전하다.
    const size = 1024;
    const tiles = 10;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const cell = size / tiles;

    // 체커 패턴
    for (let y = 0; y < tiles; y++) {
      for (let x = 0; x < tiles; x++) {
        const even = (x + y) % 2 === 0;
        ctx.fillStyle = even ? '#0c1220' : '#f2f4ff';
        ctx.fillRect(x * cell, y * cell, cell, cell);
      }
    }

    // 가로 컬러 스트라이프 — 굴절에 의한 색 분리(dispersion 느낌) 확인용
    const stripes = ['#ff4d4d', '#ffd24d', '#5cff9a', '#4db8ff', '#c48cff'];
    const stripeH = size / (stripes.length * 2);
    stripes.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(0, i * stripeH * 2, size, stripeH);
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    // 색 공간 지정 — 최신 three.js 에선 SRGBColorSpace 가 기본이지만 명시해두면 안전.
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  return (
    <mesh position={[0, 0, -2.8]} receiveShadow>
      <planeGeometry args={[14, 9]} />
      <meshStandardMaterial
        map={texture}
        // 살짝 자체 발광시켜 Bloom 과 함께 은은한 잔광이 생기도록.
        emissive="#ffffff"
        emissiveMap={texture}
        emissiveIntensity={0.08}
        roughness={1}
        metalness={0}
      />
    </mesh>
  );
}
