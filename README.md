# 빛의 굴절 (Light Refraction) 시각화

Three.js + [React Three Fiber](https://github.com/pmndrs/react-three-fiber) + [drei](https://github.com/pmndrs/drei) + [Leva](https://github.com/pmndrs/leva) 로 만든
인터랙티브 **빛의 굴절(Refraction)** 데모입니다.

화면 중앙의 투명한 유리 구체(`MeshTransmissionMaterial`) 뒤에 고대비 체커보드 평면을 배치해,
사용자가 굴절률(IOR)·두께·분산·거칠기 등을 조절하며 배경이 어떻게 휘어 보이는지 직접 관찰할 수 있습니다.

## 실행

```bash
npm install
npm run dev
```

브라우저에서 `http://localhost:8080` 을 열면 됩니다.

## 조작

- 마우스 드래그: 카메라 회전
- 마우스 휠: 줌
- 우상단 Leva 패널:
  - **매터리얼** — 유리(Glass) / 금속(Metal) / 일반(Standard) 중 선택.
    선택에 따라 관련 슬라이더만 조건부로 노출된다.
  - **색상 / 흡수 (Absorption)** — 흡수 슬라이더 하나로 매터리얼 전반의
    "빛이 흡수되는 정도" 를 조절:
    - Glass → Beer–Lambert `attenuationDistance` 감소 (짙은 색으로 변함)
    - Metal → 반사색이 어두워짐
    - Standard → `opacity` 감소 (더 투명해짐)
  - **굴절 / 유리 속성** — IOR, 두께, 분산, 색수차, 투과율 (Glass 전용)
  - **표면 속성** — 거칠기(Roughness) / 금속성(Metalness) (Metal·Standard 전용)
  - **씬 설정** — 구체 반지름, 배경 격자 수, 자동 회전

## 빌드

```bash
npm run build
npm run preview
```
