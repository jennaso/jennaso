import { useEffect } from 'react'
import { folder, useControls } from 'leva'
import { MATERIAL_TYPES, useMaterialStore } from '../store/materialStore'

export function useMaterialControls() {
  const setStore = useMaterialStore((s) => s.set)

  const values = useControls(
    'Material',
    {
      type: {
        label: 'Type',
        value: 'Standard',
        options: MATERIAL_TYPES,
      },
      color: {
        label: 'Color',
        value: '#88c0ff',
      },
      absorption: {
        label: 'Absorption',
        value: 0.4,
        min: 0,
        max: 1,
        step: 0.01,
        hint: '값이 커질수록 빛을 더 많이 흡수합니다 (불투명, 짙은 색).',
      },
      Metal: folder(
        {
          roughness: {
            label: 'Roughness',
            value: 0.2,
            min: 0,
            max: 1,
            step: 0.01,
          },
        },
        {
          render: (get) => get('Material.type') === 'Metal',
        },
      ),
      Glass: folder(
        {
          ior: {
            label: 'IOR',
            value: 1.5,
            min: 1.0,
            max: 2.5,
            step: 0.01,
          },
        },
        {
          render: (get) => get('Material.type') === 'Glass',
        },
      ),
    },
    { collapsed: false },
  )

  useEffect(() => {
    setStore(values)
  }, [values, setStore])

  return values
}
