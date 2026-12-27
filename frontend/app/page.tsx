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
  Scene,
  StandardMaterial,
  UniversalCamera,
  Vector3,
} from '@babylonjs/core';
import { useEffect, useRef } from 'react';

const DEFAULT_SPEED = 4;
const GRAVITY = -15;
const PLAYER_HEIGHT = 1.3;
const PLAYER_CAMERA_HEIGHT = PLAYER_HEIGHT - 0.1;

export default function App() {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const engine = useRef<Engine | null>(null);
  const scene = useRef<Scene | null>(null);
  const camera = useRef<UniversalCamera | null>(null);
  const light = useRef<HemisphericLight | null>(null);
  const player = useRef<Mesh | null>(null);

  const isPressed = usePressedKeys();

  useEffect(() => {
    if (engine.current || scene.current) return;

    canvas.current?.addEventListener('pointerdown', async () => {
      if (document.pointerLockElement !== canvas.current)
        await canvas.current?.requestPointerLock();
    });

    engine.current = new Engine(canvas.current);
    scene.current = new Scene(engine.current);

    light.current = new HemisphericLight('light1', new Vector3(0, 1, 0), scene.current);
    light.current.intensity = 0.7;

    player.current = CreateCylinder(
      'player1',
      { height: PLAYER_HEIGHT, diameter: 0.7, tessellation: 24 },
      scene.current
    );
    player.current.position.y = 1;
    player.current.visibility = 0;

    camera.current = new UniversalCamera(
      'camera',
      new Vector3(0, PLAYER_CAMERA_HEIGHT, 0),
      scene.current
    );
    camera.current.parent = player.current;
    camera.current.attachControl(canvas.current, true);
    camera.current.inertia = 0;
    camera.current.angularSensibility = 500;

    const ground = MeshBuilder.CreateBox(
      'ground1',
      { width: 10, height: 2, depth: 10 },
      scene.current
    );

    ground.position.y = -1;

    const groundMat = new StandardMaterial('mat', scene.current);
    groundMat.diffuseColor = new Color3(0.1, 0.9, 0.3);
    ground.material = groundMat;

    ground.computeWorldMatrix(true);

    const boundingBox = ground.getBoundingInfo().boundingBox;

    const min = boundingBox.minimumWorld;
    const max = boundingBox.maximumWorld;

    const standingPlayerY = max.y + PLAYER_HEIGHT / 2;

    let verticalVelocity = 0;

    engine.current.runRenderLoop(() => {
      if (player.current && camera.current && engine.current) {
        const deltaTime = engine.current.getDeltaTime() / 1000;

        const forward = camera.current.getDirection(Axis.Z);
        const right = camera.current.getDirection(Axis.X);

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

        player.current.position.addInPlace(direction);

        const prevPlayerY = player.current.position.y;

        verticalVelocity += GRAVITY * deltaTime;
        player.current.position.y += verticalVelocity * deltaTime;

        const isAboveGround =
          player.current.position.x >= min.x &&
          player.current.position.x <= max.x &&
          player.current.position.z >= min.z &&
          player.current.position.z <= max.z;

        const isLanding =
          isAboveGround &&
          prevPlayerY >= standingPlayerY &&
          player.current.position.y <= standingPlayerY;
        console.log(prevPlayerY, standingPlayerY, prevPlayerY >= standingPlayerY);
        if (isLanding) {
          player.current.position.y = standingPlayerY;
          verticalVelocity = 0;
        }
      }

      scene.current?.render();
    });
  }, [isPressed]);

  return (
    <div className="w-full min-h-screen">
      <canvas className="w-full h-full" ref={canvas} />
    </div>
  );
}
