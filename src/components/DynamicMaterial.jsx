import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useMaterialStore } from '../store/materialStore'

const tmpColor = new THREE.Color()

function computeAbsorbedColor(hex, absorption) {
  tmpColor.set(hex)
  const factor = 1 - absorption * 0.65
  tmpColor.multiplyScalar(factor)
  return tmpColor.clone()
}

export function DynamicMaterial({ materialRef }) {
  const type = useMaterialStore((s) => s.type)
  const color = useMaterialStore((s) => s.color)
  const absorption = useMaterialStore((s) => s.absorption)
  const roughness = useMaterialStore((s) => s.roughness)
  const ior = useMaterialStore((s) => s.ior)

  const targets = useRef({
    color: new THREE.Color('#ffffff'),
    roughness: 0.5,
    metalness: 0,
    transmission: 0,
    ior: 1.5,
    opacity: 1,
    transparent: false,
  })

  const target = useMemo(() => {
    const absorbedColor = computeAbsorbedColor(color, absorption)

    switch (type) {
      case 'Glass': {
        return {
          color: absorbedColor,
          roughness: 0.05,
          metalness: 0,
          transmission: Math.max(0, 1 - absorption),
          ior,
          thickness: 0.8,
          opacity: THREE.MathUtils.clamp(0.35 + absorption * 0.65, 0, 1),
          transparent: true,
        }
      }
      case 'Metal': {
        return {
          color: absorbedColor,
          roughness,
          metalness: 1,
          transmission: 0,
          ior: 1.5,
          thickness: 0,
          opacity: THREE.MathUtils.clamp(0.5 + absorption * 0.5, 0, 1),
          transparent: absorption < 1,
        }
      }
      case 'Standard':
      default: {
        return {
          color: absorbedColor,
          roughness: 0.5,
          metalness: 0.1,
          transmission: 0,
          ior: 1.5,
          thickness: 0,
          opacity: THREE.MathUtils.clamp(0.4 + absorption * 0.6, 0, 1),
          transparent: absorption < 1,
        }
      }
    }
  }, [type, color, absorption, roughness, ior])

  targets.current.target = target

  useFrame((_, delta) => {
    const mat = materialRef.current
    if (!mat) return
    const t = targets.current.target
    const lambda = 8

    mat.color.lerp(t.color, 1 - Math.exp(-lambda * delta))
    mat.roughness = THREE.MathUtils.damp(mat.roughness, t.roughness, lambda, delta)
    mat.metalness = THREE.MathUtils.damp(mat.metalness, t.metalness, lambda, delta)
    mat.transmission = THREE.MathUtils.damp(
      mat.transmission ?? 0,
      t.transmission,
      lambda,
      delta,
    )
    mat.ior = THREE.MathUtils.damp(mat.ior ?? 1.5, t.ior, lambda, delta)
    mat.thickness = THREE.MathUtils.damp(mat.thickness ?? 0, t.thickness, lambda, delta)
    mat.opacity = THREE.MathUtils.damp(mat.opacity, t.opacity, lambda, delta)
    mat.transparent = t.transparent
    mat.needsUpdate = true
  })

  return (
    <meshPhysicalMaterial
      ref={materialRef}
      color={target.color}
      roughness={target.roughness}
      metalness={target.metalness}
      transmission={target.transmission}
      ior={target.ior}
      thickness={target.thickness ?? 0}
      opacity={target.opacity}
      transparent={target.transparent}
      attenuationColor={target.color}
      attenuationDistance={THREE.MathUtils.lerp(5, 0.2, absorption)}
    />
  )
}
