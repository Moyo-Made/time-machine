import { useEffect, useState } from 'react'
import { MeshBasicMaterial, PlaneGeometry, RingGeometry, SRGBColorSpace, TextureLoader, type Texture } from 'three'
import { pictureOf } from '../../content/pictures'

/** How large the plan is laid out, and where on it the name is, as shares of its width and height from the top left. */
const SPAN = 32
const NAME_AT = { across: 0.503, down: 0.466 }

const SHEET = new PlaneGeometry(1, 1)
const RING = new RingGeometry(2.1, 2.32, 64)
const lit = new MeshBasicMaterial({ color: '#c08a00', toneMapped: false })

/** The survey plan of 1913, laid flat on the table. */
export function Plan({ shown }: { shown: boolean }) {
  const [texture, setTexture] = useState<Texture | null>(null)
  const url = pictureOf('M-1913')?.url

  useEffect(() => {
    if (!url) return
    let current = true
    new TextureLoader()
      .loadAsync(url)
      .then((loaded) => {
        loaded.colorSpace = SRGBColorSpace
        loaded.anisotropy = 8
        if (current) setTexture(loaded)
        else loaded.dispose()
      })
      // The words beside it say what the plan shows, so the story carries on without it.
      .catch(() => {})
    return () => {
      current = false
    }
  }, [url])
  useEffect(() => () => texture?.dispose(), [texture])

  return (
    <group visible={shown}>
      {texture && (
        <mesh geometry={SHEET} rotation={[-Math.PI / 2, 0, 0]} scale={[SPAN, SPAN, 1]}>
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
      )}
      {texture && (
        <mesh
          geometry={RING}
          material={lit}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[(NAME_AT.across - 0.5) * SPAN, 0.03, (NAME_AT.down - 0.5) * SPAN]}
        />
      )}
    </group>
  )
}
