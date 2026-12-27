'use client';

import { usePressedKeys } from '@/hooks/usePressedKeys';
import {
  Axis,
  Color3,
  CreateCylinder,
  Engine,
  HemisphericLight,
  MeshBuilder,
  Scene,
  StandardMaterial,
  UniversalCamera,
  Vector3,
} from '@babylonjs/core';
import { useEffect, useRef } from 'react';

const DEFAULT_SPEED = 4;
const GRAVITY = -15;
const JUMP_HEIGHT = 7;
const PLAYER_HEIGHT = 1.3;
const PLAYER_CAMERA_HEIGHT = PLAYER_HEIGHT - 0.1;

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

    const light = new HemisphericLight('light1', new Vector3(0, 1, 0), scene);
    light.intensity = 0.7;

    const player = CreateCylinder(
      'player1',
      { height: PLAYER_HEIGHT, diameter: 0.7, tessellation: 24 },
      scene
    );
    player.position.y = 1;
    player.visibility = 0;

    const camera = new UniversalCamera('camera', new Vector3(0, PLAYER_CAMERA_HEIGHT, 0), scene);
    camera.parent = player;
    camera.attachControl(canvas, true);
    camera.inertia = 0;
    camera.angularSensibility = 500;

    const ground = MeshBuilder.CreateBox('ground1', { width: 10, height: 2, depth: 10 }, scene);

    ground.position.y = -1;

    const groundMat = new StandardMaterial('mat', scene);
    groundMat.diffuseColor = new Color3(0.1, 0.9, 0.3);
    ground.material = groundMat;

    ground.computeWorldMatrix(true);

    const boundingBox = ground.getBoundingInfo().boundingBox;

    const { minimumWorld: min, maximumWorld: max } = boundingBox;

    const standingPlayerY = max.y + PLAYER_HEIGHT / 2;

    let verticalVelocity = 0;

    engine.runRenderLoop(() => {
      if (player && camera && engine) {
        const deltaTime = engine.getDeltaTime() / 1000;

        const forward = camera.getDirection(Axis.Z);
        const right = camera.getDirection(Axis.X);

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
        direction.scaleInPlace(speed * deltaTime);

        player.position.addInPlace(direction);

        const prevPlayerY = player.position.y;

        verticalVelocity += GRAVITY * deltaTime;
        player.position.y += verticalVelocity * deltaTime;

        const isAboveGround =
          player.position.x >= min.x &&
          player.position.x <= max.x &&
          player.position.z >= min.z &&
          player.position.z <= max.z;

        const isLanding =
          isAboveGround && prevPlayerY >= standingPlayerY && player.position.y <= standingPlayerY;

        if (isLanding) {
          player.position.y = standingPlayerY;
          verticalVelocity = 0;
        }

        if (isLanding && isPressed('Space')) {
          verticalVelocity = JUMP_HEIGHT;
        }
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
