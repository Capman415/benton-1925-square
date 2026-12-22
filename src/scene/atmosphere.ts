import * as THREE from 'three';
import { HAZE } from './skyAndHorizon';

export type TimeOfDay = 'day' | 'golden' | 'evening';

export interface Atmosphere {
  sky: THREE.Mesh;
  hemi: THREE.HemisphereLight;
  sun: THREE.DirectionalLight;
  fill: THREE.AmbientLight;
  fog: THREE.Fog;
}

export function buildAtmosphere(scene: THREE.Scene): Atmosphere {
  const hemi = new THREE.HemisphereLight(0xcfe4ff, 0x6a5a40, 0.85);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff2d8, 1.35);
  sun.position.set(120, 180, 80);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -260;
  sun.shadow.camera.right = 260;
  sun.shadow.camera.top = 260;
  sun.shadow.camera.bottom = -260;
  sun.shadow.camera.near = 20;
  sun.shadow.camera.far = 520;
  scene.add(sun);
  const fill = new THREE.AmbientLight(0xfff4e0, 0.22);
  scene.add(fill);

  // Distance haze: the Square stays crisp; extended Main Street blocks and the treeline melt into the horizon.
  const fog = new THREE.Fog(HAZE.day, 260, 1350);
  scene.fog = fog;

  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      top: { value: new THREE.Color(0x6eadd4) },
      bottom: { value: new THREE.Color(0xd7e6f0) },
    },
    vertexShader: `
      varying vec3 vPos;
      void main() {
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vPos;
      uniform vec3 top;
      uniform vec3 bottom;
      void main() {
        float h = clamp(normalize(vPos).y * 0.5 + 0.5, 0.0, 1.0);
        gl_FragColor = vec4(mix(bottom, top, pow(h, 0.85)), 1.0);
      }
    `,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(640, 24, 16), skyMat);
  scene.add(sky);

  return { sky, hemi, sun, fill, fog };
}

export function applyTimeOfDay(atm: Atmosphere, tod: TimeOfDay, renderer: THREE.WebGLRenderer): void {
  const sky = atm.sky.material as THREE.ShaderMaterial;
  if (tod === 'day') {
    sky.uniforms.top.value.set(0x6eadd4);
    sky.uniforms.bottom.value.set(0xd7e6f0);
    atm.hemi.color.set(0xcfe4ff);
    atm.hemi.groundColor.set(0x6a5a40);
    atm.hemi.intensity = 0.85;
    atm.sun.color.set(0xfff2d8);
    atm.sun.intensity = 1.35;
    atm.sun.position.set(120, 180, 80);
    atm.fill.intensity = 0.22;
    atm.fog.color.set(HAZE.day);
    renderer.toneMappingExposure = 1.05;
  } else if (tod === 'golden') {
    sky.uniforms.top.value.set(0x6a7ea8);
    sky.uniforms.bottom.value.set(0xf0b070);
    atm.hemi.color.set(0xffd0a0);
    atm.hemi.groundColor.set(0x6a4030);
    atm.hemi.intensity = 0.7;
    atm.sun.color.set(0xffb060);
    atm.sun.intensity = 1.15;
    atm.sun.position.set(180, 48, 40);
    atm.fill.intensity = 0.18;
    atm.fog.color.set(HAZE.golden);
    renderer.toneMappingExposure = 1.0;
  } else {
    sky.uniforms.top.value.set(0x0c1424);
    sky.uniforms.bottom.value.set(0x1c2438);
    atm.hemi.color.set(0x6a7a9a);
    atm.hemi.groundColor.set(0x1a1814);
    atm.hemi.intensity = 0.42;
    // 1925 Evening: dusk / sunset (warm western glow), streetlamps lit.
    atm.hemi.color.set(0xb9a3c4);
    atm.hemi.groundColor.set(0x3a2c2a);
    atm.hemi.intensity = 0.5;
    atm.sun.color.set(0xffa870);
    atm.sun.intensity = 0.45;
    atm.sun.position.set(-180, 22, 40);
    atm.fill.intensity = 0.14;
    atm.fog.color.set(HAZE.evening);
    renderer.toneMappingExposure = 1.05;
  }
}

export function nextTime(tod: TimeOfDay): TimeOfDay {
  if (tod === 'day') return 'golden';
  if (tod === 'golden') return 'evening';
  return 'day';
}

export function timeLabel(tod: TimeOfDay): string {
  if (tod === 'day') return 'Daylight';
  if (tod === 'golden') return 'Golden Hour';
  return '1925 Evening';
}
