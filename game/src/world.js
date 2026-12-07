// world.js — game state, puzzle chain and dialogue for THE CLOCKMAKER'S LAST KEY.
// Elias remembers what the player did: every line below is picked from state,
// never at random, so the NPC visibly reacts to the player's own history.

import { ITEMS } from './config.js';

export const PHASES = ['intro', 'playing', 'ending'];

export function newState() {
  return {
    phase: 'playing',
    // Puzzle flags, in chain order.
    catAwake: false,
    keyFound: false,
    drawerOpen: false,
    crankTaken: false,
    oilApplied: false,
    wound: false,
    ended: false,
    // Clock state: minutes to midnight, and how many turns the player took.
    minutesToMidnight: 42,
    turns: 0,
    // Inventory holds item ids in display order: brass key first, clock oil second.
    inventory: ['oil'],
    selected: null,
    // Dialogue currently shown: { speaker, text }.
    dialogue: {
      speaker: 'Elias',
      text: 'The town clock must be wound before midnight — or the bells never ring again.',
    },
    // Where Elias is standing and what he is doing: 'bench' | 'point' | 'wind'.
    eliasPose: 'bench',
    // Short-lived floating note over a hotspot (e.g. "Locked.").
    toast: null,
    toastUntil: 0,
    // The log Elias keeps of the player's deeds, shown on the ending screen.
    deeds: [],
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) {
    state.inventory.push(id);
    // Canonical strip order: brass key first, clock oil second, crank third.
    const order = ['key', 'oil', 'crank'];
    state.inventory.sort((a, b) => order.indexOf(a) - order.indexOf(b));
  }
}

export function takeItem(state, id) {
  state.inventory = state.inventory.filter((x) => x !== id);
}

function tickClock(state, minutes) {
  state.minutesToMidnight = Math.max(0, state.minutesToMidnight - minutes);
}

function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}

function deed(state, text) {
  state.deeds.push(text);
}

// --- The puzzle chain -------------------------------------------------------

function wakeCat(state) {
  if (state.catAwake) {
    say(state, 'Elias', 'Miso is awake now. She guards the bench — and my last good pencil.');
    return;
  }
  state.catAwake = true;
  state.keyFound = true;
  giveItem(state, 'key');
  tickClock(state, 4);
  state.turns += 1;
  deed(state, 'Woke Miso the cat');
  say(
    state,
    'Elias',
    'Careful — Miso only wakes for the smell of oil. Ah! There is the brass key, under her paw.',
  );
}

function openDrawer(state) {
  if (state.drawerOpen) {
    if (!state.crankTaken) {
      state.crankTaken = true;
      giveItem(state, 'crank');
      tickClock(state, 3);
      state.turns += 1;
      deed(state, 'Took the winding crank from the drawer');
      say(state, 'Elias', 'The crank! It fits the town clock — and only the town clock.');
    } else {
      say(state, 'Elias', 'Empty now, save for dust and one very old receipt.');
    }
    return;
  }
  if (state.selected === 'key' || hasItem(state, 'key')) {
    state.drawerOpen = true;
    takeItem(state, 'key');
    tickClock(state, 3);
    state.turns += 1;
    deed(state, 'Unlocked the key drawer');
    say(state, 'Elias', 'A brass key. This should fit the town clock. Take the crank inside.');
  } else {
    say(state, 'Elias', 'Locked. The drawer keeps my winding crank — and the key is somewhere in this room.');
  }
}

function useOilOnClock(state) {
  if (state.oilApplied) {
    say(state, 'Elias', 'The gears drink the oil and turn smooth as water. Now wind it.');
    return;
  }
  state.oilApplied = true;
  takeItem(state, 'oil');
  tickClock(state, 5);
  state.turns += 1;
  deed(state, 'Oiled the town clock gears');
  say(state, 'Elias', 'One drop frees a hundred gears. Hear them? They remember how to turn.');
}

function windClock(state) {
  if (!state.crankTaken) {
    say(state, 'Elias', 'The winding hole is too stiff for bare hands. My crank is in the drawer.');
    return;
  }
  if (!state.oilApplied) {
    say(state, 'Elias', 'Not yet — the gears are dry. Oil them first, or the crank will snap.');
    return;
  }
  if (state.wound) return;
  state.wound = true;
  state.eliasPose = 'wind';
  tickClock(state, 6);
  state.turns += 1;
  deed(state, 'Wound the town clock');
  say(state, 'Elias', 'One last turn.');
  // The ending lands a beat later so the player sees the hands meet at twelve.
  state.endingAt = (typeof performance !== 'undefined' ? performance.now() : 0) + 2600;
}

function finishEnding(state) {
  state.ended = true;
  state.phase = 'ending';
  state.eliasPose = 'bench';
  say(state, 'Elias', 'The bells ring. The town is safe.');
}

// --- Dialogue: Elias talks about what the player has already done -----------

function talkToElias(state) {
  if (state.ended) {
    say(state, 'Elias', 'Midnight came and went, and the bells rang. Thank you, friend.');
    return;
  }
  if (state.wound) {
    say(state, 'Elias', 'Listen — the gears hold. One last turn was all it needed.');
    return;
  }
  if (state.oilApplied) {
    say(state, 'Elias', 'You oiled her yourself. Now take the crank and wind — gently, gently.');
    return;
  }
  if (state.crankTaken) {
    say(state, 'Elias', 'You found my crank. But the gears are dry as bone — oil them first.');
    return;
  }
  if (state.drawerOpen) {
    say(state, 'Elias', 'The drawer is open. The crank is yours — take it, and be quick.');
    return;
  }
  if (state.catAwake) {
    say(state, 'Elias', 'You woke Miso — she has not moved that fast in years. The key is yours now.');
    return;
  }
  say(state, 'Elias', 'Forty-two minutes to midnight. The key is somewhere in this room — Miso knows where.');
}

function lookOutWindow(state) {
  if (state.ended) {
    say(state, 'Elias', 'Blue night over the rooftops — and every window lit. They heard the bells.');
  } else {
    say(
      state,
      'Elias',
      `Dusk over the rooftops. ${state.minutesToMidnight} minutes left — the town is holding its breath.`,
    );
  }
}

// --- Input routing ----------------------------------------------------------

export function useItemOn(state, itemId, hotspotId) {
  state.selected = null;
  if (itemId === 'key' && hotspotId === 'drawer') return openDrawer(state);
  if (itemId === 'oil' && hotspotId === 'clock') return useOilOnClock(state);
  if (itemId === 'crank' && hotspotId === 'clock') return windClock(state);
  say(state, 'Elias', 'That does not fit there. Try it where it belongs.');
}

export function clickHotspot(state, hotspotId) {
  if (state.phase === 'ending') return;
  if (state.selected) return useItemOn(state, state.selected, hotspotId);
  if (hotspotId === 'cat') return wakeCat(state);
  if (hotspotId === 'drawer') return openDrawer(state);
  if (hotspotId === 'clock') {
    if (state.wound) {
      say(state, 'Elias', 'She ticks. She tocks. She lives.');
    } else if (!state.crankTaken) {
      say(state, 'Elias', 'The town clock — dry gears, stiff hands. My crank is locked in the drawer.');
    } else if (!state.oilApplied) {
      say(state, 'Elias', 'The crank fits, but the gears are dry. Oil them first.');
    } else {
      return windClock(state);
    }
    return;
  }
  if (hotspotId === 'elias') return talkToElias(state);
  if (hotspotId === 'window') return lookOutWindow(state);
}

export function selectItem(state, itemId) {
  state.selected = state.selected === itemId ? null : itemId;
  const item = ITEMS[itemId];
  if (state.selected) say(state, 'You', `${item.name} — ${item.blurb}`);
}

export function update(state, now) {
  if (state.endingAt && now >= state.endingAt && !state.ended) {
    state.endingAt = 0;
    finishEnding(state);
  }
}

export function restart() {
  return newState();
}
