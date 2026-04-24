/**
 * 색온도(Color Temperature, 단위: Kelvin)를 RGB(0~1) 로 변환한다.
 *
 * 구현은 Tanner Helland 의 블랙바디 근사식을 사용 (디자인 용도로 충분히 정확).
 * 참고: https://tannerhelland.com/2012/09/18/convert-temperature-rgb-algorithm-code.html
 *
 * 감각적으로 외우기 좋은 기준값:
 *   1500K  → 촛불 (매우 따뜻한 주황)
 *   2700K  → 백열전구
 *   4000K  → 형광등(중성 백색)
 *   5500K  → 정오의 태양광 (기본 "하얀색")
 *   6500K  → D65 / 디스플레이 표준 백색
 *   10000K → 푸른 하늘
 *
 * @param kelvin 1000 ~ 40000 범위 권장. 벗어나면 클램프됨.
 * @returns [r, g, b] 각 채널이 0~1 로 정규화된 값 (THREE.Color 와 호환).
 */
export function kelvinToRgb(kelvin: number): [number, number, number] {
  const t = Math.max(1000, Math.min(40000, kelvin)) / 100;

  let r: number;
  let g: number;
  let b: number;

  if (t <= 66) {
    r = 255;
  } else {
    r = 329.698727446 * Math.pow(t - 60, -0.1332047592);
  }

  if (t <= 66) {
    g = 99.4708025861 * Math.log(t) - 161.1195681661;
  } else {
    g = 288.1221695283 * Math.pow(t - 60, -0.0755148492);
  }

  if (t >= 66) {
    b = 255;
  } else if (t <= 19) {
    b = 0;
  } else {
    b = 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  }

  return [
    Math.max(0, Math.min(255, r)) / 255,
    Math.max(0, Math.min(255, g)) / 255,
    Math.max(0, Math.min(255, b)) / 255,
  ];
}
