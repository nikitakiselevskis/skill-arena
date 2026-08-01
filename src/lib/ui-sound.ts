/**
 * Optional UI sound architecture.
 * Sounds are intentionally no-ops until assets and preferences are wired.
 */

export type UiSoundId =
  | "result_reveal"
  | "personal_best"
  | "button_press"
  | "share_success";

export type UiSoundController = {
  /** Whether UI sounds are enabled in user preferences. */
  enabled: boolean;
  /** Play a named UI cue. Safe to call repeatedly; currently a no-op. */
  play: (id: UiSoundId) => void;
  setEnabled: (enabled: boolean) => void;
};

let soundsEnabled = false;

function playUiSound(id: UiSoundId) {
  if (!soundsEnabled) return;
  // Future: map UiSoundId → AudioBuffer / HTMLAudioElement and play with volume gating.
  void id;
}

export function createUiSoundController(): UiSoundController {
  return {
    get enabled() {
      return soundsEnabled;
    },
    play: playUiSound,
    setEnabled(enabled: boolean) {
      soundsEnabled = enabled;
    },
  };
}

const sharedController = createUiSoundController();

/** Hook-ready accessor for result / CTA surfaces. */
export function getUiSoundController() {
  return sharedController;
}
