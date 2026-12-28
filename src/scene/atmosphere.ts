import * as THREE from 'three';
import { HAZE } from './skyAndHorizon';

export type TimeOfDay = 'day' | 'golden' | 'evening';

export interface Atmosphere {
  sky: THREE.Mesh;
  hemi: THREE.HemisphereLight;
  sun: THREE.DirectionalLight;
  fill: THREE.AmbientLight;
  fog: THREE.Fog;
  envMaps: Partial<Record<TimeOfDay, THREE.Texture>>;
  pmrem: THREE.PMREMGenerator | null;
}

/**
 * Generates a lightweight 256x128 procedural equirectangular environment map
 * and prefilters it with PMREMGenerator so glass, brass, enamel cars, and wet-worn
 * brick catch natural sky, sun, and warm brick-ground reflections with minimal GPU cost.
 */
function buildProceduralEnvMap(
  pmrem: THREE.PMREMGenerator,
  tod: TimeOfDay,
): THREE.Texture {
  const W = 256;
  const H = 128;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;

  const g = ctx.createLinearGradient(0, 0, 0, H);
  if (tod === 'day') {
    g.addColorStop(0.0, '#2a6bb4');
    g.addColorStop(0.24, '#5a9ad4');
    g.addColorStop(0.45, '#b6d2e6');
    g.addColorStop(0.5, '#e2e8e6');
    g.addColorStop(0.54, '#8d6c56'); // warm brick Square silhouette band
    g.addColorStop(0.75, '#7a5946');
    g.addColorStop(1.0, '#5a4638');
  } else if (tod === 'golden') {
    g.addColorStop(0.0, '#36568c');
    g.addColorStop(0.26, '#7b8eb4');
    g.addColorStop(0.45, '#e8b684');
    g.addColorStop(0.5, '#f2c896');
    g.addColorStop(0.55, '#764c38');
    g.addColorStop(1.0, '#4a3228');
  } else {
    g.addColorStop(0.0, '#0f1836');
    g.addColorStop(0.22, '#242e58');
    g.addColorStop(0.42, '#7d5f84');
    g.addColorStop(0.49, '#d6886e');
    g.addColorStop(0.54, '#44322b');
    g.addColorStop(0.78, '#2b201c');
    g.addColorStop(1.0, '#1c1512');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Subtle sun / twilight glow lobe for crisp specular glints on glass & brass
  const sunX = tod === 'evening' ? W * 0.78 : tod === 'golden' ? W * 0.22 : W * 0.28;
  const sunY = tod === 'evening' ? H * 0.46 : tod === 'golden' ? H * 0.40 : H * 0.20;
  const sunR = tod === 'evening' ? 38 : 30;
  const sg = ctx.createRadialGradient(sunX, sunY, 2, sunX, sunY, sunR);
  if (tod === 'day') {
    sg.addColorStop(0, 'rgba(255,250,235,0.95)');
    sg.addColorStop(0.35, 'rgba(255,244,214,0.42)');
    sg.addColorStop(1, 'rgba(255,244,214,0)');
  } else if (tod === 'golden') {
    sg.addColorStop(0, 'rgba(255,222,164,0.95)');
    sg.addColorStop(0.4, 'rgba(255,176,102,0.45)');
    sg.addColorStop(1, 'rgba(255,176,102,0)');
  } else {
    sg.addColorStop(0, 'rgba(255,174,116,0.75)');
    sg.addColorStop(0.45, 'rgba(220,122,94,0.28)');
    sg.addColorStop(1, 'rgba(220,122,94,0)');
  }
  ctx.fillStyle = sg;
  ctx.fillRect(0, 0, W, H);

  // Warm streetlamp bounce dots along the horizon at dusk
  if (tod === 'evening') {
    for (let i = 0; i < 8; i++) {
      const lx = ((i + 0.5) / 8) * W;
      const ly = H * 0.54;
      const lg = ctx.createRadialGradient(lx, ly, 1, lx, ly, 14);
      lg.addColorStop(0, 'rgba(255,212,138,0.55)');
      lg.addColorStop(1, 'rgba(255,212,138,0)');
      ctx.fillStyle = lg;
      ctx.fillRect(lx - 14, ly - 14, 28, 28);
    }
  }

  const eq = new THREE.CanvasTexture(c);
  eq.colorSpace = THREE.SRGBColorSpace;
  eq.mapping = THREE.EquirectangularReflectionMapping;
  eq.needsUpdate = true;

  const rt = pmrem.fromEquirectangular(eq);
  eq.dispose();
  return rt.texture;
}

export function buildAtmosphere(scene: THREE.Scene): Atmosphere {
  const hemi = new THREE.HemisphereLight(0xc8e0ff, 0x6b5842, 0.78);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff1d2, 1.52);
  sun.position.set(120, 180, 80);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -260;
  sun.shadow.camera.right = 260;
  sun.shadow.camera.top = 260;
  sun.shadow.camera.bottom = -260;
  sun.shadow.camera.near = 20;
  sun.shadow.camera.far = 520;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.12;
  scene.add(sun);

  const fill = new THREE.AmbientLight(0xfff2dc, 0.16);
  scene.add(fill);

  // Atmospheric distance haze: the Square stays crisp while distant blocks & treeline soften naturally.
  const fog = new THREE.Fog(HAZE.day, 230, 1300);
  scene.fog = fog;

  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      top: { value: new THREE.Color(0x5296cc) },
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

  return { sky, hemi, sun, fill, fog, envMaps: {}, pmrem: null };
}

export function applyEnvironment(
  scene: THREE.Scene,
  atm: Atmosphere,
  tod: TimeOfDay,
  renderer: THREE.WebGLRenderer,
  envScale: number,
): void {
  if (envScale <= 0) {
    scene.environment = null;
    scene.environmentIntensity = 0;
    return;
  }
  if (!atm.pmrem) {
    atm.pmrem = new THREE.PMREMGenerator(renderer);
    atm.pmrem.compileEquirectangularShader();
  }
  let envTex = atm.envMaps[tod];
  if (!envTex) {
    envTex = buildProceduralEnvMap(atm.pmrem, tod);
    atm.envMaps[tod] = envTex;
  }
  const baseIntensity = tod === 'day' ? 0.52 : tod === 'golden' ? 0.46 : 0.36;
  scene.environment = envTex;
  scene.environmentIntensity = baseIntensity * envScale;
}

export function applyTimeOfDay(
  atm: Atmosphere,
  tod: TimeOfDay,
  renderer: THREE.WebGLRenderer,
): void {
  const sky = atm.sky.material as THREE.ShaderMaterial;
  if (tod === 'day') {
    sky.uniforms.top.value.set(0x5296cc);
    sky.uniforms.bottom.value.set(0xd7e6f0);
    atm.hemi.color.set(0xc8e0ff);
    atm.hemi.groundColor.set(0x6b5842);
    atm.hemi.intensity = 0.78;
    atm.sun.color.set(0xfff1d2);
    atm.sun.intensity = 1.52;
    atm.sun.position.set(120, 180, 80);
    atm.fill.color.set(0xfff2dc);
    atm.fill.intensity = 0.16;
    atm.fog.color.set(HAZE.day);
    atm.fog.near = 230;
    atm.fog.far = 1300;
    renderer.toneMappingExposure = 1.04;
  } else if (tod === 'golden') {
    sky.uniforms.top.value.set(0x5e76a4);
    sky.uniforms.bottom.value.set(0xf0b070);
    atm.hemi.color.set(0xffcfa0);
    atm.hemi.groundColor.set(0x663e2e);
    atm.hemi.intensity = 0.64;
    atm.sun.color.set(0xffaa56);
    atm.sun.intensity = 1.32;
    atm.sun.position.set(180, 48, 40);
    atm.fill.color.set(0xffdcb8);
    atm.fill.intensity = 0.14;
    atm.fog.color.set(HAZE.golden);
    atm.fog.near = 210;
    atm.fog.far = 1220;
    renderer.toneMappingExposure = 1.02;
  } else {
    // 1925 Evening: warm sunset twilight over the western Square, streetlamps lit.
    sky.uniforms.top.value.set(0x0f1832);
    sky.uniforms.bottom.value.set(0x2c2a44);
    atm.hemi.color.set(0x9ea0c6);
    atm.hemi.groundColor.set(0x3a2a24);
    atm.hemi.intensity = 0.5;
    atm.sun.color.set(0xff9c62);
    atm.sun.intensity = 0.56;
    atm.sun.position.set(-180, 24, 40);
    atm.fill.color.set(0xd8c6e0);
    atm.fill.intensity = 0.12;
    atm.fog.color.set(HAZE.evening);
    atm.fog.near = 195;
    atm.fog.far = 1160;
    renderer.toneMappingExposure = 1.08;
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
