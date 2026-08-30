import * as THREE from 'three'

export interface CameraPreset {
  id: string
  labelEn: string
  labelZh: string
  position: THREE.Vector3
  target: THREE.Vector3
}

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)

/** Photography presets for the assembled vehicle (PRD §18.3). */
export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'HERO_3Q',
    labelEn: 'Hero',
    labelZh: '主视角',
    position: v(7.4, 2.7, 6.6),
    target: v(0.3, 1.35, 0),
  },
  {
    id: 'FRONT_LOW',
    labelEn: 'Front',
    labelZh: '正面',
    position: v(9.0, 1.0, 2.2),
    target: v(2.2, 1.7, 0),
  },
  {
    id: 'LEFT_PROFILE',
    labelEn: 'Profile',
    labelZh: '侧视',
    position: v(0.2, 1.9, 10.2),
    target: v(0.2, 1.45, 0),
  },
  {
    id: 'REAR_POWER',
    labelEn: 'Power',
    labelZh: '尾部',
    position: v(-7.4, 2.6, 4.6),
    target: v(-2.6, 1.4, 0),
  },
  {
    id: 'TOP_SYSTEM',
    labelEn: 'System',
    labelZh: '系统',
    position: v(2.0, 10.5, 4.8),
    target: v(0.2, 1.2, 0),
  },
]

export function getPreset(id: string): CameraPreset {
  return CAMERA_PRESETS.find((p) => p.id === id) ?? CAMERA_PRESETS[0]
}
