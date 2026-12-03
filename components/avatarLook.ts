import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { VRMLoaderPlugin, type VRM } from "@pixiv/three-vrm";
import type { ItemLook } from "@/lib/wardrobe";
import { loadGltf } from "@/lib/vrmLoad";
import { modelSrc } from "@/lib/device";

/**
 * Head accessories for the local avatar. Each accessory comes from a VRoid export of the base model wearing it
 * (public/models/Sakura_01_01_<n>.vrm): only the parts with an "Accessory_*" material are kept, baked into the
 * head bone's space and attached to the head of whatever model Sakura is wearing (all variants share one rig),
 * keeping VRoid's own MToon materials and outlines. Hairstyles and outfits are model variants (modelUrlFor).
 */
export type AvatarLook = {
  hat: Extract<ItemLook, { kind: "hat" }> | null;
  /** The hairstyle sits high on the head (buns): the camera leaves more room */
  tallHair?: boolean;
};

const ADDON_GROUP = "sakura-look-addons";

// ---------------------------------------------------------------- head size

/**
 * Top and width of the hair around the skull, relative to the head bone (metres), so accessories fit any hairstyle.
 * Only hair vertices above the head bone count (twin tails / long hair below would inflate the width).
 */
export function measureHair(vrm: VRM): { top: number; width: number } {
  const head = vrm.humanoid.getNormalizedBoneNode("head");
  const origin = new THREE.Vector3();
  head?.getWorldPosition(origin);
  let top = -Infinity, minX = Infinity, maxX = -Infinity;
  const v = new THREE.Vector3();
  vrm.scene.updateMatrixWorld(true);
  vrm.scene.traverse((o) => {
    const mesh = o as THREE.SkinnedMesh;
    if (!mesh.isMesh) return;
    const mats = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as THREE.Material[];
    if (!mats.some((m) => /_HAIR/.test(m.name ?? ""))) return;
    const pos = mesh.geometry.getAttribute("position");
    for (let i = 0; i < pos.count; i += 3) {
      v.fromBufferAttribute(pos, i);
      if (mesh.isSkinnedMesh) mesh.applyBoneTransform(i, v);
      v.applyMatrix4(mesh.matrixWorld);
      const y = v.y - origin.y;
      if (y > top) top = y;
      if (y > 0.05) {
        minX = Math.min(minX, v.x - origin.x);
        maxX = Math.max(maxX, v.x - origin.x);
      }
    }
  });
  return Number.isFinite(top) ? { top, width: maxX - minX } : { top: 0.255, width: 0.216 };
}

/** Hair of the base model (Sakura_01_01) that the accessories were made on */
const BASE_HAIR = { top: 0.255, width: 0.216 };
const hairSize = new WeakMap<VRM, { top: number; width: number }>();

// ---------------------------------------------------------------- accessory extraction

const accessoryCache = new Map<string, Promise<THREE.Group>>();

/** Load an accessory export once and return its accessory parts as static meshes in head-bone space */
function loadAccessory(url: string): Promise<THREE.Group> {
  const hit = accessoryCache.get(url);
  if (hit) return hit;
  const p = (async () => {
    const loader = new GLTFLoader();
    loader.register((parser) => new VRMLoaderPlugin(parser));
    // Lite copy first; the original if it's missing
    const gltf = await loadGltf(loader, modelSrc(url)).catch(() => loader.loadAsync(url));
    const vrm = gltf.userData.vrm as VRM;
    vrm.scene.updateMatrixWorld(true);
    const head = vrm.humanoid.getRawBoneNode("head");
    if (!head) throw new Error(`No head bone in ${url}`);
    const toHead = head.matrixWorld.clone().invert();
    const group = new THREE.Group();
    const keep = new Set<THREE.Material>();
    const v = new THREE.Vector3();
    vrm.scene.traverse((o) => {
      const mesh = o as THREE.SkinnedMesh;
      if (!mesh.isMesh) return;
      const mats = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as THREE.Material[];
      if (!mats.some((m) => /^Accessory_/.test(m.name ?? ""))) return;
      // Bake the rest pose into head-bone space; the accessory then rides the head rigidly
      const geo = mesh.geometry.clone();
      const pos = geo.getAttribute("position");
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        if (mesh.isSkinnedMesh) mesh.applyBoneTransform(i, v);
        v.applyMatrix4(mesh.matrixWorld).applyMatrix4(toHead);
        pos.setXYZ(i, v.x, v.y, v.z);
      }
      geo.deleteAttribute("skinIndex");
      geo.deleteAttribute("skinWeight");
      geo.morphAttributes = {};
      geo.computeVertexNormals();
      geo.computeBoundingSphere();
      const out = new THREE.Mesh(geo, mesh.material);
      out.frustumCulled = false;
      out.renderOrder = mesh.renderOrder;
      group.add(out);
      mats.forEach((m) => keep.add(m));
    });
    // Free everything else from the accessory export (body, face, hair)
    vrm.scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry.dispose();
      for (const m of (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as THREE.Material[]) if (!keep.has(m)) m.dispose();
    });
    if (!group.children.length) throw new Error(`No Accessory_* parts in ${url}`);
    return group;
  })();
  p.catch(() => accessoryCache.delete(url));
  accessoryCache.set(url, p);
  return p;
}

// ---------------------------------------------------------------- apply

/** Latest look request per model, so a slow accessory load never overrides a newer choice */
const lookTokens = new WeakMap<VRM, number>();

export function applyLook(vrm: VRM, look: AvatarLook) {
  const head = vrm.humanoid.getRawBoneNode("head");
  if (!head) return;
  const token = (lookTokens.get(vrm) ?? 0) + 1;
  lookTokens.set(vrm, token);
  head.getObjectByName(ADDON_GROUP)?.removeFromParent(); // meshes are shared with the cache: don't dispose
  const hat = look.hat;
  if (!hat) return;
  void loadAccessory(hat.source)
    .then((template) => {
      if (lookTokens.get(vrm) !== token) return; // the look changed while loading
      const group = template.clone();
      group.name = ADDON_GROUP;
      if (hat.fitToHair) {
        // Scale to this hairstyle's width around the head joint, then line its hair top up with the base model's
        let size = hairSize.get(vrm);
        if (!size) hairSize.set(vrm, (size = measureHair(vrm)));
        const s = Math.min(1.3, Math.max(1, size.width / BASE_HAIR.width));
        group.scale.setScalar(s);
        group.position.y = size.top - s * BASE_HAIR.top;
      }
      head.add(group);
    })
    .catch((err) => console.warn("[wardrobe] accessory failed to load:", err));
}

/** Whether something sits high on the head (the camera then leaves a little more room above) */
export const hasHeadwear = (look: AvatarLook) => !!look.hat?.tall || !!look.tallHair;
