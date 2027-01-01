'use client';

import { usePressedKeys } from '@/hooks/usePressedKeys';
import {
  Axis,
  Color3,
  CreateCylinder,
  Engine,
  HavokPlugin,
  HemisphericLight,
  Matrix,
  Mesh,
  MeshBuilder,
  PhysicsAggregate,
  PhysicsCharacterController,
  PhysicsShapeConvexHull,
  PhysicsShapeType,
  Ray,
  Scene,
  StandardMaterial,
  TransformNode,
  UniversalCamera,
  Vector3,
} from '@babylonjs/core';
import HavokPhysics from '@babylonjs/havok';
import { useEffect, useRef } from 'react';

const DEFAULT_SPEED = 4;
const GRAVITY = -15;
const JUMP_HEIGHT = 8;
const PLAYER_HEIGHT = 1.3;
const PLAYER_DIAMETER = 0.7;
const PLAYER_HEAD_HEIGHT = PLAYER_HEIGHT / 2 - 0.35;
const PLAYER_HEAD_HEIGHT_CROUCHING = PLAYER_HEIGHT / 4 - 0.35;
const CROUCH_OFFSET = -PLAYER_HEIGHT / 4;
const DEBUG_COLLIDER = true;
const FPS_LOCK_FOR_PHYSIC = 1 / 60; // 60 fps for physic, not for render

const playerSize = { height: PLAYER_HEIGHT, diameter: PLAYER_DIAMETER, tessellation: 24 };

const renderMap = (scene: Scene) => {
  const ground = MeshBuilder.CreateBox('ground1', { width: 16, height: 2, depth: 16 }, scene);
  ground.position.y = -1;

  const groundMat = new StandardMaterial('mat', scene);
  groundMat.diffuseColor = new Color3(0.1, 0.9, 0.3);
  ground.material = groundMat;

  const testBox1 = MeshBuilder.CreateBox('box1', { height: 2, width: 2, depth: 2 }, scene);
  testBox1.position.set(4, 1, 4);

  const testBox2 = MeshBuilder.CreateBox('box2', { height: 2, width: 2, depth: 2 }, scene);
  testBox2.position.set(-3, 2.2, -3);

  for (const mesh of [ground, testBox1, testBox2]) {
    mesh.checkCollisions = true;
    mesh.computeWorldMatrix(true);
    new PhysicsAggregate(mesh, PhysicsShapeType.BOX, { mass: 0 }, scene);
  }
};

const setLight = (scene: Scene) => {
  const light = new HemisphericLight('light1', new Vector3(0, 1, 0), scene);
  light.intensity = 0.7;
};

const renderDebugHull = (player: Mesh, scene: Scene) => {
  const debug = player.clone('debugHull', player, true);
  debug.position.setAll(0);
  debug.scaling.setAll(1);
  debug.visibility = 1;
  debug.isPickable = false;

  const material = new StandardMaterial('debugMaterial', scene);
  material.wireframe = true;
  material.emissiveColor = new Color3(0, 1, 0);
  material.disableLighting = true;
  debug.material = material;
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isPressed = usePressedKeys();

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const lockPointer = () => {
      if (document.pointerLockElement !== canvas)
        canvas.requestPointerLock().catch(() => console.error('Something went wrong with canvas'));
    };
    canvas.addEventListener('pointerdown', lockPointer);

    const engine = new Engine(canvas, false, {
      deterministicLockstep: true,
      timeStep: FPS_LOCK_FOR_PHYSIC,
      lockstepMaxSteps: 4,
    });
    const scene = new Scene(engine);

    let disposed = false;
    let disposePhysics: (() => void) | undefined;

    const init = async () => {
      const havok = await HavokPhysics();

      if (disposed) return;

      scene.enablePhysics(new Vector3(0, GRAVITY, 0), new HavokPlugin(true, havok));

      setLight(scene);
      renderMap(scene);

      const root = new TransformNode('playerRoot', scene);
      root.position.y = 2;

      const player = CreateCylinder('player1', playerSize, scene);
      player.parent = root;
      player.visibility = 0.2;
      player.showBoundingBox = true;

      const spaceToCheckPossibleCrouch = MeshBuilder.CreateBox(
        'spaceToCheck',
        {
          width: PLAYER_DIAMETER,
          depth: PLAYER_DIAMETER,
          height: PLAYER_DIAMETER / 2,
        },
        scene
      );

      spaceToCheckPossibleCrouch.parent = root;
      spaceToCheckPossibleCrouch.position.y = PLAYER_HEIGHT / 2 - PLAYER_DIAMETER / 4;

      const t = new StandardMaterial('t', scene);
      t.diffuseColor = new Color3(0.9, 1, 0);
      spaceToCheckPossibleCrouch.material = t;

      const shape = new PhysicsShapeConvexHull(player, scene);

      const crouchingMesh = CreateCylinder(
        'crouchingSource',
        { ...playerSize, height: PLAYER_HEIGHT / 2 },
        scene
      );
      crouchingMesh.bakeTransformIntoVertices(Matrix.Translation(0, CROUCH_OFFSET, 0));
      const crouchingShape = new PhysicsShapeConvexHull(crouchingMesh, scene);
      crouchingMesh.dispose();

      const controller = new PhysicsCharacterController(root.position, { shape }, scene);
      controller.footOffset = PLAYER_HEIGHT / 2;
      controller.keepDistance = 0.01;
      controller.keepContactTolerance = 0.01;

      disposePhysics = () => {
        controller.dispose();
        crouchingShape.dispose();
        shape.dispose();
      };

      if (DEBUG_COLLIDER) renderDebugHull(player, scene);

      const headNode = new TransformNode('playerplayer', scene);
      headNode.parent = root;
      headNode.position.y = PLAYER_HEAD_HEIGHT;

      const firstPersonViewCamera = new UniversalCamera('camera', new Vector3(3, 0, 0), scene);
      firstPersonViewCamera.parent = headNode;
      firstPersonViewCamera.attachControl(canvas, true);
      firstPersonViewCamera.inertia = 0;
      firstPersonViewCamera.angularSensibility = 500;
      firstPersonViewCamera.minZ = 0.01;

      const groundRay = new Ray(root.position.clone(), Vector3.Down(), PLAYER_HEIGHT / 2 + 0.05);

      let verticalVelocity = 0;
      let isGrounded = false;

      engine.runRenderLoop(() => {
        const deltaTime = Math.min(engine.getDeltaTime() / 1000, 0.05);

        const forward = firstPersonViewCamera.getDirection(Axis.Z);
        const right = firstPersonViewCamera.getDirection(Axis.X);

        forward.y = 0;
        right.y = 0;
        forward.normalize();
        right.normalize();

        const direction = Vector3.Zero();
        let speed = DEFAULT_SPEED;

        if (isPressed('ShiftLeft')) speed *= 2;
        if (isPressed('KeyA')) direction.subtractInPlace(right);
        if (isPressed('KeyD')) direction.addInPlace(right);
        if (isPressed('KeyW')) direction.addInPlace(forward);
        if (isPressed('KeyS')) direction.subtractInPlace(forward);

        direction.normalize();

        if (!isGrounded) {
          verticalVelocity += GRAVITY * deltaTime;
        }

        const movement = new Vector3(
          direction.x * speed * deltaTime,
          verticalVelocity * deltaTime,
          direction.z * speed * deltaTime
        );

        controller.moveWithCollisions(movement);
        root.position.copyFrom(controller.getPosition());

        groundRay.origin.copyFrom(root.position);

        const pickingInfo = scene.pickWithRay(groundRay, (mesh) => mesh.checkCollisions);

        isGrounded = pickingInfo?.hit === true && verticalVelocity <= 0;

        if (isGrounded) verticalVelocity = 0;

        if (isPressed('Space') && isGrounded) verticalVelocity = JUMP_HEIGHT;

        const isAvailableToStandUp = scene.meshes.some(
          (mesh) =>
            mesh !== spaceToCheckPossibleCrouch &&
            mesh.checkCollisions &&
            mesh.intersectsMesh(spaceToCheckPossibleCrouch, true)
        );

        const crouching =
          isPressed('CapsLock') || (isAvailableToStandUp && player.scaling.y === 0.5);

        const nextShape = crouching ? crouchingShape : shape;

        if (controller.shape !== nextShape) controller.shape = nextShape;

        player.scaling.y = crouching ? 0.5 : 1;
        player.position.y = crouching ? CROUCH_OFFSET : 0;
        firstPersonViewCamera.position.y = crouching
          ? PLAYER_HEAD_HEIGHT_CROUCHING
          : PLAYER_HEAD_HEIGHT;

        scene.render();
      });
    };

    init().catch(() => console.error('Failed to initalize babylon.js core'));

    return () => {
      disposed = true;
      canvas.removeEventListener('pointerdown', lockPointer);
      engine.stopRenderLoop();
      disposePhysics?.();
      scene.dispose();
      engine.dispose();
    };
  }, [isPressed]);

  return (
    <div className="w-full min-h-screen">
      <canvas className="w-full h-full" ref={canvasRef} />
    </div>
  );
}
