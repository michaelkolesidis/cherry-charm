/*
 * Copyright (c) Michael Kolesidis <michael.kolesidis@gmail.com>
 * GNU Affero General Public License v3.0
 *
 * ATTENTION! FREE SOFTWARE
 * This website is free software (free as in freedom).
 * If you use any part of this code, you must make your entire project's source code
 * publicly available under the same license. This applies whether you modify the code
 * or use it as it is in your own project. This ensures that all modifications and
 * derivative works remain free software, so that everyone can benefit.
 * If you are not willing to comply with these terms, you must refrain from using any part of this code.
 *
 * For full license terms and conditions, you can read the AGPL-3.0 here:
 * https://www.gnu.org/licenses/agpl-3.0.html
 */

import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { Fruit } from '../utils/enums';

const BET_TIERS = [1, 5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 200, 500];
const SOUND_STORAGE_KEY = 'cherryCharmSoundOn';

const readStoredSoundPreference = (): boolean => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const storedValue = window.localStorage.getItem(SOUND_STORAGE_KEY);
      return storedValue === null ? true : storedValue === 'true';
    }
  } catch {
    // Fallback when localStorage is restricted (e.g. private mode or sandboxed iframe)
  }
  return true;
};

const writeStoredSoundPreference = (value: boolean): void => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(SOUND_STORAGE_KEY, String(value));
    }
  } catch {
    // Gracefully handle storage quota or security errors
  }
};

type State = {
  isMobile: boolean;
  setIsMobile: (value: boolean) => void;
  modal: boolean;
  setModal: (isOpen: boolean) => void;
  soundOn: boolean;
  setSoundOn: (isSoundOn: boolean) => void;
  toggleSound: () => void;
  coins: number;
  updateCoins: (amount: number) => void;
  fruit0: Fruit | '';
  setFruit0: (fr: Fruit | '') => void;
  fruit1: Fruit | '';
  setFruit1: (fr: Fruit | '') => void;
  fruit2: Fruit | '';
  setFruit2: (fr: Fruit | '') => void;
  showBars: boolean;
  toggleBars: () => void;
  bet: number;
  appliedBet: number;
  updateBet: (direction: number) => void;
  validateBet: () => void;
  win: number;
  setWin: (amount: number) => void;
  spins: number;
  addSpin: () => void;
  startTime: number;
  endTime: number;
  phase: 'idle' | 'spinning';
  start: (betAtLaunch: number) => void;
  end: () => void;
  reelSuspense: boolean;
  setReelSuspense: (isSuspenseActive: boolean) => void;
  firstTime: boolean;
  setFirstTime: (isFirstTime: boolean) => void;
};

const useGame = create<State>()(
  subscribeWithSelector((set) => ({
    isMobile: window.innerWidth < 768,
    setIsMobile: (value: boolean) => set(() => ({ isMobile: value })),
    modal: false,
    setModal: (isOpen: boolean) => set({ modal: isOpen }),
    soundOn: readStoredSoundPreference(),
    setSoundOn: (isSoundOn: boolean) => {
      writeStoredSoundPreference(isSoundOn);
      set({ soundOn: isSoundOn });
    },
    toggleSound: () => {
      set((state) => {
        const nextSoundOn = !state.soundOn;
        writeStoredSoundPreference(nextSoundOn);
        return { soundOn: nextSoundOn };
      });
    },

    /**
     * Coins: Just updates the value.
     * Snap-down logic removed from here to prevent bet resetting mid-spin.
     */
    coins: 1000,
    updateCoins: (amount: number) => {
      set((state) => ({ coins: state.coins + amount }));
    },

    fruit0: '',
    setFruit0: (fr: Fruit | '') => set({ fruit0: fr }),
    fruit1: '',
    setFruit1: (fr: Fruit | '') => set({ fruit1: fr }),
    fruit2: '',
    setFruit2: (fr: Fruit | '') => set({ fruit2: fr }),
    showBars: false,
    toggleBars: () => set((state) => ({ showBars: !state.showBars })),

    /**
     * Bet Logic
     */
    bet: 1,
    appliedBet: 1,
    updateBet: (direction: number) => {
      set((state) => {
        const currentIndex = BET_TIERS.indexOf(state.bet);
        const nextIndex = currentIndex + direction;
        if (nextIndex < 0 || nextIndex >= BET_TIERS.length) return {};
        const newBet = BET_TIERS[nextIndex];
        if (newBet > state.coins && direction > 0) return {};
        return { bet: newBet };
      });
    },

    /**
     * Validate Bet: Called only when the round ends to check
     * if the player can still afford their current bet tier.
     */
    validateBet: () => {
      set((state) => {
        if (state.bet > state.coins) {
          const affordableTiers = BET_TIERS.filter((t) => t <= state.coins);
          const currentBet =
            affordableTiers.length > 0
              ? affordableTiers[affordableTiers.length - 1]
              : BET_TIERS[0];
          return { bet: currentBet };
        }
        return {};
      });
    },

    win: 0,
    setWin: (amount: number) => set({ win: amount }),
    spins: 0,
    addSpin: () => set((state) => ({ spins: state.spins + 1 })),
    startTime: 0,
    endTime: 0,
    phase: 'idle',
    start: (betAtLaunch: number) => {
      set((state) => {
        if (state.phase === 'idle') {
          return {
            phase: 'spinning',
            reelSuspense: false,
            startTime: Date.now(),
            appliedBet: betAtLaunch,
          };
        }
        return {};
      });
    },
    end: () => {
      set((state) => {
        if (state.phase === 'spinning') {
          return {
            phase: 'idle',
            reelSuspense: false,
            endTime: Date.now(),
          };
        }
        return {};
      });
    },
    reelSuspense: false,
    setReelSuspense: (isSuspenseActive: boolean) =>
      set({ reelSuspense: isSuspenseActive }),
    firstTime: true,
    setFirstTime: (isFirstTime: boolean) => set({ firstTime: isFirstTime }),
  })),
);

export default useGame;
