const HERO_COUNT = 3;

export function createInitialState() {
  return { screen: 'title', selectedHero: 0, score: 0, level: 0 };
}

export function transition(state, action) {
  switch (action.type) {
    case 'OPEN_SELECT':
      return state.screen === 'title' ? { ...state, screen: 'select' } : state;
    case 'OPEN_HELP':
      return state.screen === 'title' ? { ...state, screen: 'help' } : state;
    case 'OPEN_RANKING':
      return state.screen === 'title' ? { ...state, screen: 'ranking' } : state;
    case 'OPEN_STORY':
      return state.screen === 'title' ? { ...state, screen: 'story' } : state;
    case 'SHOW_LEVEL_INTRO':
      if (state.screen !== 'playing' && state.screen !== 'paused') return state;
      return { ...state, screen: 'intro', level: action.level ?? state.level };
    case 'DISMISS_LEVEL_INTRO':
      return state.screen === 'intro' ? { ...state, screen: 'playing' } : state;
    case 'SELECT_HERO':
      if (state.screen !== 'select' || !Number.isInteger(action.index)) return state;
      if (action.index < 0 || action.index >= HERO_COUNT) return state;
      return { ...state, selectedHero: action.index };
    case 'START_RUN':
      if (state.screen !== 'select') return state;
      return { ...state, screen: 'playing', score: 0, level: 1 };
    case 'PAUSE':
      return state.screen === 'playing' ? { ...state, screen: 'paused' } : state;
    case 'RESUME':
      return state.screen === 'paused' ? { ...state, screen: 'playing' } : state;
    case 'SET_SCORE':
      return { ...state, score: Math.max(0, Math.floor(action.score || 0)) };
    case 'GAME_OVER':
      return { ...state, screen: 'gameover' };
    case 'WIN':
      return { ...state, screen: 'victory' };
    case 'RETURN_TITLE':
      return createInitialState();
    default:
      return state;
  }
}
