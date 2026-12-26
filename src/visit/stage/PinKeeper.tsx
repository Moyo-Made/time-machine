import { useFrame, useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import { Plane, Raycaster, Vector2, Vector3 } from 'three'
import { pins, setFindX } from './pins'
import { CUT, stage } from './stage'

const point = new Vector3()
const ray = new Raycaster()
const pointer = new Vector2()
const front = new Plane(new Vector3(0, 0, 1), -(CUT.maxZ + 0.4))

/** Keeps every pin over its point. */
export function PinKeeper() {
  const { camera, gl, size } = useThree()

  useEffect(() => {
    setFindX((clientX, clientY) => {
      const box = gl.domElement.getBoundingClientRect()
      pointer.set(((clientX - box.left) / box.width) * 2 - 1, 1 - ((clientY - box.top) / box.height) * 2)
      ray.setFromCamera(pointer, camera)
      return ray.ray.intersectPlane(front, point)?.x ?? null
    })
    return () => setFindX(null)
  }, [camera, gl])

  useFrame(() => {
    camera.updateMatrixWorld()
    for (const { element, at } of pins.values()) {
      const { x, y, z } = at()
      point.set(x, y, z).project(camera)
      const shown = point.z < 1 && Math.abs(point.x) < 1.02 && Math.abs(point.y) < 1.02 && stage.down === 0
      element.style.visibility = shown ? 'visible' : 'hidden'
      element.style.transform = `translate(${Math.round(((point.x + 1) / 2) * size.width)}px, ${Math.round(((1 - point.y) / 2) * size.height)}px)`
    }
  })

  return null
}
