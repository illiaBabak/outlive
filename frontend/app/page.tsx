'use client';

import { usePressedKeys } from '@/hooks/usePressedKeys';
import {
  Axis,
  Color3,
  CreateCylinder,
  Engine,
  HemisphericLight,
  Mesh,
  MeshBuilder,
  Ray,
  Scene,
  StandardMaterial,
  TransformNode,
  UniversalCamera,
  Vector3,
} from '@babylonjs/core';
import { useEffect, useRef } from 'react';

const DEFAULT_SPEED = 4;
const GRAVITY = -11;
const JUMP_HEIGHT = 7;
const PLAYER_HEIGHT = 1.3;
const PLAYER_DIAMETER = 0.7;
const PLAYER_HEAD_HEIGHT = PLAYER_HEIGHT / 2 - 0.35;
const PLAYER_HEAD_HEIGHT_CROUCHING = PLAYER_HEIGHT / 4 - 0.35;

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const isPressed = usePressedKeys();

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    canvas.addEventListener('pointerdown', async () => {
      if (document.pointerLockElement !== canvas) await canvas.requestPointerLock();
    });

    const engine = new Engine(canvas);
    const scene = new Scene(engine);

    scene.collisionsEnabled = true;

    const light = new HemisphericLight('light1', new Vector3(0, 1, 0), scene);
    light.intensity = 0.7;

    const player = new Mesh('player1', scene);
    player.position.y = 2;
    player.ellipsoid = new Vector3(PLAYER_DIAMETER / 2, PLAYER_HEIGHT / 2, PLAYER_DIAMETER / 2);

    const body = CreateCylinder(
      'body1',
      {
        height: PLAYER_HEIGHT,
        diameter: PLAYER_DIAMETER,
        tessellation: 24,
      },
      scene
    );
    body.parent = player;
    body.visibility = 1;

    const headNode = new TransformNode('playerplayer', scene);
    headNode.parent = player;
    headNode.position.y = PLAYER_HEAD_HEIGHT;

    const firstPersonViewCamera = new UniversalCamera('camera', new Vector3(0, 0, 0), scene);
    firstPersonViewCamera.parent = headNode;
    firstPersonViewCamera.attachControl(canvas, true);
    firstPersonViewCamera.inertia = 0;
    firstPersonViewCamera.angularSensibility = 500;

    const ground = MeshBuilder.CreateBox('ground1', { width: 16, height: 2, depth: 16 }, scene);
    ground.checkCollisions = true;
    ground.position.y = -1;

    const groundMat = new StandardMaterial('mat', scene);
    groundMat.diffuseColor = new Color3(0.1, 0.9, 0.3);
    ground.material = groundMat;

    ground.computeWorldMatrix(true);

    const testBox1 = MeshBuilder.CreateBox('box1', { height: 2, width: 2, depth: 2 }, scene);
    testBox1.position.y = 1;
    testBox1.position.x = 4;
    testBox1.position.z = 4;
    testBox1.checkCollisions = true;

    const testBox2 = MeshBuilder.CreateBox('box2', { height: 2, width: 2, depth: 2 }, scene);
    testBox2.position.y = 2.5;
    testBox2.position.x = -3;
    testBox2.position.z = -3;
    testBox2.checkCollisions = true;

    const groundRay = new Ray(player.position.clone(), Vector3.Down(), PLAYER_HEIGHT / 2 + 0.05);

    let verticalVelocity = 0;

    engine.runRenderLoop(() => {
      const deltaTime = engine.getDeltaTime() / 1000;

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

      verticalVelocity += GRAVITY * deltaTime;

      const movement = new Vector3(
        direction.x * speed * deltaTime,
        verticalVelocity * deltaTime,
        direction.z * speed * deltaTime
      );

      player.moveWithCollisions(movement);

      groundRay.origin.copyFrom(player.position);

      const pickingInfo = scene.pickWithRay(
        groundRay,
        (mesh) => mesh !== player && mesh.checkCollisions
      );

      const isGrounded = pickingInfo?.hit === true && verticalVelocity <= 0;

      if (isGrounded) verticalVelocity = 0;

      if (isPressed('Space') && isGrounded) verticalVelocity = JUMP_HEIGHT;

      if (isPressed('CapsLock')) {
        body.scaling.y = 0.5;
        firstPersonViewCamera.position.y = PLAYER_HEAD_HEIGHT_CROUCHING;
      } else {
        body.scaling.y = 1;
        firstPersonViewCamera.position.y = PLAYER_HEAD_HEIGHT;
      }

      scene.render();
    });
  }, [isPressed]);

  return (
    <div className="w-full min-h-screen">
      <canvas className="w-full h-full" ref={canvasRef} />
    </div>
  );
}
