import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  ACTIVITY_CLIP_MAP,
  CharacterAnimationState,
  REQUIRED_BONE_NAMES,
  TRIANGLE_PASS_DURATION_SEC,
  auditCharacterRig,
  computePropTransferStage,
  computeTrianglePassState,
  lerpJointAngle,
  resolveClipNameForActivity,
  type ActivityType,
} from './characterAnimationLogic';
import { createStudentCharacter } from '../three/CharacterModel';
import { updateCharacterAnimation } from '../three/CharacterAnimator';
import { createSchoolMaterials } from '../three/materials';
import { createProceduralTextures } from '../three/textures';

test('resolveClipNameForActivity maps all requested school activities and states cleanly', () => {
  const expected: Array<[ActivityType, CharacterAnimationState, string]> = [
    ['idle', CharacterAnimationState.IDLE, 'idle'],
    ['greet', CharacterAnimationState.GREET, 'greeting'],
    ['walk', CharacterAnimationState.WALK, 'walking'],
    ['sweep', CharacterAnimationState.SWEEP, 'sweeping'],
    ['help', CharacterAnimationState.HELP, 'helping'],
    ['read', CharacterAnimationState.READ, 'reading'],
    ['share', CharacterAnimationState.SHARE, 'sharing'],
    ['water', CharacterAnimationState.WATER, 'watering'],
    ['clean', CharacterAnimationState.CLEAN, 'cleaning'],
    ['study', CharacterAnimationState.STUDY, 'studying'],
  ];

  for (const [activity, state, clipName] of expected) {
    assert.equal(resolveClipNameForActivity(activity), clipName);
    assert.equal(resolveClipNameForActivity(state), clipName);
    assert.equal(ACTIVITY_CLIP_MAP[activity], clipName);
  }
});

test('lerpJointAngle converges smoothly and monotonically across deltaTime steps', () => {
  const step1 = lerpJointAngle(0, 1, 8, 0.05);
  const step2 = lerpJointAngle(step1, 1, 8, 0.05);
  assert.ok(step1 > 0 && step1 < 1);
  assert.ok(step2 > step1 && step2 < 1);
  assert.equal(lerpJointAngle(0.4, 1, 8, 0), 0.4);
});

test('computePropTransferStage moves smoothly between giver (0) and receiver (1) without gaps', () => {
  assert.equal(computePropTransferStage(0.05).stage, 'restA');
  assert.equal(computePropTransferStage(0.05).blendToB, 0);

  assert.equal(computePropTransferStage(0.25).stage, 'liftingA');
  assert.equal(computePropTransferStage(0.25).blendToB, 0);

  const midTransfer = computePropTransferStage(0.46);
  assert.equal(midTransfer.stage, 'extendingToB');
  assert.ok(midTransfer.blendToB > 0.4 && midTransfer.blendToB < 0.6);

  const held = computePropTransferStage(0.68);
  assert.equal(held.stage, 'heldByB');
  assert.equal(held.blendToB, 1);

  const returning = computePropTransferStage(0.91);
  assert.equal(returning.stage, 'returning');
  assert.ok(returning.blendToB > 0.4 && returning.blendToB < 0.6);
});

test('auditCharacterRig verifies all 20 hierarchical joints and parent-child pivots on StudentRig', () => {
  // Mock minimal canvas support for headless node:test texture creation
  if (typeof document === 'undefined') {
    const noop = () => {};
    const gradientMock = { addColorStop: noop };
    const ctxProxy = new Proxy(
      {
        fillStyle: '',
        strokeStyle: '',
        lineWidth: 1,
        globalAlpha: 1,
        font: '',
        textAlign: 'center',
        createLinearGradient: () => gradientMock,
        createRadialGradient: () => gradientMock,
      },
      {
        get(target, prop) {
          if (prop in target) return (target as Record<PropertyKey, unknown>)[prop];
          return noop;
        },
        set(target, prop, value) {
          (target as Record<PropertyKey, unknown>)[prop] = value;
          return true;
        },
      },
    );
    (globalThis as unknown as Record<string, unknown>).document = {
      createElement: () => ({
        width: 256,
        height: 256,
        getContext: () => ctxProxy,
      }),
    };
  }

  const textures = createProceduralTextures(1);
  const materials = createSchoolMaterials(textures, true);
  const rig = createStudentCharacter(
    {
      id: 'test-student',
      gender: 'girl',
      skinTone: 0xe2af83,
      hairColor: 0x1a1615,
      hairStyle: 'hijab',
      expression: 'happy',
    },
    materials,
  );

  const audit = auditCharacterRig(rig);
  assert.equal(audit.valid, true);
  assert.equal(audit.hasSkeleton, true);
  assert.equal(audit.allGroups, true);
  assert.equal(audit.boneCount, REQUIRED_BONE_NAMES.length);
  assert.equal(REQUIRED_BONE_NAMES.length, 20);
  assert.deepEqual(audit.missingBones, []);

  // Verify every joint is a THREE.Group and arranged in parent-child anatomical hierarchy
  for (const joint of rig.bones) {
    assert.ok(joint instanceof THREE.Group, `${joint.name} must be a THREE.Group`);
  }
  assert.equal(rig.pelvis.parent, rig.root);
  assert.equal(rig.torso.parent, rig.pelvis);
  assert.equal(rig.neck.parent, rig.torso);
  assert.equal(rig.head.parent, rig.neck);
  assert.equal(rig.leftShoulder.parent, rig.torso);
  assert.equal(rig.leftArm.parent, rig.leftShoulder);
  assert.equal(rig.leftForearm.parent, rig.leftArm);
  assert.equal(rig.leftHand.parent, rig.leftForearm);
  assert.equal(rig.rightShoulder.parent, rig.torso);
  assert.equal(rig.rightArm.parent, rig.rightShoulder);
  assert.equal(rig.rightForearm.parent, rig.rightArm);
  assert.equal(rig.rightHand.parent, rig.rightForearm);
  assert.equal(rig.leftHip.parent, rig.pelvis);
  assert.equal(rig.leftLeg.parent, rig.leftHip);
  assert.equal(rig.leftLowerLeg.parent, rig.leftLeg);
  assert.equal(rig.leftFoot.parent, rig.leftLowerLeg);
  assert.equal(rig.rightHip.parent, rig.pelvis);
  assert.equal(rig.rightLeg.parent, rig.rightHip);
  assert.equal(rig.rightLowerLeg.parent, rig.rightLeg);
  assert.equal(rig.rightFoot.parent, rig.rightLowerLeg);

  rig.disposeMaterials();
  materials.dispose();
  textures.dispose();
});

test('createSchoolActivities updates 36 independent procedural controllers smoothly via updateCharacterAnimation', async () => {
  const { createSchoolActivities } = await import('../three/SchoolActivity');
  const textures = createProceduralTextures(1);
  const materials = createSchoolMaterials(textures, true);
  const system = createSchoolActivities(materials);

  const stats = system.getAnimationStats();
  assert.equal(stats.actorCount, 38);
  assert.equal(stats.controllerCount, 38);
  assert.equal(stats.validRigCount, 38);

  const uniqueControllers = new Set(system.actors.map((a) => a.controller));
  assert.equal(uniqueControllers.size, 38, 'Every character must own an independent animation controller');
  assert.ok(system.actors.some((a) => a.id === 'lib-staff'), 'Librarian character must exist');
  assert.ok(system.actors.some((a) => a.id === 'kan-staff'), 'Canteen keeper character must exist');

  const expectedStates = [
    CharacterAnimationState.GREET,
    CharacterAnimationState.WALK,
    CharacterAnimationState.SWEEP,
    CharacterAnimationState.HELP,
    CharacterAnimationState.READ,
    CharacterAnimationState.SHARE,
    CharacterAnimationState.WATER,
    CharacterAnimationState.CLEAN,
    CharacterAnimationState.STUDY,
  ];
  for (const state of expectedStates) {
    assert.ok(stats.activeStates.includes(state), `Expected active state ${state} among school actors`);
  }

  // Verify motion actually changes joint rotations across deltaTime steps
  system.update(0.016, 0.016);
  const sweepActor = system.actors.find((a) => a.state === CharacterAnimationState.SWEEP);
  assert.ok(sweepActor, 'Expected at least one SWEEP actor');
  const initialArmY = sweepActor.rig.rightArm.rotation.y;
  const initialTorsoY = sweepActor.rig.torso.rotation.y;

  system.update(0.25, 0.266);
  system.update(0.25, 0.516);
  assert.ok(
    Math.abs(sweepActor.rig.rightArm.rotation.y - initialArmY) > 0.01 ||
      Math.abs(sweepActor.rig.torso.rotation.y - initialTorsoY) > 0.01,
    'SWEEP actor joints must actively oscillate over time',
  );
  assert.ok(!Number.isNaN(sweepActor.rig.rightHand.position.y));

  // Verify smooth state switching with updateCharacterAnimation
  const firstActor = system.actors[0];
  const originalState = firstActor.controller.state;
  firstActor.controller.setState(CharacterAnimationState.IDLE);
  updateCharacterAnimation(firstActor.controller, 0.12);
  assert.equal(firstActor.controller.state, CharacterAnimationState.IDLE);
  firstActor.controller.setState(originalState);
  updateCharacterAnimation(firstActor.controller, 0.12);
  assert.equal(firstActor.controller.state, originalState);

  system.dispose();
  materials.dispose();
  textures.dispose();
});

test('TAHAP 2 character model supports all 11 hairstyles, 6 expressions, accessories, backpacks, and semantic pivots', () => {
  const textures = createProceduralTextures(1);
  const materials = createSchoolMaterials(textures, true);

  const variations = [
    { id: 'v1', gender: 'boy' as const, hairStyle: 'spiky-tuft' as const, expression: 'excited' as const, faceShape: 'oval' as const, backpackColor: 0x79c9f5, accessory: 'watch' as const, accessoryColor: 0x2563eb },
    { id: 'v2', gender: 'boy' as const, hairStyle: 'curly-mop' as const, expression: 'focused' as const, faceShape: 'round' as const, accessory: 'glasses' as const },
    { id: 'v3', gender: 'boy' as const, hairStyle: 'side-sweep' as const, expression: 'surprised' as const, faceShape: 'chubby' as const, backpackColor: 0xffd66b },
    { id: 'v4', gender: 'girl' as const, hairStyle: 'twin-buns' as const, expression: 'happy' as const, faceShape: 'chubby' as const, accessory: 'hairclip' as const, accessoryColor: 0xff927e },
    { id: 'v5', gender: 'girl' as const, hairStyle: 'braided-tails' as const, expression: 'mild-sad' as const, faceShape: 'oval' as const, backpackColor: 0x8edb87, accessory: 'headband' as const, accessoryColor: 0xffd66b },
    { id: 'v6', gender: 'girl' as const, hairStyle: 'hijab' as const, expression: 'warm-smile' as const, faceShape: 'round' as const, backpackColor: 0xb9a5f5 },
  ];

  for (const v of variations) {
    const rig = createStudentCharacter(
      {
        ...v,
        skinTone: 0xe2af83,
        hairColor: 0x1a1615,
      },
      materials,
    );
    const audit = auditCharacterRig(rig);
    assert.equal(audit.valid, true, `Rig ${v.id} must pass auditCharacterRig`);

    // Semantic pivot aliases must map directly to anatomical joint pivots
    assert.equal(rig.characterRoot, rig.root);
    assert.equal(rig.bodyPivot, rig.pelvis);
    assert.equal(rig.headPivot, rig.head);
    assert.equal(rig.leftUpperArm, rig.leftArm);
    assert.equal(rig.leftElbowPivot, rig.leftForearm);
    assert.equal(rig.rightUpperArm, rig.rightArm);
    assert.equal(rig.rightElbowPivot, rig.rightForearm);
    assert.equal(rig.leftHipPivot, rig.leftHip);
    assert.equal(rig.leftKneePivot, rig.leftLowerLeg);
    assert.equal(rig.rightHipPivot, rig.rightHip);
    assert.equal(rig.rightKneePivot, rig.rightLowerLeg);

    // Independent joint rotations produce valid world matrices without NaN
    rig.leftUpperArm.rotation.x = -0.6;
    rig.leftElbowPivot.rotation.x = -0.8;
    rig.rightHipPivot.rotation.x = -0.5;
    rig.rightKneePivot.rotation.x = 0.7;
    rig.characterRoot.updateMatrixWorld(true);
    const handPos = new THREE.Vector3();
    rig.leftHand.getWorldPosition(handPos);
    assert.ok(Number.isFinite(handPos.x) && Number.isFinite(handPos.y) && Number.isFinite(handPos.z));

    rig.disposeMaterials();
  }

  materials.dispose();
  textures.dispose();
});

test('female students default to skinned long skirt (rok panjang) while female staff keep culottes', () => {
  const textures = createProceduralTextures(1);
  const materials = createSchoolMaterials(textures, true);

  const girlStudent = createStudentCharacter(
    {
      id: 'girl-long-skirt',
      gender: 'girl',
      skinTone: 0xe2af83,
      hairColor: 0x1a1615,
      hairStyle: 'twin-buns',
      expression: 'happy',
    },
    materials,
  );
  const longSkirtMesh = girlStudent.pelvis.getObjectByName('LongSkirtMesh') as THREE.SkinnedMesh | undefined;
  assert.ok(longSkirtMesh && longSkirtMesh.isSkinnedMesh, 'Female student must wear LongSkirtMesh by default');
  assert.equal(longSkirtMesh.skeleton.bones.length, 5);

  const librarian = createStudentCharacter(
    {
      id: 'lib-staff-check',
      role: 'librarian',
      gender: 'girl',
      skinTone: 0xe2af83,
      hairColor: 0x1a1615,
      hairStyle: 'hijab',
      expression: 'warm-smile',
    },
    materials,
  );
  assert.equal(
    librarian.pelvis.getObjectByName('LongSkirtMesh'),
    undefined,
    'Librarian must preserve culotte skirt-pants rather than student LongSkirtMesh',
  );

  const boyStudent = createStudentCharacter(
    {
      id: 'boy-long-pants',
      gender: 'boy',
      skinTone: 0xe2af83,
      hairColor: 0x1a1615,
      hairStyle: 'short-parted',
      expression: 'happy',
    },
    materials,
  );
  assert.ok(
    boyStudent.leftLeg.getObjectByName('LeftLongPantsUpper'),
    'Male student must wear LeftLongPantsUpper by default',
  );
  assert.ok(
    boyStudent.rightLowerLeg.getObjectByName('RightLongPantsLower'),
    'Male student must wear RightLongPantsLower by default',
  );

  girlStudent.disposeMaterials();
  librarian.disposeMaterials();
  boyStudent.disposeMaterials();
  materials.dispose();
  textures.dispose();
});

test('computeTrianglePassState cycles smoothly across all 3 soccer players without gaps', () => {
  assert.equal(TRIANGLE_PASS_DURATION_SEC, 6.0);

  const leg0Start = computeTrianglePassState(0.05);
  assert.equal(leg0Start.fromPlayer, 0);
  assert.equal(leg0Start.toPlayer, 1);
  assert.equal(leg0Start.travelAlpha, 0);
  assert.equal(leg0Start.bounceHeight, 0);

  const leg0Mid = computeTrianglePassState(0.95);
  assert.equal(leg0Mid.fromPlayer, 0);
  assert.equal(leg0Mid.toPlayer, 1);
  assert.ok(leg0Mid.travelAlpha > 0 && leg0Mid.travelAlpha < 1);
  assert.ok(leg0Mid.bounceHeight > 0);

  const leg0End = computeTrianglePassState(1.8);
  assert.equal(leg0End.fromPlayer, 0);
  assert.equal(leg0End.toPlayer, 1);
  assert.equal(leg0End.travelAlpha, 1);
  assert.equal(leg0End.bounceHeight, 0);

  const leg1Mid = computeTrianglePassState(2.9);
  assert.equal(leg1Mid.fromPlayer, 1);
  assert.equal(leg1Mid.toPlayer, 2);
  assert.ok(leg1Mid.travelAlpha > 0 && leg1Mid.travelAlpha < 1);
  assert.ok(leg1Mid.bounceHeight > 0);

  const leg2Mid = computeTrianglePassState(4.9);
  assert.equal(leg2Mid.fromPlayer, 2);
  assert.equal(leg2Mid.toPlayer, 0);
  assert.ok(leg2Mid.travelAlpha > 0 && leg2Mid.travelAlpha < 1);
  assert.ok(leg2Mid.bounceHeight > 0);

  const wrap = computeTrianglePassState(6.05);
  assert.equal(wrap.fromPlayer, 0);
  assert.equal(wrap.toPlayer, 1);
  assert.equal(wrap.travelAlpha, 0);
});
