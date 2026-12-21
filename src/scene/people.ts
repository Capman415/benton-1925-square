import * as THREE from 'three';
import type { NpcSpec } from '../data/npcs';

export interface BuiltNpc {
  spec: NpcSpec;
  group: THREE.Group;
  label: THREE.Sprite;
}

function labelSprite(name: string, role: string): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');
  ctx.fillStyle = 'rgba(28, 24, 18, 0.82)';
  ctx.fillRect(8, 8, 496, 112);
  ctx.strokeStyle = '#d4b36a';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 496, 112);
  ctx.fillStyle = '#f3e2b0';
  ctx.font = 'bold 32px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(name, 256, 54);
  ctx.font = '22px Georgia, serif';
  ctx.fillStyle = '#e0d2b0';
  ctx.fillText(role, 256, 90);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(8.5, 2.1, 1);
  sprite.position.y = 8.4;
  sprite.visible = false;
  return sprite;
}

export function buildNpc(spec: NpcSpec): BuiltNpc {
  const group = new THREE.Group();
  group.position.set(spec.x, 0, spec.z);
  group.rotation.y = spec.yaw;
  group.userData.npcId = spec.id;

  const skin = new THREE.MeshStandardMaterial({ color: 0xe0b894, roughness: 0.7 });
  const coat = new THREE.MeshStandardMaterial({ color: spec.coat, roughness: 0.75 });
  const pants = new THREE.MeshStandardMaterial({ color: spec.dress ? spec.coat : 0x2a2a28, roughness: 0.8 });

  const body = new THREE.Mesh(
    spec.dress ? new THREE.CylinderGeometry(0.85, 1.35, 3.4, 8) : new THREE.BoxGeometry(1.7, 2.6, 1.0),
    coat,
  );
  body.position.y = spec.dress ? 3.3 : 3.5;
  body.castShadow = true;
  body.userData.npcId = spec.id;
  group.add(body);

  if (!spec.dress) {
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.2, 0.55), pants);
    legL.position.set(-0.4, 1.1, 0);
    const legR = legL.clone();
    legR.position.x = 0.4;
    group.add(legL, legR);
  }

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 8), skin);
  head.position.y = 5.35;
  head.userData.npcId = spec.id;
  group.add(head);

  if (spec.hat === 'boater') {
    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(1.05, 1.05, 0.12, 12),
      new THREE.MeshStandardMaterial({ color: 0xe8d8a0, roughness: 0.7 }),
    );
    brim.position.y = 5.85;
    const crown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.68, 0.55, 12),
      new THREE.MeshStandardMaterial({ color: 0xe8d8a0, roughness: 0.7 }),
    );
    crown.position.y = 6.15;
    group.add(brim, crown);
  } else if (spec.hat === 'cap') {
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0x2a3038, roughness: 0.7 }),
    );
    cap.position.y = 5.55;
    group.add(cap);
  }

  const hit = new THREE.Mesh(
    new THREE.CylinderGeometry(2.2, 2.2, 8.0, 8),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hit.position.y = 3.6;
  hit.userData.npcId = spec.id;
  group.add(hit);

  const label = labelSprite(spec.name, spec.role);
  group.add(label);
  return { spec, group, label };
}

export function updateNpcIdle(npc: BuiltNpc, t: number): void {
  npc.group.position.y = Math.sin(t * 1.6 + npc.spec.x) * 0.06;
  npc.group.rotation.y = npc.spec.yaw + Math.sin(t * 0.7 + npc.spec.z) * 0.08;
}
