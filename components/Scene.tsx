import { OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { KernelSize } from 'postprocessing';
import { useControls, folder } from 'leva';
import MouseLight from './MouseLight';
import SolidMode from './modes/SolidMode';
import VolumetricMode from './modes/VolumetricMode';
import HybridMode from './modes/HybridMode';

/**
 * Mode 타입 — Leva 드롭다운에서 선택 가능한 3가지 상태.
 *
 *   solid       : 형태가 있는 오브젝트. MeshPhysicalMaterial 기반 굴절/흡수 테스트.
 *   volumetric  : 형태 없는 입자. Points + ShaderMaterial 기반 산란/밀도 테스트.
 *   hybrid      : 위 둘이 공존하는 상태.
 *
 * solid 와 hybrid 는 Solid Mode 컴포넌트를 함께 마운트하므로, 동일한
 * 제어 파라미터(IOR 등) 가 Leva 패널에 그대로 노출된다.
 */
type Mode = 'solid' | 'volumetric' | 'hybrid';

export default function Scene() {
  // ──────────────────────────────────────────────────────────────
  // [1] 전역 모드 스위치 — Leva 의 최상단 드롭다운.
  // ──────────────────────────────────────────────────────────────
  const { mode } = useControls({
    mode: {
      value: 'solid' as Mode,
      options: {
        'Solid (형태)': 'solid',
        'Volumetric (입자)': 'volumetric',
        'Hybrid (혼합)': 'hybrid',
      },
      label: '모드',
    },
  });

  // ──────────────────────────────────────────────────────────────
  // [2] 포인트 라이트 제어.
  //
  //   follow         : 마우스 추적 ON/OFF. OFF 시 수동 (x,y,z) 슬라이더가 나타난다.
  //   temperatureK   : 색온도(Kelvin). 1500=촛불, 5500=정오 햇빛, 10000=푸른 하늘.
  //   intensity      : 광원 밝기. PointLight 의 경우 물리 단위로 쓸 수도 있지만
  //                    여기서는 디자이너의 직관에 맞춘 0~20 범위.
  //   distance/decay : 빛이 감쇠되는 방식.
  //                      distance=0 이면 무한대로 뻗는다.
  //                      decay 는 거리에 대한 감쇠 지수 (기본 2 = 물리적 정확).
  //   showHelper     : 광원 위치를 작은 점으로 표시 (디버그용).
  // ──────────────────────────────────────────────────────────────
  const light = useControls('포인트 라이트', {
    follow: { value: true, label: '마우스 추적' },
    temperatureK: {
      value: 5500,
      min: 1000,
      max: 12000,
      step: 50,
      label: '색온도 (K)',
    },
    intensity: {
      value: 8,
      min: 0,
      max: 30,
      step: 0.1,
      label: '강도',
    },
    '수동 위치': folder(
      {
        px: {
          value: 1.5,
          min: -6,
          max: 6,
          step: 0.01,
          label: 'x',
          render: (get) => !get('포인트 라이트.follow'),
        },
        py: {
          value: 1.5,
          min: -4,
          max: 4,
          step: 0.01,
          label: 'y',
          render: (get) => !get('포인트 라이트.follow'),
        },
        pz: {
          value: 2.5,
          min: -6,
          max: 6,
          step: 0.01,
          label: 'z',
          render: (get) => !get('포인트 라이트.follow'),
        },
      },
      { collapsed: false },
    ),
    '감쇠': folder(
      {
        distance: {
          value: 0,
          min: 0,
          max: 30,
          step: 0.1,
          label: 'distance (0=무한)',
        },
        decay: { value: 2, min: 0, max: 4, step: 0.1, label: 'decay' },
      },
      { collapsed: true },
    ),
    showHelper: { value: true, label: '광원 위치 표시' },
  });

  // ──────────────────────────────────────────────────────────────
  // [3] Bloom (빛이 뽀얗게 번지는 Glow 효과) 제어.
  //
  //   intensity           : 번짐의 세기. 0 이면 사실상 꺼짐.
  //   luminanceThreshold  : 이 밝기 이상만 블룸을 적용 (0 이면 전체가 번진다).
  //   luminanceSmoothing  : threshold 경계를 얼마나 부드럽게 섞을지.
  //   mipmapBlur          : 다단계 블러로 자연스러운 halo 생성. true 권장.
  // ──────────────────────────────────────────────────────────────
  const bloom = useControls('Bloom (글로우)', {
    enabled: { value: true, label: '사용' },
    intensity: { value: 0.9, min: 0, max: 4, step: 0.01, label: '강도' },
    luminanceThreshold: {
      value: 0.6,
      min: 0,
      max: 1,
      step: 0.01,
      label: '임계 밝기',
    },
    luminanceSmoothing: {
      value: 0.25,
      min: 0,
      max: 1,
      step: 0.01,
      label: '경계 부드럽게',
    },
  });

  return (
    <>
      {/* ───── 기저 조명 ─────
          AmbientLight: 전역 기저광. 그림자 영역도 완전히 까맣지 않도록 소량만.
          HemisphereLight: 위(하늘)/아래(땅) 방향에서 오는 부드러운 색 그라디언트광. */}
      <ambientLight intensity={0.08} />
      <hemisphereLight args={['#6b7cff', '#1a1a22', 0.25]} />

      {/* ───── 메인 포인트 라이트 (마우스 추적 가능) ───── */}
      <MouseLight
        follow={light.follow}
        temperatureK={light.temperatureK}
        intensity={light.intensity}
        manualPosition={[light.px, light.py, light.pz]}
        distance={light.distance}
        decay={light.decay}
        showHelper={light.showHelper}
      />

      {/* ───── 모드별 씬 콘텐츠 ─────
          solid / hybrid → SolidMode 마운트
          volumetric / hybrid → VolumetricMode 마운트
          즉 hybrid 는 두 가지가 동시에 마운트된다. */}
      {(mode === 'solid' || mode === 'hybrid') && <SolidMode />}
      {(mode === 'volumetric' || mode === 'hybrid') && <VolumetricMode />}
      {mode === 'hybrid' && <HybridMode />}

      {/* ───── 카메라 컨트롤 ───── */}
      <OrbitControls
        enableDamping
        dampingFactor={0.08}
        minDistance={2.2}
        maxDistance={14}
        target={[0, 0, 0]}
      />

      {/* ───── 포스트 프로세싱 (Bloom) ─────
          EffectComposer 는 렌더된 프레임에 추가 패스를 씌우는 "필터 체인".
          disableNormalPass 로 불필요한 노멀 버퍼 계산을 생략해 성능 최적화. */}
      {bloom.enabled && (
        <EffectComposer>
          <Bloom
            intensity={bloom.intensity}
            luminanceThreshold={bloom.luminanceThreshold}
            luminanceSmoothing={bloom.luminanceSmoothing}
            mipmapBlur
            kernelSize={KernelSize.LARGE}
          />
        </EffectComposer>
      )}
    </>
  );
}
