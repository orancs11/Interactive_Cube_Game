import { useMemo, useRef, useState } from 'react';
import { GameAudio } from '../engine/index.js';
import { GameCanvas } from './components/GameCanvas.jsx';
import { useEngineStats } from './hooks/useEngineStats.js';
import { useGameConfig } from './hooks/useGameConfig.js';
import { useGameEngine } from './hooks/useGameEngine.js';
import { Phase, useGameFlow } from './hooks/useGameFlow.js';
import { useHotkeys } from './hooks/useHotkeys.js';
import { usePointerPush } from './hooks/usePointerPush.js';
import { AskScreen } from './screens/AskScreen.jsx';
import { BuildScreen } from './screens/BuildScreen.jsx';
import { GateScreen } from './screens/GateScreen.jsx';
import { PlayHud } from './screens/PlayHud.jsx';
import { StatusScreen } from './screens/StatusScreen.jsx';

export function App() {
  const canvasRef = useRef(null);
  const [audio] = useState(() => new GameAudio());

  const { status, config, error: configError } = useGameConfig();
  const engine = useGameEngine(canvasRef, config);
  const stats = useEngineStats(engine);
  const flow = useGameFlow(engine, audio);
  const pointerHandlers = usePointerPush(engine);

  const hotkeys = useMemo(() => ({ r: flow.restart, m: flow.toggleMute }), [flow.restart, flow.toggleMute]);
  useHotkeys(hotkeys, flow.phase === Phase.BUILD || flow.phase === Phase.PLAY);

  return (
    <>
      <GameCanvas canvasRef={canvasRef} pointerHandlers={flow.phase === Phase.PLAY ? pointerHandlers : undefined} />
      <div className="overlay">{renderScreen()}</div>
    </>
  );

  function renderScreen() {
    if (status !== 'ready' || !engine) return <StatusScreen status={status} error={configError} />;
    switch (flow.phase) {
      case Phase.GATE:
        return <GateScreen onEnter={flow.enter} />;
      case Phase.ASK:
        return <AskScreen modes={config.modes} busy={flow.busy} error={flow.error} onCreate={flow.createCubes} />;
      case Phase.BUILD:
        return <BuildScreen stats={stats} />;
      default:
        return <PlayHud stats={stats} muted={flow.muted} onRestart={flow.restart} onToggleMute={flow.toggleMute} />;
    }
  }
}
