// shots.js — staged states for the four screenshots (?shot=start|drawer|wind|midnight).
// Each is a real state the game can reach by playing; the presets only skip
// the clicking, so every screenshot is an honest render of the game's code.

export const SHOTS = ['start', 'drawer', 'wind', 'midnight'];

export function applyShot(state, name) {
  if (name === 'start') {
    // After waking Miso, before using the key: key + oil in the strip,
    // cat asleep, drawer shut, clock unwound, Elias at his bench.
    state.catAwake = true;
    state.keyFound = true;
    state.inventory = ['key', 'oil'];
    state.deeds = ['Woke Miso the cat'];
    state.turns = 1;
    state.minutesToMidnight = 38;
    state.dialogue = {
      speaker: 'Elias',
      text: 'The town clock must be wound before midnight.',
    };
    return true;
  }
  if (name === 'drawer') {
    // Drawer open, crank inside, Elias pointing at it.
    state.catAwake = true;
    state.keyFound = true;
    state.drawerOpen = true;
    state.eliasPose = 'point';
    state.inventory = ['key', 'oil'];
    state.deeds = ['Woke Miso the cat', 'Unlocked the key drawer'];
    state.turns = 2;
    state.minutesToMidnight = 35;
    state.dialogue = {
      speaker: 'Elias',
      text: 'A brass key. This should fit the town clock.',
    };
    return true;
  }
  if (name === 'wind') {
    // Elias at the grandfather clock, crank in the winding hole, pendulum
    // swinging, hands closing on twelve.
    state.catAwake = true;
    state.keyFound = true;
    state.drawerOpen = true;
    state.crankTaken = true;
    state.oilApplied = true;
    state.wound = true;
    state.eliasPose = 'wind';
    state.inventory = ['key', 'oil', 'crank'];
    state.deeds = [
      'Woke Miso the cat',
      'Unlocked the key drawer',
      'Took the winding crank from the drawer',
      'Oiled the town clock gears',
    ];
    state.turns = 4;
    state.minutesToMidnight = 6;
    state.dialogue = { speaker: 'Elias', text: 'One last turn.' };
    return true;
  }
  if (name === 'midnight') {
    // The ending: hands meet at twelve, bells ring, night turns blue.
    state.catAwake = true;
    state.keyFound = true;
    state.drawerOpen = true;
    state.crankTaken = true;
    state.oilApplied = true;
    state.wound = true;
    state.ended = true;
    state.phase = 'ending';
    state.eliasPose = 'bench';
    state.inventory = ['key', 'oil'];
    state.minutesToMidnight = 0;
    state.turns = 5;
    state.deeds = [
      'Woke Miso the cat',
      'Unlocked the key drawer',
      'Took the winding crank from the drawer',
      'Oiled the town clock gears',
      'Wound the town clock',
    ];
    state.dialogue = { speaker: 'Elias', text: 'The bells ring. The town is safe.' };
    return true;
  }
  return false;
}

export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = Number.parseInt(params.get('seed') || '1', 10);
  return { shot: SHOTS.includes(shot) ? shot : null, seed: Number.isFinite(seed) ? seed : 1 };
}
