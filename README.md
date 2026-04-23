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

브라우저에서 `http://localhost:5173` 을 열면 됩니다.

## 조작

- 마우스 드래그: 카메라 회전
- 마우스 휠: 줌
- 우상단 Leva 패널:
  - **굴절률 (IOR)** — 공기 1.00 / 물 1.33 / 유리 1.50 / 다이아몬드 2.42
  - **유효 두께 (thickness)** — 클수록 굴절 왜곡 강도 증가
  - **분산 / 색수차** — 파장별 굴절률 차이로 생기는 무지갯빛 프린징
  - **투과율 / 거칠기 / 감쇠** — 유리 자체의 재질감
  - **구체 반지름 / 배경 타일 수 / 자동 회전** — 씬 세팅

## 빌드

```bash
npm run build
npm run preview
```
