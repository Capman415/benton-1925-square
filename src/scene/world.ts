import * as THREE from 'three';
import { BUILDINGS } from '../data/buildings';
import { NPCS } from '../data/npcs';
import { evidenceColor } from '../data/layout';
import { TextureBank } from './textures';
import { buildCourthouse, setCourthouseNight, type CourthouseBuild } from './courthouse';
import { buildLawnFlags, type LawnFlags } from './flags';
import {
  buildCommercial,
  setBuildingNight,
  tintBuilding,
  type BuiltBuilding,
} from './commercial';
import { buildCapitolDetails, setCapitolNight, type CapitolBuild } from './capitol';
import { buildStreetscape, setStreetNight, type Streetscape } from './streetscape';
import { buildSouthMainArchitecture, setSouthMainNight, type SouthMainBuild } from './southMain';
import {
  buildSidewalkProps,
  setSidewalkPropsNight,
  updateSidewalkProps,
  type SidewalkPropsSystem,
} from './storefrontDressing';
import {
  buildVehicles,
  setVehiclesNight,
  updateVehicles,
  type VehicleSystem,
} from './vehicles';
import {
  buildCrowd,
  buildNpc,
  setCrowdTime,
  updateCrowd,
  updateNpc,
  type AgentPos,
  type BuiltNpc,
  type CrowdSystem,
} from './people';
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
  lawnFlags!: LawnFlags;
  capitol!: CapitolBuild;
  streets!: Streetscape;
  southMain!: SouthMainBuild;
  sidewalkProps!: SidewalkPropsSystem;
  vehicles!: VehicleSystem;
  crowd!: CrowdSystem;
  atmosphere!: Atmosphere;
  skyHorizon!: SkyHorizon;
  tod: TimeOfDay = 'day';
  evidenceOn = false;
  activeDialogueNpcId: string | null = null;
  activeDialoguePedestrianId: string | null = null;

  build(renderer: THREE.WebGLRenderer): void {
    this.atmosphere = buildAtmosphere(this.scene);
    this.atmosphere.sky.visible = false;
    this.skyHorizon = buildSkyAndHorizon(this.bank, this.tod);
    this.scene.add(this.skyHorizon.group);
    this.streets = buildStreetscape(this.bank);
    this.scene.add(this.streets.group);

    // 1925 48-star U.S. flag and 1915-design Illinois state flag on the south courthouse lawn.
    this.lawnFlags = buildLawnFlags();
    this.scene.add(this.lawnFlags.group);

    this.southMain = buildSouthMainArchitecture(this.bank);
    this.scene.add(this.southMain.group);

    this.sidewalkProps = buildSidewalkProps(this.bank);
    this.scene.add(this.sidewalkProps.group);

    this.vehicles = buildVehicles();
    this.scene.add(this.vehicles.group);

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

    this.crowd = buildCrowd();
    this.scene.add(this.crowd.group);
    this.pickables.push(this.crowd.group);

    applyTimeOfDay(this.atmosphere, this.tod, renderer);
  }

  setTime(tod: TimeOfDay, renderer: THREE.WebGLRenderer): void {
    this.tod = tod;
    const night = tod === 'evening';
    const golden = tod === 'golden';
    applyTimeOfDay(this.atmosphere, tod, renderer);
    setCourthouseNight(this.courthouse.windows, night, this.bank);
    for (const b of this.buildings) setBuildingNight(b, night, this.bank);
    setCapitolNight(this.capitol, night, this.bank);
    setStreetNight(this.streets, night, golden);
    setSouthMainNight(this.southMain, night, golden);
    setSidewalkPropsNight(this.sidewalkProps, night);
    setVehiclesNight(this.vehicles, night, golden);
    setCrowdTime(this.crowd, tod);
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

  update(dt: number, t: number, px: number, pz: number): void {
    this.lawnFlags.update(t);
    this.skyHorizon.update(t);
    updateSidewalkProps(this.sidewalkProps, dt);
    updateVehicles(this.vehicles, dt, t, px, pz);

    const npcAgents: AgentPos[] = this.npcs.map((n) => ({
      id: 'npc:' + n.spec.id,
      x: n.x,
      z: n.z,
      vx: n.vx,
      vz: n.vz,
    }));
    updateCrowd(this.crowd, dt, t, px, pz, npcAgents, this.activeDialoguePedestrianId);

    const allAgents: AgentPos[] = [...npcAgents];
    for (const p of this.crowd.pedestrians) {
      if (p.rig.group.visible) {
        allAgents.push({ id: p.id, x: p.x, z: p.z, vx: p.vx, vz: p.vz });
      }
    }
    for (const npc of this.npcs) {
      updateNpc(npc, dt, t, px, pz, this.activeDialogueNpcId === npc.spec.id, allAgents);
      const d = Math.hypot(npc.x - px, npc.z - pz);
      npc.label.visible = d < 22;
    }
  }
}
