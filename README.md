# Material Playground

React Three Fiber + Leva UI 기반 매터리얼 실험 앱입니다.

## 기능

- **Material 드롭다운**: `Glass(유리)`, `Metal(금속)`, `Standard(일반)` 중 선택
- **조건부 속성 노출**:
  - `Metal` 선택 시 `Roughness` 슬라이더만 표시
  - `Glass` 선택 시 `IOR(굴절률)` 슬라이더만 표시
- **Absorption(흡수)**: 매터리얼 색상과 투명도/감쇠 거리를 연결한 간단한 로직
  - 흡수가 커질수록 색상은 어두워지고, 유리의 투과율은 줄어들며, 전반적인 불투명도는 증가합니다
- **부드러운 전환**: `zustand`로 상태 관리를 분리하고, `useFrame` 기반 `MathUtils.damp/lerp`로 매터리얼 속성을 프레임당 보간

## 실행

```bash
npm install
npm run dev
```

브라우저에서 `http://localhost:5173` 접속.

## 구조

- `src/store/materialStore.js` — Zustand 스토어 (매터리얼 타입/공통 속성 상태)
- `src/hooks/useMaterialControls.js` — Leva UI 훅, 조건부 폴더로 타입별 속성 노출
- `src/components/DynamicMaterial.jsx` — 선택된 타입에 따라 `meshPhysicalMaterial` 프로퍼티를 부드럽게 보간
- `src/components/Scene.jsx` — Canvas, 라이트, 환경맵, 오비트 컨트롤 구성
- `src/App.jsx` — Leva 패널, HUD, Scene 마운트
