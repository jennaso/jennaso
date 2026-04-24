/**
 * 좌상단에 고정되는 안내용 오버레이.
 *
 * - 3D 캔버스 위에 겹쳐 그려지며 마우스 이벤트는 통과시킨다 (pointer-events-none).
 * - 스타일은 Tailwind 유틸리티만으로 구성. Tailwind 에 익숙하지 않다면
 *   className 의 각 단어를 보면서 의미를 유추할 수 있다:
 *     • fixed top-4 left-4      → 화면 좌상단에서 16px 떨어진 고정 위치
 *     • z-10                    → 다른 요소 위에 겹쳐 보이게
 *     • max-w-sm                → 최대 너비 제한 (~24rem)
 *     • text-xs text-lab-sub    → 작은 글씨 + 흐릿한 텍스트 색상 (tailwind.config 참조)
 */
export default function HUD() {
  return (
    <div className="fixed top-4 left-4 z-10 pointer-events-none max-w-sm">
      <h1 className="m-0 mb-1 text-base font-medium tracking-wide text-lab-text">
        광학 실험실 · Light Lab
      </h1>
      <p className="m-0 text-xs leading-relaxed text-lab-sub">
        우상단 패널에서 <b>모드</b>를 바꾸고, 각 파라미터를 슬라이더로 조절해 보세요.
        드래그로 카메라 회전, 휠로 줌.
      </p>
    </div>
  );
}
