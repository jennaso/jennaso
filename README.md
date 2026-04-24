# 광학 실험실 (Light Lab)

디자인 전공자가 **빛의 물성**을 실시간으로 테스트할 수 있는 인터랙티브 프로토타입 웹.
Solid(형태) · Volumetric(입자) · Hybrid(혼합) 세 가지 모드로 전환하며, 하나의 포인트 라이트가
씬을 비추는 방식(색온도/강도/위치)을 바꿔가며 실험할 수 있다.

## 기술 스택

- **Next.js 15** (App Router) + **TypeScript**
- **Three.js** + **@react-three/fiber** + **@react-three/drei**
- **@react-three/postprocessing** (Bloom)
- **Leva** (GUI 제어 패널)
- **Tailwind CSS** (HUD / 레이아웃 스타일링)

## 실행

```bash
npm install
npm run dev
```

브라우저에서 `http://localhost:8080` 을 연다.

## 폴더 구조

```
app/
  layout.tsx          루트 HTML 셸 (Tailwind 로딩)
  page.tsx            홈 페이지 — dynamic import 로 Experiment 를 ssr:false 로 마운트
  globals.css         Tailwind base + 전역 리셋

components/
  Experiment.tsx      <Leva> + <Canvas> 를 묶는 최상위 클라이언트 컴포넌트
  Scene.tsx           Canvas 내부의 모드 라우터 + 공용 조명 + Bloom + OrbitControls
  MouseLight.tsx      마우스 추적 PointLight (색온도 Kelvin · 강도 · 감쇠)
  HUD.tsx             좌상단 안내 오버레이 (Tailwind)
  modes/
    SolidMode.tsx     유리 구체 / 라운디드 패널 (MeshPhysicalMaterial)
    VolumetricMode.tsx  입자 구름 (플레이스홀더 — 다음 단계 구현 예정)
    HybridMode.tsx    Solid + Volumetric 조합 (플레이스홀더)

lib/
  kelvinToRgb.ts      색온도 Kelvin → RGB 변환 (Tanner Helland 근사)
```

## 모드 개요

| 모드 | 대상 | 주요 파라미터 | 상태 |
|---|---|---|---|
| **Solid** | MeshPhysicalMaterial 기반 오브젝트 (구체/패널) | IOR, Thickness, Transmission, Attenuation, Roughness, Metalness, Clearcoat | ✅ 구현됨 |
| **Volumetric** | Points + ShaderMaterial 입자 구름 | Density, Scattering, Extinction, Particle Count | 🟡 플레이스홀더 |
| **Hybrid** | Solid + Volumetric 동시 마운트 | 두 모드의 모든 파라미터 | 🟡 플레이스홀더 |

## 포인트 라이트 제어

- **마우스 추적** ON → 커서를 따라 라이트가 부드럽게 따라옴
- **마우스 추적** OFF → x / y / z 슬라이더로 수동 배치
- **색온도(K)**: 1000(촛불) ~ 12000(푸른 하늘). 5500K 가 중성 백색
- **강도 / 감쇠**: 세기와 거리에 따른 감쇠 지수
- **광원 위치 표시**: 헬퍼 점(작은 흰 공) 토글

## Bloom (글로우)

- 고휘도 영역이 뽀얗게 번지는 블룸 효과
- `임계 밝기` 이상의 픽셀만 번지게 하여 밝은 부분만 자연스럽게 halo 형성
- 끄고 싶다면 `사용` 체크박스 해제
