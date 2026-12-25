'use client';

import {
  CreateCylinder,
  CreateGround,
  Engine,
  FreeCamera,
  HemisphericLight,
  Mesh,
  Scene,
  Vector3,
} from '@babylonjs/core';
import { useEffect, useRef } from 'react';

const SPEED = 0.04;

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<Engine | null>(null);
  const sceneRef = useRef<Scene | null>(null);
  const cameraRef = useRef<FreeCamera | null>(null);
  const lightRef = useRef<HemisphericLight | null>(null);
  const playerRef = useRef<Mesh | null>(null);

  const keys = useRef(new Set());

  useEffect(() => {
    if (engineRef.current || sceneRef.current) return;

    engineRef.current = new Engine(canvasRef.current);
    sceneRef.current = new Scene(engineRef.current);

    cameraRef.current = new FreeCamera('camera1', new Vector3(0, 5, -10), sceneRef.current);
    cameraRef.current.setTarget(Vector3.Zero());
    cameraRef.current.attachControl(canvasRef.current, true);

    lightRef.current = new HemisphericLight('light1', new Vector3(0, 1, 0), sceneRef.current);

    lightRef.current.intensity = 0.7;

    playerRef.current = CreateCylinder(
      'player1',
      { height: 1.3, diameter: 0.7, tessellation: 24 },
      sceneRef.current
    );

    playerRef.current.position.y = 1;

    CreateGround('ground1', { width: 6, height: 6, subdivisions: 2 }, sceneRef.current);

    engineRef.current.runRenderLoop(() => {
      if (playerRef.current) {
        if (keys.current.has('KeyA')) playerRef.current.position.x -= SPEED;

        if (keys.current.has('KeyD')) playerRef.current.position.x += SPEED;

        if (keys.current.has('KeyW')) playerRef.current.position.z += SPEED;

        if (keys.current.has('KeyS')) playerRef.current.position.z -= SPEED;
      }

      sceneRef.current?.render();
    });
  }, []);

  useEffect(() => {
    const keyDown = ({ code }: KeyboardEvent) => {
      keys.current.add(code);
    };

    const keyUp = ({ code }: KeyboardEvent) => {
      keys.current.delete(code);
    };

    const clearKeys = () => keys.current.clear();

    window.addEventListener('keydown', keyDown);
    window.addEventListener('keyup', keyUp);
    window.addEventListener('blur', clearKeys);

    return () => {
      window.removeEventListener('keydown', keyDown);
      window.removeEventListener('keyup', keyUp);
      window.removeEventListener('blur', clearKeys);
    };
  }, []);

  return (
    <div className="w-full min-h-screen">
      <canvas className="w-full h-full" ref={canvasRef} />
    </div>
  );
}
