'use client';

import { usePressedKeys } from '@/hooks/usePressedKeys';
import {
  Axis,
  Color3,
  CreateCylinder,
  CreateGround,
  Engine,
  HemisphericLight,
  Mesh,
  Scene,
  StandardMaterial,
  UniversalCamera,
  Vector3,
} from '@babylonjs/core';
import { useEffect, useRef } from 'react';

const DEFAULT_SPEED = 0.04;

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
      { height: 1.3, diameter: 0.7, tessellation: 24 },
      scene.current
    );
    player.current.position.y = 1;
    player.current.visibility = 0;

    const ground = CreateGround(
      'ground1',
      { width: 12, height: 12, subdivisions: 2 },
      scene.current
    );

    const groundMat = new StandardMaterial('mat', scene.current);
    groundMat.diffuseColor = new Color3(0.1, 0.9, 0.3);
    ground.material = groundMat;

    camera.current = new UniversalCamera('camera', new Vector3(0, 1.7, 0), scene.current);
    camera.current.parent = player.current;
    camera.current.attachControl(canvas.current, true);
    camera.current.inertia = 0;
    camera.current.angularSensibility = 500;

    engine.current.runRenderLoop(() => {
      if (player.current && camera.current) {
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
        direction.scaleInPlace(speed);

        player.current.position.addInPlace(direction);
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
