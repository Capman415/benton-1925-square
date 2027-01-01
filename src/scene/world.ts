import { buildPaintedBrickAds } from './paintedBrickAds';
import { buildRooftopSignboards } from './rooftopSigns';
import * as THREE from 'three';
import { BUILDINGS } from '../data/buildings';
import { NPCS } from '../data/npcs';
import { evidenceColor } from '../data/layout';
import { TextureBank } from './textures';
import {
  batchDynamicUnit,
  batchStaticMeshes,
  countShadowCasters,
  freezeStaticMatrices,
  markDynamic,
  reduceShadowCasters,
  type OptimizeStats,
} from './optimize';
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
  buildBirgerTouringCar,
  buildVehicles,
  setSingleVehicleLights,
  setVehiclesNight,
  updateVehicles,
  type BuiltVehicle,
  type VehicleSystem,
} from './vehicles';
import {
  setNpcSpeechIconVisible,
  beginCharacterAnimFrame,
  buildCrowd,
  buildBirgerAssociates,
  buildNpc,
  setCrowdTime,
  setNpcTime,
  updateBirgerAssociates,
  updateCrowd,
  updateNpc,
  type AgentPos,
  type BirgerAssociates,
  type BuiltNpc,
  type CrowdSystem,
} from './people';
import { buildSkyAndHorizon, type SkyHorizon } from './skyAndHorizon';
import { enableOutdoorLife, npcStreetDirection } from './npcLife';
import { applyNpcSpacing, restoreNpcSpacing } from './npcSpacing';
import {
  applyEnvironment,
  applyTimeOfDay,
  buildAtmosphere,
  type Atmosphere,
  type TimeOfDay,
} from './atmosphere';
import { buildSquareContactShadows } from './contactShadows';
import {
  applyMobileTextureBudget,
  IS_IOS,
  IS_IOS_ULTRA,
  LEAN_MOBILE,
  scheduleCanvasReleaseAfterUpload,
  TIER_BUDGET,
} from './deviceProfile';
import type { GfxMode } from './graphicsTier';

export class World {
  readonly scene = new THREE.Scene();
  readonly bank = new TextureBank();
  readonly buildings: BuiltBuilding[] = [];
  readonly npcs: BuiltNpc[] = [];
  readonly pickables: THREE.Object3D[] = [];
  optimizeStats: OptimizeStats | null = null;
  /** Material that Evidence mode tints on the courthouse (captured before batching). */
  courthouseEvidenceMat!: THREE.MeshStandardMaterial;
  courthouse!: CourthouseBuild;
  lawnFlags!: LawnFlags;
  capitol!: CapitolBuild;
  streets!: Streetscape;
  southMain!: SouthMainBuild;
  sidewalkProps!: SidewalkPropsSystem;
  vehicles!: VehicleSystem;
  crowd!: CrowdSystem;
  birgerEncounterGroup = new THREE.Group();
  birgerCar!: BuiltVehicle;
  birgerAssociates!: BirgerAssociates;
  atmosphere!: Atmosphere;
  skyHorizon!: SkyHorizon;
  contactShadows!: THREE.Group;
  tod: TimeOfDay = 'day';
  private envScale = 1.0;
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
    this.contactShadows = buildSquareContactShadows(this.bank);
    this.scene.add(this.contactShadows);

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
    this.courthouseEvidenceMat = (this.courthouse.group.children[0] as THREE.Mesh)
      .material as THREE.MeshStandardMaterial;
    this.scene.add(this.courthouse.group);
    this.pickables.push(this.courthouse.group);

    for (const spec of BUILDINGS) {
      if (spec.id === 'courthouse') continue;
      const built = buildCommercial(spec, this.bank);
      this.buildings.push(built);
      this.scene.add(built.group);
      this.pickables.push(built.group);
    }

    this.scene.add(buildPaintedBrickAds());
    this.scene.add(buildRooftopSignboards());

    this.capitol = buildCapitolDetails(this.bank);
    this.scene.add(this.capitol.group);
    this.pickables.push(this.capitol.group);

    for (const [index, spec] of NPCS.entries()) {
      const npc = buildNpc(spec);
      enableOutdoorLife(npc, index);
      setNpcTime(npc, this.tod);
      this.npcs.push(npc);
      this.scene.add(npc.group);
      this.pickables.push(npc.group);
    }

    // Charlie Birger's dusk/evening touring car & two silent associates (hidden in daylight)
    this.birgerCar = buildBirgerTouringCar();
    this.birgerAssociates = buildBirgerAssociates();
    this.birgerEncounterGroup.add(this.birgerCar.group, this.birgerAssociates.group);
    this.birgerEncounterGroup.visible = false;
    setSingleVehicleLights(this.birgerCar, false, false, false);
    this.scene.add(this.birgerEncounterGroup);

    this.crowd = buildCrowd();
    this.scene.add(this.crowd.group);
    applyNpcSpacing(this.npcs, this.crowd, 0, this.activeDialogueNpcId, this.activeDialoguePedestrianId);
    this.pickables.push(this.crowd.group);

    applyTimeOfDay(this.atmosphere, this.tod, renderer);
    this.optimize();
  }

  /** One-time performance pass: fewer shadow casters, merged static meshes, hover pick proxies. */
  optimize(): void {
    const shadowBefore = countShadowCasters(this.scene);
    const dynamicRoots = new Set<THREE.Object3D>([
      this.vehicles.group,
      this.birgerEncounterGroup,
      this.crowd.group,
      ...this.npcs.map((n) => n.group),
    ]);
    markDynamic(this.lawnFlags.group);
    markDynamic(this.sidewalkProps.barberCylinder);
    this.skyHorizon.group.traverse((o) => {
      // Drifting cloud layers rotate every frame.
      if ((o as THREE.Mesh).isMesh && o.renderOrder === -15) markDynamic(o);
    });
    const staticRoots = this.scene.children.filter(
      (c) => !dynamicRoots.has(c) && !(c as THREE.Light).isLight,
    );
    reduceShadowCasters(staticRoots, dynamicRoots);
    const batch = batchStaticMeshes(staticRoots, dynamicRoots, 80);
    // Vehicles and people: merge rigid parts inside each car / cart / horse / person.
    for (const unit of dynamicRoots) {
      for (const child of unit.children) batchDynamicUnit(child);
    }
    if (LEAN_MOBILE) {
      for (const child of this.scene.children) {
        if (child === this.skyHorizon.group) {
          if (IS_IOS) {
            // Release CPU-side canvas backing stores on sky/horizon/corridor meshes after GPU upload
            child.traverse((o) => {
              const mat = (o as THREE.Mesh).material;
              const visit = (m: THREE.Material | null | undefined) => {
                if (!m) return;
                const std = m as THREE.MeshStandardMaterial;
                if (std.map) scheduleCanvasReleaseAfterUpload(std.map);
                if (std.emissiveMap) scheduleCanvasReleaseAfterUpload(std.emissiveMap);
              };
              if (Array.isArray(mat)) mat.forEach(visit);
              else visit(mat);
            });
          }
          continue;
        }
        applyMobileTextureBudget(child, TIER_BUDGET.maxTexDim, true);
      }
    }
    freezeStaticMatrices(this.scene, dynamicRoots);
    syncPointLightVisibility(this.scene);
    this.optimizeStats = {
      shadowCastersBefore: shadowBefore,
      shadowCastersAfter: countShadowCasters(this.scene),
      mergedSources: batch.sources,
      mergedMeshes: batch.merged,
    };
  }

  setTime(tod: TimeOfDay, renderer: THREE.WebGLRenderer): void {
    this.tod = tod;
    const night = tod === 'evening';
    const golden = tod === 'golden';
    applyTimeOfDay(this.atmosphere, tod, renderer);
    applyEnvironment(this.scene, this.atmosphere, tod, renderer, this.envScale);
    setCourthouseNight(this.courthouse.windows, night, this.bank);
    for (const b of this.buildings) setBuildingNight(b, night, this.bank);
    setCapitolNight(this.capitol, night, this.bank);
    setStreetNight(this.streets, night, golden);
    setSouthMainNight(this.southMain, night, golden);
    setSidewalkPropsNight(this.sidewalkProps, night);
    setVehiclesNight(this.vehicles, night, golden);
    const isDusk = night || golden;
    this.birgerEncounterGroup.visible = isDusk;
    setSingleVehicleLights(this.birgerCar, night, golden, isDusk);
    for (const npc of this.npcs) setNpcTime(npc, tod);
    setCrowdTime(this.crowd, tod);
    this.skyHorizon.setTime(tod);
    syncPointLightVisibility(this.scene);
  }

  setGraphicsMode(
    mode: GfxMode,
    renderer: THREE.WebGLRenderer,
  ): void {
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    if (IS_IOS) {
      renderer.shadowMap.enabled = TIER_BUDGET.shadowMapEnabled;
      const sun = this.atmosphere.sun;
      if (!renderer.shadowMap.enabled && sun.shadow.map) {
        sun.shadow.map.dispose();
        sun.shadow.map = null;
      }
      this.envScale = 0;
      applyEnvironment(this.scene, this.atmosphere, this.tod, renderer, 0);
      const iosAniso = Math.min(IS_IOS_ULTRA || mode === 'ultra-lean' || mode === 'low' ? 1 : 2, maxAniso);
      this.bank.setAnisotropy(iosAniso);
      if (this.contactShadows) this.contactShadows.visible = !IS_IOS_ULTRA && mode !== 'ultra-lean' && mode !== 'low';
      return;
    }

    let shadowSize = 2048;
    let envScale = 1.0;
    let aniso = Math.min(8, maxAniso);
    let showContact = true;

    if (mode === 'high') {
      shadowSize = 2048;
      envScale = 1.1;
      aniso = Math.min(8, maxAniso);
      showContact = true;
    } else if (mode === 'medium') {
      shadowSize = 1024;
      envScale = 0.75;
      aniso = Math.min(4, maxAniso);
      showContact = true;
    } else if (mode === 'low' || mode === 'ultra-lean') {
      shadowSize = 1024;
      envScale = 0;
      aniso = Math.min(2, maxAniso);
      showContact = false;
    } else {
      // 'auto': Desktop & Android stay 100% untouched
      const mobile = coarse || LEAN_MOBILE;
      shadowSize = mobile ? 1024 : 2048;
      envScale = mobile ? 0.55 : 1.0;
      aniso = Math.min(mobile ? 4 : 8, maxAniso);
      showContact = true;
    }

    const sun = this.atmosphere.sun;
    if (sun.shadow.mapSize.x !== shadowSize) {
      sun.shadow.mapSize.set(shadowSize, shadowSize);
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
    }
    this.envScale = envScale;
    applyEnvironment(this.scene, this.atmosphere, this.tod, renderer, envScale);
    this.bank.setAnisotropy(aniso);
    if (this.contactShadows) this.contactShadows.visible = showContact;
  }

  setEvidence(on: boolean): void {
    this.evidenceOn = on;
    for (const b of this.buildings) {
      tintBuilding(b, on ? evidenceColor(b.spec.evidence) : null);
    }
    const courtMat = this.courthouseEvidenceMat;
    courtMat.emissive = new THREE.Color(on ? evidenceColor('A') : 0x000000);
    courtMat.emissiveIntensity = on ? 0.28 : 0;
  }

  update(dt: number, t: number, px: number, pz: number, camera: THREE.Camera | null = null): void {
    beginCharacterAnimFrame(camera, dt);
    this.lawnFlags.update(t);
    this.skyHorizon.update(t);
    updateSidewalkProps(this.sidewalkProps, dt);
    updateVehicles(this.vehicles, dt, t, px, pz);

    if (dt > 0) restoreNpcSpacing(this.npcs, this.crowd);
    const npcAgents: AgentPos[] = this.npcs
      .filter((n) => n.group.visible)
      .map((n) => ({
        id: 'npc:' + n.spec.id,
        x: n.x,
        y: n.group.position.y,
        z: n.z,
        vx: n.vx,
        vz: n.vz,
        route: Boolean(n.life),
        idle: Boolean(
          n.life &&
          !n.life.broom &&
          n.life.pause > 0 &&
          n.life.speed < 0.12 &&
          this.activeDialogueNpcId !== n.spec.id,
        ),
        outX: npcStreetDirection(n)[0],
        outZ: npcStreetDirection(n)[1],
      }));
    updateCrowd(this.crowd, dt, t, px, pz, npcAgents, this.activeDialoguePedestrianId);

    const allAgents: AgentPos[] = [...npcAgents];
    for (const p of this.crowd.pedestrians) {
      if (p.rig.group.visible) {
        allAgents.push({
          id: p.id,
          x: p.x,
          y: p.y,
          z: p.z,
          vx: p.vx,
          vz: p.vz,
          idle: p.pauseTimer > 0 && p.curSpeed < 0.12 && this.activeDialoguePedestrianId !== p.id,
        });
      }
    }
    if (this.birgerEncounterGroup.visible) {
      updateBirgerAssociates(this.birgerAssociates, dt);
    }
    for (const ped of this.crowd.pedestrians) {
      if (ped.label) {
        setNpcSpeechIconVisible({ label: ped.label }, ped.rig.group.visible && Math.hypot(ped.x - px, ped.z - pz) < 30);
      }
    }
    for (const npc of this.npcs) {
      if (!npc.group.visible) continue;
      updateNpc(npc, dt, t, px, pz, this.activeDialogueNpcId === npc.spec.id, allAgents);
      const d = Math.hypot(npc.x - px, npc.z - pz);
      setNpcSpeechIconVisible(npc, d < 45);
    }
    if (dt > 0) {
      applyNpcSpacing(this.npcs, this.crowd, dt, this.activeDialogueNpcId, this.activeDialoguePedestrianId);
    }
  }
}

/**
 * A PointLight with intensity 0 still costs every lit fragment in Three.js. Hide unlit lamps
 * (daytime streetlamps, daytime headlights) so they drop out of the lighting shader entirely.
 */
function syncPointLightVisibility(scene: THREE.Scene): void {
  scene.traverse((o) => {
    const l = o as THREE.PointLight;
    if (l.isPointLight) l.visible = l.intensity > 0.001;
  });
}
