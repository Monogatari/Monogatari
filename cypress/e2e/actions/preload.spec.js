context('Preload', () => {
  beforeEach(() => {
    cy.open();
    cy.loadTestAssets();
    cy.window().its('Monogatari.default').as('monogatari');
  });

  it('Reports a preload statement for a name the game never declared, and goes on', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Zero',
        'preload music nothing',
        'One',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Zero');
    cy.proceed();
    cy.get('text-box').contains('One');
    cy.get('[data-error]').should('be.visible').and('contain', 'There is no file to preload for "music: nothing"');
  });

  it('Reports the names in a preload block the game never declared', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.action('Preload').blocks({
      'extra': {
        'music': ['theme', 'missing'],
        'characters': {
          'nobody': ['happy'],
        },
      },
    });

    this.monogatari.script({
      'Start': [
        'preload block extra',
        'One',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.get('[data-error]').should('be.visible')
      .and('contain', 'The preload block "extra" names files your game never declared')
      .and('contain', 'music: missing')
      .and('contain', 'characters: nobody');

    // What was declared still loads
    cy.wrap(this.monogatari).invoke('audioBufferCache', 'music/theme').should('not.be.undefined');
  });

  it('Preloads single music asset (non-blocking)', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Zero',
        'preload music theme',
        'One',
        'Two',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Zero');

    cy.proceed();

    // Should advance immediately (non-blocking)
    cy.get('text-box').contains('One');

    // Wait for async preload to complete
    cy.wait(500);

    // Verify audio buffer is cached
    cy.wrap(this.monogatari).invoke('audioBufferCache', 'music/theme').should('not.be.undefined');
  });

  it('Preloads single music asset (blocking)', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Zero',
        'preload music theme blocking',
        'One',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Zero');

    cy.proceed();

    // Wait for blocking preload to complete
    cy.wait(500);

    // Should have the buffer cached after blocking preload completes
    cy.wrap(this.monogatari).invoke('audioBufferCache', 'music/theme').should('not.be.undefined');

    cy.get('text-box').contains('One');
  });

  it('Preloads sound asset', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Zero',
        'preload sound beep blocking',
        'One',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Zero');

    cy.proceed();
    cy.wait(500);

    cy.wrap(this.monogatari).invoke('audioBufferCache', 'sounds/beep').should('not.be.undefined');
    cy.get('text-box').contains('One');
  });

  it('Preloads voice asset', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Zero',
        'preload voice sample blocking',
        'One',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Zero');

    cy.proceed();
    cy.wait(500);

    cy.wrap(this.monogatari).invoke('audioBufferCache', 'voices/sample').should('not.be.undefined');
    cy.get('text-box').contains('One');
  });

  it('Preloads scene image (non-blocking)', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Zero',
        'preload scene christmas',
        'One',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Zero');

    cy.proceed();

    // Should advance immediately (non-blocking)
    cy.get('text-box').contains('One');

    // Wait for async preload to complete
    cy.wait(500);

    // Verify image is cached (use then() to avoid DOM element tracking issues)
    cy.wrap(null).then(() => {
      expect(this.monogatari.imageCache('scenes/christmas')).to.not.be.undefined;
    });
  });

  it('Preloads scene image (blocking)', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Zero',
        'preload scene christmas blocking',
        'One',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Zero');

    cy.proceed();
    cy.wait(500);

    cy.wrap(null).then(() => {
      expect(this.monogatari.imageCache('scenes/christmas')).to.not.be.undefined;
    });

    cy.get('text-box').contains('One');
  });

  it('Preloads image asset', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Zero',
        'preload image polaroid blocking',
        'One',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Zero');

    cy.proceed();
    cy.wait(500);

    cy.wrap(null).then(() => {
      expect(this.monogatari.imageCache('images/polaroid')).to.not.be.undefined;
    });

    cy.get('text-box').contains('One');
  });

  it('Preloads character sprite', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Zero',
        'preload character y happy blocking',
        'One',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Zero');

    cy.proceed();
    cy.wait(500);

    cy.wrap(null).then(() => {
      expect(this.monogatari.imageCache('characters/y/happy')).to.not.be.undefined;
    });

    cy.get('text-box').contains('One');
  });

  it('Preloads configured block', function() {
    this.monogatari.setting('TypeAnimation', false);

    // Configure a preload block
    this.monogatari.action('Preload').blocks({
      'test_block': {
        music: ['theme'],
        scenes: ['christmas'],
      },
    });

    this.monogatari.script({
      'Start': [
        'Zero',
        'preload block test_block blocking',
        'One',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Zero');

    cy.proceed();
    cy.wait(1000);

    // Verify all block assets are cached
    cy.wrap(this.monogatari).invoke('audioBufferCache', 'music/theme').should('not.be.undefined');

    cy.wrap(null).then(() => {
      expect(this.monogatari.imageCache('scenes/christmas')).to.not.be.undefined;
    });

    cy.get('text-box').contains('One');
  });

  it('Preloads block with character sprites', function() {
    this.monogatari.setting('TypeAnimation', false);

    // Configure a preload block with characters
    this.monogatari.action('Preload').blocks({
      'character_block': {
        characters: {
          'y': ['happy', 'sad'],
        },
      },
    });

    this.monogatari.script({
      'Start': [
        'Zero',
        'preload block character_block blocking',
        'One',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Zero');

    cy.proceed();
    cy.wait(1000);

    // Verify character sprites are cached
    cy.wrap(null).then(() => {
      expect(this.monogatari.imageCache('characters/y/happy')).to.not.be.undefined;
      expect(this.monogatari.imageCache('characters/y/sad')).to.not.be.undefined;
    });

    cy.get('text-box').contains('One');
  });

  it('Play action uses cached audio', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Zero',
        'preload music theme blocking',
        'One',
        'play music theme loop',
        'Two',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Zero');

    cy.proceed();
    cy.wait(500);

    // Verify audio is cached
    cy.wrap(this.monogatari).invoke('audioBufferCache', 'music/theme').should('not.be.undefined');

    cy.get('text-box').contains('One');

    cy.proceed();

    // Music should be playing using cached buffer
    cy.wrap(this.monogatari).invoke('state', 'music').should('deep.equal', [{ statement: 'play music theme loop', paused: false }]);
    cy.wrap(this.monogatari).invoke('mediaPlayers', 'music').should('have.length', 1);

    cy.get('text-box').contains('Two');
  });

  it('Does not re-preload already cached assets', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Zero',
        'preload sound beep blocking',
        'One',
        'preload sound beep blocking',
        'Two',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Zero');

    cy.proceed();

    // Wait for blocking preload to complete (indicated by text advancing to "One")
    cy.get('text-box').contains('One');

    // Capture the cached buffer after blocking preload completes
    cy.wrap(this.monogatari).invoke('audioBufferCache', 'sounds/beep').should('not.be.undefined').then((cachedBuffer) => {
      cy.proceed();

      // Wait for second blocking preload to complete
      cy.get('text-box').contains('Two');

      // Same buffer should still be in cache (not re-fetched)
      cy.wrap(this.monogatari).invoke('audioBufferCache', 'sounds/beep').should('equal', cachedBuffer);
    });
  });

  it('Supports custom category registration with existing loader', function() {
    this.monogatari.setting('TypeAnimation', false);

    // Register a custom category 'posters' that uses the 'image' loader
    this.monogatari.action('Preload').registerCategory('posters', 'image');

    // Configure AssetsPath for posters (same as images for testing)
    const assetsPath = this.monogatari.setting('AssetsPath');
    assetsPath.posters = 'images';
    this.monogatari.setting('AssetsPath', assetsPath);

    // Register a poster asset (using an existing image file)
    this.monogatari.assets('posters', {
      'movie_poster': 'blurry_polaroid.jpg',
    });

    this.monogatari.script({
      'Start': [
        'Zero',
        'preload posters movie_poster blocking',
        'One',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Zero');

    cy.proceed();

    // Wait for blocking preload to complete (indicated by text advancing to "One")
    cy.get('text-box').contains('One');

    // Verify the custom category asset is cached using the image cache
    cy.wrap(null).then(() => {
      expect(this.monogatari.imageCache('posters/movie_poster')).to.not.be.undefined;
    });
  });

  it('Supports custom category in preload blocks', function() {
    this.monogatari.setting('TypeAnimation', false);

    // Register a custom category
    this.monogatari.action('Preload').registerCategory('posters', 'image');

    // Configure AssetsPath for posters
    const assetsPath = this.monogatari.setting('AssetsPath');
    assetsPath.posters = 'images';
    this.monogatari.setting('AssetsPath', assetsPath);

    // Register poster assets
    this.monogatari.assets('posters', {
      'poster1': 'blurry_polaroid.jpg',
      'poster2': 'christmas.png',
    });

    // Configure a preload block with custom category
    this.monogatari.action('Preload').blocks({
      'custom_block': {
        posters: ['poster1', 'poster2'],
        music: ['theme'],
      },
    });

    this.monogatari.script({
      'Start': [
        'Zero',
        'preload block custom_block blocking',
        'One',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Zero');

    cy.proceed();
    cy.wait(1000);

    // Verify all block assets are cached including custom category
    cy.wrap(null).then(() => {
      expect(this.monogatari.imageCache('posters/poster1')).to.not.be.undefined;
      expect(this.monogatari.imageCache('posters/poster2')).to.not.be.undefined;
    });

    cy.wrap(this.monogatari).invoke('audioBufferCache', 'music/theme').should('not.be.undefined');

    cy.get('text-box').contains('One');
  });
});

context('Preload: the boot preload', () => {
  // The starter game's own icons stand in for a game's pictures, so these tests
  // don't depend on the network.
  const ASSETS_PATH = {
    root: 'assets',
    characters: 'icons',
    scenes: 'icons',
    images: 'icons',
    music: 'music',
    sounds: 'sounds',
    voices: 'voices',
    videos: 'videos',
    gallery: 'gallery',
  };

  beforeEach(() => {
    cy.open();

    // Before the main screen shows, the engine is still being set up.
    cy.get('[data-screen="main"]').should('be.visible');
  });

  const recordPreloadEvents = (monogatari) => {
    const events = { queued: [], loaded: [], failed: [], done: 0 };

    monogatari.on('assetQueued', (event) => events.queued.push(event.detail.name));
    monogatari.on('assetLoaded', (event) => events.loaded.push(event.detail.name));
    monogatari.on('assetFailed', (event) => events.failed.push(event.detail.url));

    monogatari.on('didPreloadAssets', () => {
      events.done += 1;
    });

    return events;
  };

  it('Queues and finishes each file once, and fills the loading bar to its end', function() {
    const requested = [];

    cy.intercept('GET', '**/assets/icons/**', (request) => {
      requested.push(request.url);
    });

    this.monogatari.settings({ 'AssetsPath': ASSETS_PATH });
    this.monogatari.assets('scenes', {
      'hall': 'icon_48x48.png',
      'roof': 'icon_60x60.png',
    });

    this.monogatari.characters({
      'p': {
        name: 'Pia',
        sprites: {
          normal: 'icon_70x70.png',
          happy: 'icon_76x76.png',
        },

        // The same picture as the sprite: downloaded and counted once.
        expressions: {
          normal: 'icon_70x70.png',
          sad: 'icon_96x96.png',
        },

        // An expression's name, not a file: nothing more to download.
        default_expression: 'normal',
      },
      'q': {
        name: 'Quin',

        // A file of its own, with no expressions.
        default_expression: 'icon_120x120.png',
      },
    });

    const events = recordPreloadEvents(this.monogatari);

    cy.wrap(null).then(() => this.monogatari.preload());

    cy.wrap(null).then(() => {
      expect(events.queued).to.have.length(6);
      expect(events.loaded).to.have.length(6);
      expect(events.failed).to.deep.equal([]);
      expect(events.done).to.equal(1);
      expect(requested.some((url) => url.endsWith('/normal'))).to.equal(false);
    });

    cy.get('loading-screen progress').should(($bar) => {
      expect($bar[0].max).to.equal(6);
      expect($bar[0].value).to.equal(6);
    });

    cy.get('[data-error]').should('not.exist');
  });

  it('Reports the names in the default block that were never declared', function() {
    this.monogatari.settings({ 'AssetsPath': ASSETS_PATH });
    this.monogatari.assets('scenes', {
      'hall': 'icon_48x48.png',
    });

    this.monogatari.characters({
      'p': {
        name: 'Pia',
        sprites: {
          normal: 'icon_70x70.png',
        },
      },
    });

    this.monogatari.action('Preload').blocks({
      'default': {
        'scenes': ['hall', 'hal'],
        'characters': {
          'p': ['normal', 'happy'],
          'z': ['normal'],
        },
      },
    });

    const events = recordPreloadEvents(this.monogatari);

    cy.wrap(null).then(() => this.monogatari.preload());

    cy.wrap(null).then(() => {
      // What was declared is preloaded
      expect(events.loaded).to.have.length(2);
      expect(events.done).to.equal(1);
    });

    cy.get('[data-error]').should('be.visible')
      .and('contain', 'The preload block "default" names files your game never declared')
      .and('contain', 'scenes: hal')
      .and('contain', 'characters: p happy')
      .and('contain', 'characters: z');
  });

  it('Finishes and reports a file that fails to load', function() {
    this.monogatari.settings({ 'AssetsPath': ASSETS_PATH });
    this.monogatari.assets('scenes', {
      'hall': 'icon_48x48.png',
      'attic': 'no-such-file.png',
    });

    const events = recordPreloadEvents(this.monogatari);

    cy.wrap(null).then(() => this.monogatari.preload());

    cy.wrap(null).then(() => {
      expect(events.queued).to.have.length(2);
      expect(events.loaded).to.deep.equal(['icon_48x48.png']);
      expect(events.failed).to.deep.equal(['assets/icons/no-such-file.png']);
      expect(events.done).to.equal(1);
    });

    cy.get('loading-screen progress').should(($bar) => {
      expect($bar[0].max).to.equal(2);
      expect($bar[0].value).to.equal(2);
    });

    cy.get('[data-error]').should('be.visible').and('contain', 'Some of your game\'s files could not be preloaded').and('contain', 'assets/icons/no-such-file.png');
  });
});
