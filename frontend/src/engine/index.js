// The engine's public surface. The React layer imports only from here.
export { GameEngine, EngineState } from './GameEngine.js';
export { GameAudio } from './audio/GameAudio.js';
export { measureCell } from './render/CellMetrics.js';
export { buildTitle, renderTitleLines } from './title/titleArt.js';
