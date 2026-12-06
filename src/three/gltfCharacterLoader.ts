import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import {
  createStudentCharacter,
  type StudentAppearance,
  type StudentRig,
} from './CharacterModel';
import type { SchoolMaterials } from './materials';

export interface LoadedCharacterResult {
  group: THREE.Group;
  mixer?: THREE.AnimationMixer;
  clips?: THREE.AnimationClip[];
  rig?: StudentRig;
  isExternalGltf: boolean;
}

/**
 * Loads an external rigged GLB/GLTF character if a URL is supplied;
 * otherwise cleanly constructs our semi-realistic articulated Indonesian SD student model.
 */
export async function loadCharacterOrFallback(
  appearance: StudentAppearance,
  materials: SchoolMaterials,
  gltfUrl?: string,
): Promise<LoadedCharacterResult> {
  if (!gltfUrl) {
    const rig = createStudentCharacter(appearance, materials);
    return {
      group: rig.root,
      rig,
      isExternalGltf: false,
    };
  }

  try {
    const loader = new GLTFLoader();
    const gltf = await loader.loadAsync(gltfUrl);
    const model = gltf.scene;
    model.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    const mixer = gltf.animations.length > 0 ? new THREE.AnimationMixer(model) : undefined;
    if (mixer && gltf.animations[0]) {
      mixer.clipAction(gltf.animations[0]).play();
    }

    return {
      group: model,
      mixer,
      clips: gltf.animations,
      isExternalGltf: true,
    };
  } catch {
    const rig = createStudentCharacter(appearance, materials);
    return {
      group: rig.root,
      rig,
      isExternalGltf: false,
    };
  }
}
