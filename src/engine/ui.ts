import { $_, Platform } from '@aegis-framework/artemis';

import type Component from '../lib/Component';
import { FancyError } from '../lib/FancyError';
import type { VisualNovelEngine } from '../lib/types/Monogatari';

const ORIENTATION_WARNING = 'orientation-warning';

/**
 * The pending auto-play timeout of each engine. The `_auto_play_timer` global
 * holds the tick function (games check it to know auto-play is on), so the
 * timeout id that stops it lives here.
 */
const AUTO_PLAY_TIMEOUTS = new WeakMap<object, ReturnType<typeof setTimeout>>();

// ============================================================================
// Alert Management
// ============================================================================

export const showAlert = (engine: VisualNovelEngine, id: string, options: Record<string, unknown>): void => {
  // The engine defines its components when the game sets up. An alert asked
  // for earlier (from js/options.js or js/script.js) shows as soon as they are.
  if (typeof window.customElements.get('alert-modal') === 'undefined') {
    void window.customElements.whenDefined('alert-modal').then(() => {
      showAlert(engine, id, options);
    });

    return;
  }

  const alert = document.createElement('alert-modal') as HTMLElement & { setProps: (options: Record<string, unknown>) => void };

  alert.setAttribute('data-alert-id', id);
  alert.setProps(options);

  engine.element().prepend(alert);
};

export const dismissAlert = (engine: VisualNovelEngine, id: string | null = null): void => {
  if (typeof id === 'string') {
    engine.element().find(`alert-modal[data-alert-id="${id}"]`).remove();
  } else {
    engine.element().find('alert-modal').remove();
  }
};

/**
 * Show the message asking the player to rotate their device when the
 * Orientation setting asks for one the device isn't held in, and remove it
 * when the device is turned. The player can also close it with its button and
 * keep playing, for example when their device's rotation is locked.
 */
export const updateOrientationWarning = (engine: VisualNovelEngine): void => {
  const orientation = engine.setting('Orientation');

  if (orientation === 'any' || !Platform.mobile()) {
    return;
  }

  dismissAlert(engine, ORIENTATION_WARNING);

  if (Platform.orientation !== orientation) {
    showAlert(engine, ORIENTATION_WARNING, {
      message: 'OrientationWarning',
      actions: [
        {
          label: 'OK',
          listener: 'dismiss-alert',
        },
      ],
    });
  }
};

/**
 * Check the orientation again each time the device is turned.
 */
export const watchOrientation = (engine: VisualNovelEngine): void => {
  if (engine.setting('Orientation') === 'any' || !Platform.mobile()) {
    return;
  }

  window.matchMedia('(orientation: portrait)').addEventListener('change', () => {
    updateOrientationWarning(engine);
  });
};

// ============================================================================
// Ambient Audio
// ============================================================================

export const hideAllowPlayback = (engine: VisualNovelEngine): void => {
  engine.element().find('[data-ui="broadcast"][data-content="allow-playback"]').remove();
};

/**
 * Show the message that asks the player to allow audio, which the browser
 * holds back until the player interacts with the page.
 */
export const showAllowPlayback = (engine: VisualNovelEngine, allow: () => void = () => {}): void => {
  const selector = '[data-ui="broadcast"][data-content="allow-playback"]';

  if (engine.element().find(selector).exists()) {
    return;
  }

  engine.element().prepend(`
    <div data-ui="broadcast" data-content="allow-playback">
      <p data-string="AllowPlayback">${engine.string('AllowPlayback')}.</p>
    </div>
  `);

  engine.element().find(selector).get(0)?.addEventListener('click', () => {
    hideAllowPlayback(engine);
    allow();
  }, { once: true });
};

export const playAmbient = (engine: VisualNovelEngine): void => {
  // Check if a menu music was defined
  if (engine.setting('MainScreenMusic') !== '' && engine.ambientPlayer) {
    const mainScreenMusic = engine.setting('MainScreenMusic') as string;
    const assetsPath = engine.setting('AssetsPath') as { root: string; music: string };
    const volumePref = engine.preference('Volume') as { Music: number | string };

    // Make the ambient player loop
    engine.ambientPlayer.loop = true;

    let ambientVolume = volumePref.Music;

    if (typeof ambientVolume === 'string') {
      ambientVolume = parseFloat(ambientVolume);
    }

    engine.ambientPlayer.volume = ambientVolume;

    // Check if the music was defined in the music assets object
    const musicAsset = engine.asset('music', mainScreenMusic) as string | undefined;

    if (typeof musicAsset === 'undefined') {
      const musicAssets = engine.assets('music') as Record<string, unknown> | undefined;

      FancyError.show('engine:music:not_defined', {
        music: mainScreenMusic,
        availableMusic: Object.keys(musicAssets ?? {}),
      });

      return;
    }

    // Check if the player is already playing music
    if (!engine.ambientPlayer.paused && !engine.ambientPlayer.ended) {
      return;
    }

    // Get the full path to the asset and set the src to the ambient player
    engine.ambientPlayer.src = `${assetsPath.root}/${assetsPath.music}/${musicAsset}`;

    // Play the music but catch any errors. Error catching is necessary
    // since some browsers like chrome, have added some protections to
    // avoid media from being autoplayed. Because of these protections,
    // the user needs to interact with the page first before the media
    // is able to play.
    engine.ambientPlayer.play().catch((e) => {
      console.warn(e);

      // Try to play the media again once the message has been clicked
      showAllowPlayback(engine, () => {
        playAmbient(engine);
      });
    });
  }
};

// Stop the main menu's music
export const stopAmbient = (engine: VisualNovelEngine): void => {
  const player = engine.ambientPlayer;

  if (player && !player.paused) {
    player.pause();
  }
};

// ============================================================================
// Screen Management
// ============================================================================

// Start game automatically without going trough the main menu
/**
 * @static autoPlay - Enable or disable the autoplay feature which allows the
 * game to play itself (of sorts), it will go through the dialogs alone but
 * will wait when user interaction is needed.
 *
 * @param {boolean} enable - Wether the auto play feature will be enabled (true)
 * or disabled (false);
 */
export const autoPlay = (engine: VisualNovelEngine, enable: boolean): void => {
  if (enable === true) {
    // Turning it on again replaces the loop that's running
    clearTimeout(AUTO_PLAY_TIMEOUTS.get(engine));

    // The interval for autoplay speed is measured in seconds
    const interval = (engine.preference('AutoPlaySpeed') as number) * 1000;
    let expected = Date.now() + interval;

    const timerFn = () => {
      const now = Date.now() - expected; // the drift (positive for overshooting)

      if (now > interval) {
        // something really bad happened. Maybe the browser (tab) was inactive?
        // possibly special handling to avoid futile "catch up" run
      }

      const scheduleNextTick = () => {
        // Auto-play was turned off (or on again) while this tick proceeded
        if (engine.global('_auto_play_timer') !== timerFn) {
          return;
        }

        expected += interval;
        AUTO_PLAY_TIMEOUTS.set(engine, setTimeout(timerFn, Math.max(0, interval - now))); // take into account drift
      };

      engine.proceed({ userInitiated: false, skip: false, autoPlay: true }).then(scheduleNextTick).catch(() => {
        // An action waiting for user interaction or something else
        // is blocking the game.
        scheduleNextTick();
      });
    };

    engine.global('_auto_play_timer', timerFn);
    AUTO_PLAY_TIMEOUTS.set(engine, setTimeout(timerFn, interval));

    // The label's key changes with it, so a language change keeps "Stop"
    engine.element().find('[data-component="quick-menu"] [data-action="auto-play"] [data-string]').attribute('data-string', 'Stop').text(engine.string('Stop') || 'Stop');
    engine.element().find('[data-component="quick-menu"] [data-action="auto-play"] [data-icon]').replaceWith('<span class="fas fa-stop-circle"></span>');
  } else {
    clearTimeout(AUTO_PLAY_TIMEOUTS.get(engine));
    AUTO_PLAY_TIMEOUTS.delete(engine);
    engine.global('_auto_play_timer', null);
    engine.element().find('[data-component="quick-menu"] [data-action="auto-play"] [data-string]').attribute('data-string', 'AutoPlay').text(engine.string('AutoPlay') || 'AutoPlay');
    engine.element().find('[data-component="quick-menu"] [data-action="auto-play"] [data-icon]').replaceWith('<span class="fas fa-play-circle"></span>');
  }
};

export const skip = (engine: VisualNovelEngine, enable: boolean): void => {
  const skipSetting = engine.setting('Skip') as number;

  if (enable === true) {
    // Check if Skip was enabled on the settings, if it has a value greater
    // than 0, it represents the speed with which the game will skip through
    // statements. If it's lesser or equal to 0 then it's disabled.
    if (skipSetting > 0) {
      const button = engine.element().find('[data-component="quick-menu"] [data-action="skip"] [data-icon]');

      if (button.data('icon') !== 'play-circle') {
        button.replaceWith('<span class="far fa-play-circle"></span>');
      }

      // Start the timeout with the time specified on the settings. We
      // save it on a global variable so that we can disable later.
      engine.global('skip', setTimeout(() => {
        if (engine.element().find('[data-screen="game"]').isVisible() && engine.global('playing') === true) {
          engine.proceed({ userInitiated: false, skip: true, autoPlay: false }).then(() => {
            // Nothing to do here
          }).catch((e) => {
            engine.debug.log(`Proceed Prevented\nReason: ${e}`);

            // An action waiting for user interaction or something else
            // is blocking the game.
          });
        }

        // Start all over again
        skip(engine, true);
      }, skipSetting));
    }
  } else {
    clearTimeout(engine.global('skip') as ReturnType<typeof setTimeout>);
    engine.global('skip', null);
    const button = engine.element().find('[data-component="quick-menu"] [data-action="skip"] [data-icon]');

    if (button.data('icon') !== 'fast-forward') {
      button.replaceWith('<span class="fas fa-fast-forward"></span>');
    }
  }
};

export const hideScreens = (engine: VisualNovelEngine): void => {
  const element = engine.element();

  element?.find('[data-screen]').each((screen) => {
    (screen as Component).setState({ open: false });
  });
};

const revealScreen = (engine: VisualNovelEngine, screen: string): void => {
  hideScreens(engine);

  const screenElement = engine.element().find(`[data-screen="${screen}"]`).get(0) as Component | undefined;
  screenElement?.setState({
    open: true,
  });

  // If auto play or skip were enabled, disable them.
  if (engine.global('_auto_play_timer')) {
    autoPlay(engine, false);
  }

  if (engine.global('skip')) {
    skip(engine, false);
  }
};

/**
 * Capture the current game screen as a JPEG Blob
 */
export const captureGameScreenshot = async (engine: VisualNovelEngine): Promise<Blob | null> => {
  const gameScreen = engine.element().find('[data-screen="game"]').get(0) as HTMLElement | undefined;

  if (!gameScreen || gameScreen.offsetWidth === 0) {
    return null;
  }

  // Ensure animations are settled before capturing the screenshot.
  const settleAnimations = document.createElement('style');
  settleAnimations.textContent = '[data-screen="game"], [data-screen="game"] *, [data-screen="game"] *::before, [data-screen="game"] *::after { animation-duration: 0s !important; animation-delay: 0s !important; transition: none !important; }';

  try {
    document.head.appendChild(settleAnimations);

    const { domToBlob } = await import('modern-screenshot');

    return await domToBlob(gameScreen, {
      quality: 0.8,
      type: 'image/jpeg',
      scale: 400 / gameScreen.offsetWidth,
    });
  } catch (e) {
    engine.debug.warn('Screenshot capture failed:', e);

    return null;
  } finally {
    settleAnimations.remove();
  }
};

export const showScreen = (engine: VisualNovelEngine, screen: string): void => {
  // Hiding the other screens for one that isn't in the page would leave the
  // player with an empty page, so stay where we are.
  if (engine.element().find(`[data-screen="${screen}"]`).length === 0) {
    FancyError.show('engine:screen:not_found', {
      screen,
    });

    return;
  }

  // Capture a screenshot before hiding the game screen if we're opening the save screen.
  const shouldCapture = screen === 'save'
    && engine.setting('Screenshots') === true
    && engine.global('playing') === true
    && engine.element().find('[data-screen="game"]').isVisible();

  if (shouldCapture) {
    engine._pendingScreenshot = captureGameScreenshot(engine);
    engine._pendingScreenshot.finally(() => revealScreen(engine, screen));
    return;
  }

  // Leaving the save screen discards any pending capture
  if (screen !== 'save') {
    engine._pendingScreenshot = null;
  }

  revealScreen(engine, screen);
};

export const showMainScreen = (engine: VisualNovelEngine): void => {
  engine.global('on_splash_screen', false);

  if (engine.setting('ShowMainScreen')) {
    showScreen(engine, 'main');
    return;
  }

  const currentLabel = engine.label() as unknown[];
  const step = engine.state('step') as number;

  engine.global('playing', true);
  showScreen(engine, 'game');

  engine.run(currentLabel[step]);
};

export const showSplashScreen = (engine: VisualNovelEngine): void => {
  const labelName = engine.setting('SplashScreenLabel');

  if (typeof labelName === 'string' && labelName !== '') {
    const labelContent = engine.label(labelName);

    if (typeof labelContent !== 'undefined') {
      engine.global('on_splash_screen', true);

      engine.state({
        label: labelName,
      });

      engine.element().find('[data-component="game-screen"]').addClass('splash-screen');

      engine.element().find('[data-component="quick-menu"]').addClass('splash-screen');

      showScreen(engine, 'game');

      const currentLabel = engine.label() as unknown[];
      const step = engine.state('step') as number;

      engine.run(currentLabel[step]);

      return;
    }
  }

  showMainScreen(engine);
};

// ============================================================================
// Auto-play & Skip
// ============================================================================

/**
 * @static distractionFree - Enable or disable the distraction free mode
 * where the dialog box is hidden so that the player can look at the characters
 * and background with no other elements on the way. A 'transparent' class
 * is added to the quick menu when this mode is enabled.
 */
export const distractionFree = (engine: VisualNovelEngine): void => {
  if (engine.global('playing')) {
    const element = engine.element();

    // Check if the distraction free is currently enabled
    if (engine.global('distraction_free') === true) {
      element?.find('[data-component="quick-menu"] [data-action="distraction-free"] [data-string]').attribute('data-string', 'Hide').text(engine.string('Hide') ?? '');
      element?.find('[data-component="quick-menu"] [data-action="distraction-free"] [data-icon]').replaceWith('<span class="fas fa-eye" data-action="distraction-free"></span>');
      element?.find('[data-component="quick-menu"]').removeClass('transparent');
      element?.find('[data-component="text-box"]').show('grid');
      engine.global('distraction_free', false);
    } else {
      element?.find('[data-component="quick-menu"] [data-action="distraction-free"] [data-string]').attribute('data-string', 'Show').text(engine.string('Show') ?? '');
      element?.find('[data-component="quick-menu"] [data-action="distraction-free"] [data-icon]').replaceWith('<span class="fas fa-eye-slash" data-action="distraction-free"></span>');
      element?.find('[data-component="quick-menu"]').addClass('transparent');
      element?.find('[data-component="text-box"]').hide();
      engine.global('distraction_free', true);
    }
  }
};

// ============================================================================
// Resize & Navigation
// ============================================================================

export const resize = (engine: VisualNovelEngine, _element: unknown, proportionWidth: number, proportionHeight: number): void => {
  const parentElement = engine.parentElement();

  if (!parentElement) {
    return;
  }

  const mainWidth = parentElement.width();
  const mainHeight = parentElement.height();

  const h = Math.floor(mainWidth * (proportionHeight / proportionWidth));

  let widthCss = '100%';
  let heightCss = '100%';
  let marginTopCss: string | number = 0;

  if (h <= mainHeight) {
    const marginTop = Math.floor((mainHeight - h) / 2);
    marginTopCss = marginTop + 'px';
    heightCss = h + 'px';
  } else {
    const w = Math.floor(mainHeight * (proportionWidth / proportionHeight));
    widthCss = w + 'px';
  }

  $_('.forceAspectRatio').style({
    'width': widthCss,
    'height': heightCss,
    'margin-top': marginTopCss,
  });
};

export const goBack = (engine: VisualNovelEngine, event: Event, selector: string): void => {
  if (!$_(`${selector} [data-screen="game"]`).isVisible()) {
    engine.debug.debug('Registered Back Listener on Non-Game Screen');
    event.stopImmediatePropagation();
    event.stopPropagation();
    event.preventDefault();
    hideScreens(engine);

    type ComponentWithState = HTMLElement & { setState: (state: Record<string, unknown>) => void };

    if (engine.global('playing') || engine.global('on_splash_screen')) {
      const gameScreen = engine.element().find('[data-screen="game"]').get(0) as ComponentWithState | undefined;
      gameScreen?.setState({ open: true });
    } else {
      const mainScreen = engine.element().find('[data-screen="main"]').get(0) as ComponentWithState | undefined;
      mainScreen?.setState({ open: true });
    }
  }
};

// ============================================================================
// Initial Screen
// ============================================================================

export const displayInitialScreen = (engine: VisualNovelEngine): void => {
  // Preload all the game assets
  engine.preload().then(() => {

  }).catch((e) => {
    console.error(e);
  }).finally(() => {
    if (engine.label()) {
      showSplashScreen(engine);
    } else {
      const scriptData = engine.script() as Record<string, unknown> | undefined;
      const availableLabels = Object.keys(scriptData ?? {});

      // No labels at all, after an error while the page loaded: the file with
      // the script didn't run, and the debug module already showed why.
      if (availableLabels.length === 0 && FancyError.pageHadErrors()) {
        return;
      }

      FancyError.show('engine:script:label_not_found', {
        startLabel: engine.setting('Label'),
        availableLabels,
      });
    }
  });
};
