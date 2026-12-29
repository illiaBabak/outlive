import { useRef, useEffect, useCallback } from 'react';

export const usePressedKeys = () => {
  const keys = useRef<Set<string>>(new Set());

  useEffect(() => {
    const keyDown = ({ code }: KeyboardEvent) => {
      console.log('Key', code);
      keys.current.add(code);
    };

    const keyUp = ({ code }: KeyboardEvent) => keys.current.delete(code);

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

  const isPressed = useCallback((key: string) => {
    return keys.current.has(key);
  }, []);

  return isPressed;
};
