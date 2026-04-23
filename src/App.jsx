import { Leva } from 'leva'
import { Scene } from './components/Scene'
import { useMaterialControls } from './hooks/useMaterialControls'
import { useMaterialStore } from './store/materialStore'

function ControlsBridge() {
  useMaterialControls()
  return null
}

function Hud() {
  const type = useMaterialStore((s) => s.type)
  const absorption = useMaterialStore((s) => s.absorption)
  return (
    <div className="hud">
      <div>
        Material: <strong>{type}</strong>
      </div>
      <div>Absorption: {absorption.toFixed(2)}</div>
    </div>
  )
}

export default function App() {
  return (
    <>
      <ControlsBridge />
      <Leva collapsed={false} oneLineLabels />
      <Hud />
      <Scene />
    </>
  )
}
