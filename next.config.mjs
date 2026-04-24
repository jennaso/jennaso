/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  /**
   * Next.js 15 의 SWC 번들러가 Three.js / R3F 계열 패키지의 ESM 을 변환할 때
   * react-reconciler 내부 심볼 접근이 깨지는 이슈가 있어, 이 패키지들을
   * 명시적으로 transpile 대상에 포함시킨다.
   * (증상: "Cannot read properties of undefined (reading 'ReactCurrentOwner')")
   */
  transpilePackages: [
    'three',
    '@react-three/fiber',
    '@react-three/drei',
    '@react-three/postprocessing',
    'postprocessing',
  ],
};

export default nextConfig;
