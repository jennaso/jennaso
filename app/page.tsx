import HUD from '@/components/HUD';
import Experiment from '@/components/ClientExperiment';

/**
 * 홈 페이지 (Server Component).
 *
 * Server Component 로 두면 Tailwind + 정적 HUD 가 첫 페인트에 빠르게 그려지고,
 * WebGL 이 필요한 <Experiment> 만 클라이언트에서 동적 로드된다.
 */
export default function Home() {
  return (
    <main className="relative w-screen h-screen overflow-hidden">
      <HUD />
      <Experiment />
    </main>
  );
}
