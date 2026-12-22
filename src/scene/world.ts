import * as THREE from 'three';
import { BUILDINGS } from '../data/buildings';
import { NPCS } from '../data/npcs';
import { evidenceColor } from '../data/layout';
import { TextureBank } from './textures';
import { buildCourthouse, setCourthouseNight, type CourthouseBuild } from './courthouse';
import {
  buildCommercial,
  setBuildingNight,
  tintBuilding,
  type BuiltBuilding,
} from './commercial';
import { buildCapitolDetails, setCapitolNight, type CapitolBuild } from './capitol';
import { buildStreetscape, setStreetNight, type Streetscape } from './streetscape';
import { buildNpc, updateNpcIdle, type BuiltNpc } from './people';
import { buildSkyAndHorizon, type SkyHorizon } from './skyAndHorizon';
import {
  applyTimeOfDay,
  buildAtmosphere,
  type Atmosphere,
  type TimeOfDay,
} from './atmosphere';

export class World {
  readonly scene = new THREE.Scene();
  readonly bank = new TextureBank();
  readonly buildings: BuiltBuilding[] = [];
  readonly npcs: BuiltNpc[] = [];
  readonly pickables: THREE.Object3D[] = [];
  courthouse!: CourthouseBuild;
  capitol!: CapitolBuild;
  streets!: Streetscape;
  atmosphere!: Atmosphere;
  skyHorizon!: SkyHorizon;
  tod: TimeOfDay = 'day';
  evidenceOn = false;

  build(renderer: THREE.WebGLRenderer): void {
    this.atmosphere = buildAtmosphere(this.scene);
    this.atmosphere.sky.visible = false;
    this.skyHorizon = buildSkyAndHorizon(this.bank, this.tod);
    this.scene.add(this.skyHorizon.group);
    this.streets = buildStreetscape(this.bank);
    this.scene.add(this.streets.group);

    this.courthouse = buildCourthouse(this.bank);
    this.scene.add(this.courthouse.group);
    this.pickables.push(this.courthouse.group);

    for (const spec of BUILDINGS) {
      if (spec.id === 'courthouse') continue;
      const built = buildCommercial(spec, this.bank);
      this.buildings.push(built);
      this.scene.add(built.group);
      this.pickables.push(built.group);
    }

    this.capitol = buildCapitolDetails(this.bank);
    this.scene.add(this.capitol.group);
    this.pickables.push(this.capitol.group);

    for (const spec of NPCS) {
      const npc = buildNpc(spec);
      this.npcs.push(npc);
      this.scene.add(npc.group);
      this.pickables.push(npc.group);
    }

    applyTimeOfDay(this.atmosphere, this.tod, renderer);
  }

  setTime(tod: TimeOfDay, renderer: THREE.WebGLRenderer): void {
    this.tod = tod;
    const night = tod === 'evening';
    applyTimeOfDay(this.atmosphere, tod, renderer);
    setCourthouseNight(this.courthouse.windows, night, this.bank);
    for (const b of this.buildings) setBuildingNight(b, night, this.bank);
    setCapitolNight(this.capitol, night, this.bank);
    setStreetNight(this.streets, night, tod === 'golden');
    this.skyHorizon.setTime(tod);
  }

  setEvidence(on: boolean): void {
    this.evidenceOn = on;
    for (const b of this.buildings) {
      tintBuilding(b, on ? evidenceColor(b.spec.evidence) : null);
    }
    const courtMat = (this.courthouse.group.children[0] as THREE.Mesh)
      .material as THREE.MeshStandardMaterial;
    courtMat.emissive = new THREE.Color(on ? evidenceColor('A') : 0x000000);
    courtMat.emissiveIntensity = on ? 0.28 : 0;
  }

  update(t: number, px: number, pz: number): void {
    this.skyHorizon.update(t);
    for (const npc of this.npcs) {
      updateNpcIdle(npc, t);
      const d = Math.hypot(npc.spec.x - px, npc.spec.z - pz);
      npc.label.visible = d < 18;
    }
  }
}
