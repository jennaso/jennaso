import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { OrbitControls, MeshTransmissionMaterial } from '@react-three/drei';
import { useControls, folder } from 'leva';
import * as THREE from 'three';
import { useRef } from 'react';

/**
 * 3D 씬 본문.
 *
 * 구성 요소:
 *   1) 배경 격자 평면(CheckerPlane) — 굴절 효과를 눈으로 확인하기 위한 레퍼런스
 *   2) 유리 구체(GlassSphere)    — MeshTransmissionMaterial 을 사용한 투명 구체
 *   3) 조명(AmbientLight + DirectionalLight) — 표면 하이라이트/그림자를 만들기 위함
 *   4) OrbitControls             — 마우스 인터랙션(회전/줌/팬)
 */
export default function Scene() {
  // ──────────────────────────────────────────────────────────────
  // Leva 컨트롤 정의.
  // 물리적 의미:
  //   ior         : Index Of Refraction. 공기=1.0, 물≈1.33, 유리≈1.5, 다이아≈2.42
  //                 값이 커질수록 빛이 매질 경계에서 더 크게 꺾인다(스넬의 법칙).
  //   thickness   : 빛이 매질 내부를 통과하는 "유효 두께". 클수록 굴절/왜곡이 강해진다.
  //   roughness   : 미세표면 거칠기. 0 이면 완전 거울처럼 또렷하게 굴절, 1 이면 젖은 유리처럼 뿌예진다.
  //   chromaticAberration : 파장별 굴절률 차이로 인한 색분산(프리즘 효과)의 세기.
  //   transmission: 빛이 표면을 "투과"하는 비율. 1 이면 완전 투명 유리.
  //   attenuationColor / attenuationDistance : Beer–Lambert 감쇠 법칙.
  //                 빛이 매질을 지날수록 특정 색을 흡수해 틴트(tint)가 생긴다.
  //   backgroundScale : 굴절 대비를 보기 쉽도록 배경 격자의 타일 수를 조절.
  // ──────────────────────────────────────────────────────────────
  const {
    ior,
    thickness,
    roughness,
    chromaticAberration,
    transmission,
    attenuationColor,
    attenuationDistance,
    dispersion,
    spin,
    backgroundTiles,
    sphereRadius,
  } = useControls({
    '굴절 (Refraction)': folder(
      {
        ior: {
          value: 1.5,
          min: 1.0,
          max: 2.5,
          step: 0.01,
          label: '굴절률 (IOR)',
        },
        thickness: {
          value: 1.2,
          min: 0,
          max: 5,
          step: 0.01,
          label: '유효 두께',
        },
        dispersion: {
          value: 0.2,
          min: 0,
          max: 2,
          step: 0.01,
          label: '분산 (Dispersion)',
        },
        chromaticAberration: {
          value: 0.05,
          min: 0,
          max: 1,
          step: 0.01,
          label: '색수차',
        },
      },
      { collapsed: false },
    ),
    '표면 / 투과': folder(
      {
        transmission: {
          value: 1.0,
          min: 0,
          max: 1,
          step: 0.01,
          label: '투과율',
        },
        roughness: {
          value: 0.0,
          min: 0,
          max: 1,
          step: 0.01,
          label: '거칠기',
        },
        attenuationColor: {
          value: '#ffffff',
          label: '감쇠 색상',
        },
        attenuationDistance: {
          value: 3.0,
          min: 0.1,
          max: 10,
          step: 0.01,
          label: '감쇠 거리',
        },
      },
      { collapsed: true },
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
          AmbientLight : 방향성이 없는 전역 기저광. 명암 대비를 완화해 준다.
          DirectionalLight : 태양광처럼 평행 광선. 유리 표면에 스페큘러 하이라이트를 만든다. */}
      <ambientLight intensity={0.45} />
      <directionalLight
        position={[5, 6, 4]}
        intensity={1.6}
        color="#ffffff"
      />
      <directionalLight
        position={[-4, -2, -3]}
        intensity={0.4}
        color="#88aaff"
      />

      {/* ───── 배경 격자 평면 ───── */}
      <CheckerPlane tiles={backgroundTiles} />

      {/* ───── 유리 구체 ───── */}
      <GlassSphere
        radius={sphereRadius}
        spin={spin}
        ior={ior}
        thickness={thickness}
        roughness={roughness}
        chromaticAberration={chromaticAberration}
        transmission={transmission}
        attenuationColor={attenuationColor}
        attenuationDistance={attenuationDistance}
        dispersion={dispersion}
      />

      {/* ───── 카메라 컨트롤 ─────
          OrbitControls : 마우스 드래그/휠로 카메라 회전/줌/팬.
          enableDamping=true 로 관성 있는 부드러운 조작감을 준다. */}
      <OrbitControls
        enableDamping
        dampingFactor={0.08}
        minDistance={3}
        maxDistance={15}
      />
    </>
  );
}

/**
 * 배경용 체커보드 평면.
 * - PlaneGeometry 는 XY 평면에 생성되므로 그대로 카메라 뒤쪽(z=-3) 에 배치한다.
 * - 체커 패턴은 CanvasTexture 로 런타임에 그리며, 타일 개수(tiles) 만 바뀌면
 *   텍스처를 재생성한다. 색 대비가 큰 흑/백 체커는 굴절 왜곡을 눈으로 확인하기에 가장 좋다.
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

    // 약간의 안내용 컬러 스트라이프를 추가 — 색분산(chromatic aberration)
    // 효과를 관찰하기 쉬워진다.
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
      {/* 충분히 넓은 평면: 12x8 유닛. 카메라 화각 안을 꽉 채운다. */}
      <planeGeometry args={[14, 9]} />
      <meshStandardMaterial
        map={texture}
        // 배경이 굴절 샘플링에서 정확한 색을 주도록 발광 성분을 약간 섞는다.
        emissive="#ffffff"
        emissiveMap={texture}
        emissiveIntensity={0.15}
        roughness={1}
        metalness={0}
      />
    </mesh>
  );
}

interface GlassSphereProps {
  radius: number;
  spin: boolean;
  ior: number;
  thickness: number;
  roughness: number;
  chromaticAberration: number;
  transmission: number;
  attenuationColor: string;
  attenuationDistance: number;
  dispersion: number;
}

/**
 * 화면 중앙의 투명 유리 구체.
 *
 * drei 가 제공하는 <MeshTransmissionMaterial> 는 three.js 기본
 * MeshPhysicalMaterial 의 transmission 기능을 확장해, 한 번의 추가
 * 프레임 버퍼 렌더로 "실시간 굴절(backside refraction)" 을 구현한다.
 * 주요 유니폼(uniform) 파라미터는 위 주석에서 설명한 물리 속성과 1:1 로 매핑된다.
 */
function GlassSphere({
  radius,
  spin,
  ior,
  thickness,
  roughness,
  chromaticAberration,
  transmission,
  attenuationColor,
  attenuationDistance,
  dispersion,
}: GlassSphereProps) {
  const ref = useRef<THREE.Mesh>(null);

  // 구체를 아주 느리게 자동 회전 — 굴절상이 움직이며 변하는 모습을 관찰 가능.
  useFrame((_, dt) => {
    if (spin && ref.current) {
      ref.current.rotation.y += dt * 0.15;
    }
  });

  return (
    <mesh ref={ref} position={[0, 0, 0]}>
      {/* SphereGeometry 의 세그먼트 수를 높여 매끈한 곡면을 확보한다.
          곡률이 거칠면 굴절면 법선(normal)이 계단형이 되어 굴절상이 튄다. */}
      <sphereGeometry args={[radius, 128, 128]} />
      <MeshTransmissionMaterial
        // 샘플 수가 많을수록 굴절 버퍼 해상도가 올라가 모아레가 줄지만 비용이 커진다.
        samples={10}
        resolution={512}
        // 스넬의 법칙을 지배하는 핵심 파라미터.
        ior={ior}
        // 빛이 매질을 지나가는 "경로 길이" 를 대변. 왜곡 크기에 직접 영향.
        thickness={thickness}
        // 파장별 굴절률 차이(분산) — 프리즘 같은 컬러 프린징을 만든다.
        chromaticAberration={chromaticAberration}
        // r3f-0.169 의 MeshPhysicalMaterial dispersion 플래그(three r163+)
        anisotropicBlur={0.1}
        distortion={0.0}
        distortionScale={0.2}
        temporalDistortion={0.0}
        // 미세표면 거칠기. 0 = 깨끗한 크리스탈, 1 = 서리유리.
        roughness={roughness}
        // 투과율. 1 이면 표면에서 확산 반사 대신 대부분 빛이 통과한다.
        transmission={transmission}
        // Beer–Lambert 감쇠: 매질 내부에서의 색 흡수.
        attenuationColor={attenuationColor}
        attenuationDistance={attenuationDistance}
        // three r163+ MeshPhysicalMaterial 가 지원하는 스펙트럴 분산.
        // MeshTransmissionMaterial 내부에서 동일 프로퍼티로 포워딩된다.
        dispersion={dispersion}
        // 배경색 — 굴절 버퍼 외부로 빠져나간 광선이 도달할 "기본 환경광" 색.
        background={new THREE.Color('#0a0a12')}
        // 투명 객체를 앞서 그릴지 여부. 여기서는 true 로 두어 체커와 블렌딩 안정화.
        transparent
      />
    </mesh>
  );
}
