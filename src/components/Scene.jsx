import { useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, OrbitControls, ContactShadows } from '@react-three/drei'
import { DynamicMaterial } from './DynamicMaterial'

function Showpiece() {
  const matRef = useRef()
  const meshRef = useRef()

  return (
    <group>
      <mesh ref={meshRef} castShadow receiveShadow position={[0, 0.6, 0]}>
        <torusKnotGeometry args={[0.7, 0.22, 220, 32]} />
        <DynamicMaterial materialRef={matRef} />
      </mesh>

      <mesh position={[-1.8, 0.4, -0.4]} castShadow receiveShadow>
        <icosahedronGeometry args={[0.45, 0]} />
        <meshStandardMaterial color="#ff6f61" roughness={0.4} />
      </mesh>
      <mesh position={[1.9, 0.35, -0.2]} castShadow receiveShadow>
        <boxGeometry args={[0.7, 0.7, 0.7]} />
        <meshStandardMaterial color="#ffd166" roughness={0.6} />
      </mesh>
    </group>
  )
}

export function Scene() {
  return (
    <Canvas shadows camera={{ position: [3, 2.2, 4.2], fov: 45 }}>
      <color attach="background" args={['#0b0d10']} />
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[4, 6, 3]}
        intensity={1.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <Showpiece />
      <ContactShadows
        position={[0, -0.001, 0]}
        opacity={0.5}
        scale={10}
        blur={2.4}
        far={4}
      />
      <Environment preset="studio" />
      <OrbitControls enableDamping makeDefault />
    </Canvas>
  )
}
