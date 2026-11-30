import { Canvas } from '@react-three/fiber';
import { useEffect } from 'react';
import Interface from './interface/Interface';
import Game from './Game';
import useGame from './stores/store';

const App = () => {
  const { isMobile } = useGame((state) => state);

  useEffect(() => {
    document.documentElement.style.setProperty(
      '--app-background-image',
      "url('images/background.png')",
    );
  }, []);

  return (
    <>
      <Interface />
      <div id="overlay"></div>
      <Canvas
        dpr={[1, 2]}
        camera={{ fov: 75, position: [0, 0, isMobile ? 40 : 30] }}
        gl={{ alpha: true }}
        style={{ background: 'transparent' }}
      >
        <Game />
      </Canvas>
    </>
  );
};

export default App;
