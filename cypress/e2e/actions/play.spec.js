context('Play', () => {
  beforeEach(() => {
    cy.open();
    cy.clearStorage();
    cy.loadTestAssets();
    cy.window().its('Monogatari.default').as('monogatari');
  });

  it('Plays music correctly', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Zero',
        'play music theme',
        'One',
      ],
    });

    cy.start();

    cy.wrap(this.monogatari).invoke('state', 'music').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'music').should('be.empty');
    cy.wrap(this.monogatari).invoke('mediaPlayers', 'music').should('have.length', 0);

    cy.get('text-box').contains('Zero');

    cy.proceed();

    cy.wrap(this.monogatari).invoke('state', 'music').should('deep.equal', [{ statement: 'play music theme', paused: false }]);
    cy.wrap(this.monogatari).invoke('history', 'music').should('deep.equal', ['play music theme']);
    cy.wrap(this.monogatari).invoke('mediaPlayers', 'music').should('have.length', 1);
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.paused').should('equal', false);

    cy.get('text-box').contains('One');

    cy.rollback();

    cy.wrap(this.monogatari).invoke('state', 'music').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'music').should('be.empty');
    cy.wrap(this.monogatari).invoke('mediaPlayers', 'music').should('have.length', 0);
  });

  it('Plays music with loop correctly', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Zero',
        'play music theme loop',
        'One',
      ],
    });

    cy.start();

    cy.get('text-box').contains('Zero');

    cy.proceed();

    cy.wrap(this.monogatari).invoke('state', 'music').should('deep.equal', [{ statement: 'play music theme loop', paused: false }]);
    cy.wrap(this.monogatari).invoke('mediaPlayers', 'music').should('have.length', 1);
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.loop').should('equal', true);

    cy.get('text-box').contains('One');
  });

  it('Plays sound correctly', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Zero',
        'play sound beep',
        'One',
      ],
    });

    cy.start();

    cy.wrap(this.monogatari).invoke('state', 'sound').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'sound').should('be.empty');
    cy.wrap(this.monogatari).invoke('mediaPlayers', 'sound').should('have.length', 0);

    cy.get('text-box').contains('Zero');

    cy.proceed();

    cy.wrap(this.monogatari).invoke('state', 'sound').should('deep.equal', [{ statement: 'play sound beep', paused: false }]);
    cy.wrap(this.monogatari).invoke('history', 'sound').should('deep.equal', ['play sound beep']);
    cy.wrap(this.monogatari).invoke('mediaPlayers', 'sound').should('have.length', 1);

    cy.get('text-box').contains('One');

    cy.rollback();

    cy.wrap(this.monogatari).invoke('state', 'sound').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'sound').should('be.empty');
    cy.wrap(this.monogatari).invoke('mediaPlayers', 'sound').should('have.length', 0);
  });

  it('Plays voice correctly', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Zero',
        'play voice sample',
        'One',
      ],
    });

    cy.start();

    cy.wrap(this.monogatari).invoke('state', 'voice').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'voice').should('be.empty');
    cy.wrap(this.monogatari).invoke('mediaPlayers', 'voice').should('have.length', 0);

    cy.get('text-box').contains('Zero');

    cy.proceed();

    cy.wrap(this.monogatari).invoke('state', 'voice').should('deep.equal', [{ statement: 'play voice sample', paused: false }]);
    cy.wrap(this.monogatari).invoke('history', 'voice').should('deep.equal', ['play voice sample']);
    cy.wrap(this.monogatari).invoke('mediaPlayers', 'voice').should('have.length', 1);

    cy.get('text-box').contains('One');
  });

  it('Plays all music correctly', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Zero',
        'play music theme loop',
        'play music subspace loop',
        'One',
        'pause music',
        'Two',
        'play music',
        'Three',
      ],
    });

    cy.start();

    cy.wrap(this.monogatari).invoke('state', 'music').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'music').should('be.empty');
    cy.wrap(this.monogatari).invoke('mediaPlayers', 'music').should('have.length', 0);

    cy.get('text-box').contains('Zero');

    cy.proceed();

    cy.wrap(this.monogatari).invoke('state', 'music').should('deep.equal', [{ statement: 'play music theme loop', paused: false }, { statement: 'play music subspace loop', paused: false }]);
    cy.wrap(this.monogatari).invoke('history', 'music').should('deep.equal', ['play music theme loop', 'play music subspace loop']);
    cy.wrap(this.monogatari).invoke('mediaPlayers', 'music').should('have.length', 2);
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.paused').should('equal', false);
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('subspace.paused').should('equal', false);

    cy.get('text-box').contains('One');

    cy.proceed();
    cy.wait(100);
    cy.wrap(this.monogatari).invoke('history', 'music').should('have.length', 2);
    cy.wrap(this.monogatari).invoke('history', 'music').should('deep.equal', [
      'play music theme loop',
      'play music subspace loop',
    ]);
    cy.wrap(this.monogatari).invoke('state', 'music').should('deep.equal', [
      { statement: 'play music theme loop', paused: true },
      { statement: 'play music subspace loop', paused: true },
    ]);
    cy.wrap(this.monogatari).invoke('history', 'music').should('deep.equal', ['play music theme loop', 'play music subspace loop']);
    cy.wrap(this.monogatari).invoke('mediaPlayers', 'music').should('have.length', 2);
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.paused').should('equal', true);
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('subspace.paused').should('equal', true);

    cy.get('text-box').contains('Two');
    cy.wait(100);
    cy.proceed();

    cy.wrap(this.monogatari).invoke('state', 'music').should('deep.equal', [{ statement: 'play music theme loop', paused: false }, { statement: 'play music subspace loop', paused: false }]);
    cy.wrap(this.monogatari).invoke('history', 'music').should('deep.equal', ['play music theme loop', 'play music subspace loop']);
    cy.wrap(this.monogatari).invoke('mediaPlayers', 'music').should('have.length', 2);
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.paused').should('equal', false);
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('subspace.paused').should('equal', false);

    cy.get('text-box').contains('Three');

    cy.rollback();

    cy.wrap(this.monogatari).invoke('state', 'music').should('deep.equal', [{ statement: 'play music theme loop', paused: true }, { statement: 'play music subspace loop', paused: true }]);
    cy.wrap(this.monogatari).invoke('history', 'music').should('deep.equal', ['play music theme loop', 'play music subspace loop']);
    cy.wrap(this.monogatari).invoke('mediaPlayers', 'music').should('have.length', 2);
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.paused').should('equal', true);
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('subspace.paused').should('equal', true);

    cy.rollback();

    cy.wrap(this.monogatari).invoke('state', 'music').should('deep.equal', [{ statement: 'play music theme loop', paused: false }, { statement: 'play music subspace loop', paused: false }]);
    cy.wrap(this.monogatari).invoke('history', 'music').should('deep.equal', ['play music theme loop', 'play music subspace loop']);
    cy.wrap(this.monogatari).invoke('mediaPlayers', 'music').should('have.length', 2);
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.paused').should('equal', false);
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('subspace.paused').should('equal', false);

    cy.rollback();

    cy.wrap(this.monogatari).invoke('state', 'music').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'music').should('be.empty');
    cy.wrap(this.monogatari).invoke('mediaPlayers', 'music').should('have.length', 0);
  });

  it('Restores music correctly after load', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Zero',
        'play music theme',
        'One',
        'end',
      ],
    });

    cy.start();

    cy.wrap(this.monogatari).invoke('state', 'music').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'music').should('be.empty');
    cy.wrap(this.monogatari).invoke('mediaPlayers', 'music').should('have.length', 0);

    cy.get('text-box').contains('Zero');

    cy.proceed();

    cy.wrap(this.monogatari).invoke('state', 'music').should('deep.equal', [{ statement: 'play music theme', paused: false }]);
    cy.wrap(this.monogatari).invoke('history', 'music').should('deep.equal', ['play music theme']);
    cy.wrap(this.monogatari).invoke('mediaPlayers', 'music').should('have.length', 1);
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.paused').should('equal', false);

    cy.get('text-box').contains('One');

    cy.save(1).then(() => {
      cy.proceed();
      cy.get('main-screen').should('be.visible');
      cy.wrap(this.monogatari).invoke('state', 'music').should('be.empty');
      cy.wrap(this.monogatari).invoke('history', 'music').should('be.empty');
      cy.wrap(this.monogatari).invoke('mediaPlayers', 'music').should('have.length', 0);

      cy.load(1).then(() => {
        cy.wrap(this.monogatari).invoke('state', 'music').should('deep.equal', [{ statement: 'play music theme', paused: false }]);
        cy.wrap(this.monogatari).invoke('history', 'music').should('deep.equal', ['play music theme']);
        cy.wrap(this.monogatari).invoke('mediaPlayers', 'music').should('have.length', 1);
        cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.paused').should('equal', false);

        cy.get('text-box').contains('One');
      });
    });
  });

  it('Sets player volume correctly', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.preference('Volume', { ...this.monogatari.preference('Volume'), Music: 0.25 });

    this.monogatari.script({
      'Start': [
        'play music theme with volume 100',
        'play music subspace with volume 30',
        'One',
      ],
    });

    cy.start();

    cy.wrap(this.monogatari).invoke('mediaPlayers', 'music').should('have.length', 2);
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.volume').should('be.closeTo', 0.25, 0.001);
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('subspace.volume').should('be.closeTo', 0.075, 0.001);

    cy.get('text-box').contains('One');
  });

  it('Handles volume change correctly', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.preference('Volume', { ...this.monogatari.preference('Volume'), Music: 0.25 });

    this.monogatari.script({
      'Start': [
        'play music theme with volume 100',
        'play music subspace with volume 30',
        'One',
      ],
    });

    cy.start();

    cy.wrap(this.monogatari).invoke('mediaPlayers', 'music').should('have.length', 2);
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.volume').should('be.closeTo', 0.25, 0.001);
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('subspace.volume').should('be.closeTo', 0.075, 0.001);

    cy.get('text-box').contains('One');

    cy.get('[data-component="quick-menu"] [data-open="settings"]').click();
    cy.get('settings-screen').should('be.visible');

    // Set the range value using native property setting and trigger input event
    cy.get('[data-action="set-volume"][data-target="music"]')
      .then(($input) => {
        $input[0].value = '0.7';

        $input[0].dispatchEvent(new Event('click', { bubbles: true }));
      });

    // Use a function to re-evaluate the volume on each retry
    const monogatari = this.monogatari;

    cy.wrap(null).should(() => {
      const players = monogatari.mediaPlayers('music', true);
      expect(players.theme.volume).to.be.closeTo(0.7, 0.001);
      expect(players.subspace.volume).to.be.closeTo(0.21, 0.001);
    });
  });

  it('Plays music with fade in correctly', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Zero',
        'play music theme with fade 0.5',
        'One',
      ],
    });

    cy.start();

    cy.get('text-box').contains('Zero');

    cy.proceed();

    cy.wrap(this.monogatari).invoke('state', 'music').should('deep.equal', [{ statement: 'play music theme with fade 0.5', paused: false }]);
    cy.wrap(this.monogatari).invoke('mediaPlayers', 'music').should('have.length', 1);
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.paused').should('equal', false);

    cy.get('text-box').contains('One');
  });

  it('Resumes paused music correctly', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Zero',
        'play music theme loop',
        'One',
        'pause music theme',
        'Two',
        'play music theme',
        'Three',
      ],
    });

    cy.start();

    cy.get('text-box').contains('Zero');

    cy.proceed();

    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.paused').should('equal', false);

    cy.get('text-box').contains('One');

    cy.proceed();
    cy.wait(100);

    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.paused').should('equal', true);

    cy.get('text-box').contains('Two');

    cy.proceed();

    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.paused').should('equal', false);

    cy.get('text-box').contains('Three');
  });

  it('Stops voice on new dialog', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'play voice sample',
        'One',
        'Two',
      ],
    });

    cy.start();

    cy.wrap(this.monogatari).invoke('mediaPlayers', 'voice').should('have.length', 1);

    cy.get('text-box').contains('One');

    cy.proceed();

    // Voice should be stopped when proceeding to next dialog
    cy.wrap(this.monogatari).invoke('mediaPlayers', 'voice').should('have.length', 0);
    cy.wrap(this.monogatari).invoke('state', 'voice').should('be.empty');

    cy.get('text-box').contains('Two');
  });

  it('Plays multiple sounds simultaneously', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Zero',
        'play sound beep loop',
        'play sound coin loop',
        'One',
      ],
    });

    cy.start();

    cy.get('text-box').contains('Zero');

    cy.proceed();

    // Wait for the dialog to appear first, which confirms all actions have been processed
    cy.get('text-box').contains('One');

    // Then check the state - use retries to handle async loading
    cy.wrap(this.monogatari).invoke('state', 'sound').should('have.length', 2);
    cy.wrap(this.monogatari).invoke('mediaPlayers', 'sound').should('have.length', 2);
  });

  it('Shows an error naming a file that does not load, and goes on', function() {
    this.monogatari.assets('music', {
      'lost': 'lost.mp3',
    });

    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'play music lost',
        'After the music.',
        'end',
      ],
    });

    cy.start();

    cy.get('.fancy-error').should('contain', 'lost.mp3');
    cy.get('text-box').contains('After the music.');
    cy.wrap(this.monogatari).invoke('state', 'music').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'music').should('be.empty');
    cy.wrap(this.monogatari).invoke('mediaPlayers', 'music').should('have.length', 0);
  });

  it('Shows an error for a file that is not audio, and goes on', function() {
    this.monogatari.assets('music', {
      'picture': '../images/christmas.png',
    });

    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'play music picture',
        'After the music.',
        'end',
      ],
    });

    cy.start();

    cy.get('.fancy-error').should('contain', 'christmas.png');
    cy.get('text-box').contains('After the music.');
    cy.wrap(this.monogatari).invoke('state', 'music').should('be.empty');
  });

  it('Shows an error for a kind of audio that does not exist, and goes on', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'play musik theme',
        'After the music.',
        'end',
      ],
    });

    cy.start();

    cy.get('.fancy-error').should('contain', 'musik');
    cy.get('text-box').contains('After the music.');
  });

  it('Fades in the music it resumes', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'play music theme loop',
        'One',
        'pause music',
        'Two',
        'play music with fade 2',
        'Three',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.proceed();
    cy.get('text-box').contains('Three');

    // A quarter of the way into the fade, the track is still quiet
    cy.wait(350);

    cy.wrap(null).then(() => {
      const player = this.monogatari.mediaPlayer('music', 'theme');

      expect(player.paused).to.equal(false);
      expect(player.output.gain.value).to.be.lessThan(player.volume * 0.6);
    });

    cy.wait(2000);

    cy.wrap(null).then(() => {
      const player = this.monogatari.mediaPlayer('music', 'theme');

      expect(player.output.gain.value).to.be.closeTo(player.volume, 0.01);
    });
  });

  it('Resumes with words after it without adding a track', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'play music theme loop',
        'One',
        'pause music',
        'Two',
        'play music with fade 1',
        'Three',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.proceed();
    cy.get('text-box').contains('Three');

    cy.wrap(this.monogatari).invoke('state', 'music').should('deep.equal', [{ statement: 'play music theme loop', paused: false }]);
    cy.wrap(this.monogatari).invoke('history', 'music').should('deep.equal', ['play music theme loop']);
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.paused').should('equal', false);

    // Going back pauses the music again
    cy.rollback();
    cy.get('text-box').contains('Two');
    cy.wrap(this.monogatari).invoke('state', 'music').should('deep.equal', [{ statement: 'play music theme loop', paused: true }]);
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.paused').should('equal', true);
  });

  it('Goes back past a plain play by pausing only what it resumed', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'play music theme loop',
        'play music subspace loop',
        'pause music theme',
        'One',
        'play music',
        'Two',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.paused').should('equal', false);
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('subspace.paused').should('equal', false);

    cy.rollback();
    cy.get('text-box').contains('One');
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.paused').should('equal', true);
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('subspace.paused').should('equal', false);
    cy.wrap(this.monogatari).invoke('state', 'music').should('deep.equal', [
      { statement: 'play music theme loop', paused: true },
      { statement: 'play music subspace loop', paused: false },
    ]);
  });

  it('Keeps one copy of a track played again while it plays', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.preference('Volume', { ...this.monogatari.preference('Volume'), Music: 1 });
    this.monogatari.script({
      'Start': [
        'play music theme loop',
        'One',
        'play music theme with volume 50',
        'Two',
        'end',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('text-box').contains('Two');

    cy.wrap(this.monogatari).invoke('state', 'music').should('deep.equal', [{ statement: 'play music theme with volume 50', paused: false }]);
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.volume').should('be.closeTo', 0.5, 0.001);
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.loop').should('equal', false);

    // A load plays the track once
    cy.save(1).then(() => {
      cy.window().then((win) => {
        const prototype = win.Monogatari.AudioPlayer.prototype;
        const play = prototype.play;

        win.startedTracks = 0;

        prototype.play = function(...args) {
          win.startedTracks++;
          return play.apply(this, args);
        };
      });

      cy.load(1).then(() => {
        cy.get('text-box').contains('Two');
        cy.wrap(this.monogatari).invoke('mediaPlayers', 'music').should('have.length', 1);
        cy.window().its('startedTracks').should('equal', 1);
      });
    });
  });

  it('Goes back past a track played again to how the track was', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.preference('Volume', { ...this.monogatari.preference('Volume'), Music: 1 });
    this.monogatari.script({
      'Start': [
        'play music theme loop',
        'One',
        'play music theme with volume 50',
        'Two',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('text-box').contains('Two');

    cy.rollback();
    cy.get('text-box').contains('One');
    cy.wrap(this.monogatari).invoke('mediaPlayers', 'music').should('have.length', 1);
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.paused').should('equal', false);
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.loop').should('equal', true);
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.volume').should('be.closeTo', 1, 0.001);
    cy.wrap(this.monogatari).invoke('state', 'music').should('deep.equal', [{ statement: 'play music theme loop', paused: false }]);
    cy.wrap(this.monogatari).invoke('history', 'music').should('deep.equal', ['play music theme loop']);
  });

  it('Resumes a paused track by its name as it was, and goes back over it', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'play music theme loop',
        'One',
        'pause music theme',
        'Two',
        'play music theme',
        'Three',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.proceed();
    cy.get('text-box').contains('Three');

    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.paused').should('equal', false);
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.loop').should('equal', true);
    cy.wrap(this.monogatari).invoke('state', 'music').should('deep.equal', [{ statement: 'play music theme loop', paused: false }]);

    cy.rollback();
    cy.get('text-box').contains('Two');
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.paused').should('equal', true);
    cy.wrap(this.monogatari).invoke('state', 'music').should('deep.equal', [{ statement: 'play music theme loop', paused: true }]);

    // Going back past the pause plays the track again
    cy.rollback();
    cy.get('text-box').contains('One');
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.paused').should('equal', false);
    cy.wrap(this.monogatari).invoke('state', 'music').should('deep.equal', [{ statement: 'play music theme loop', paused: false }]);
  });

  it('Loads a save from 2.8.1 that holds a track twice and a resume without a name', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'play music theme loop',
        'pause music theme',
        'One',
        'play music theme',
        'Two',
        'end',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('text-box').contains('Two');

    // Make the save look like one 2.8.1 wrote here: the track twice, an
    // entry for a track named "with", and no mediaChanges history.
    cy.save(1).then(() => {
      return this.monogatari.Storage.get('Save_1');
    }).then((data) => {
      cy.window().then((win) => {
        const save = win.JSON.parse(JSON.stringify(data));

        save.game.state.music = [
          { statement: 'play music theme loop', paused: true },
          { statement: 'play music with fade 2', paused: false },
          { statement: 'play music theme', paused: false },
        ];
        save.game.history.music = ['play music theme loop', 'play music with fade 2', 'play music theme'];
        delete save.game.history.mediaChanges;

        return this.monogatari.Storage.set('Save_1', save);
      });
    });

    cy.window().then((win) => {
      const prototype = win.Monogatari.AudioPlayer.prototype;
      const play = prototype.play;

      win.startedTracks = 0;

      prototype.play = function(...args) {
        win.startedTracks++;
        return play.apply(this, args);
      };
    });

    cy.load(1).then(() => {
      cy.get('text-box').contains('Two');
      cy.window().its('startedTracks').should('equal', 1);
      cy.wrap(this.monogatari).invoke('mediaPlayers', 'music').should('have.length', 1);
      cy.wrap(this.monogatari).invoke('state', 'music').should('deep.equal', [{ statement: 'play music theme', paused: false }]);

      // Going back past the resume, which left no record, still works
      cy.rollback();
      cy.get('text-box').contains('One');
      cy.wrap(this.monogatari).invoke('mediaPlayers', 'music').should('have.length', 0);
      cy.get('.fancy-error').should('not.exist');
    });
  });

  context('When the browser refuses to let the game read the file', () => {
    beforeEach(() => {
      // What a browser does for a game opened from a file, or a track on a
      // site that doesn't allow it: the fetch fails.
      cy.window().then((win) => {
        const fetch = win.fetch;

        win.fetch = (url, ...rest) => {
          if (String(url).includes('/music/')) {
            return Promise.reject(new TypeError('Failed to fetch'));
          }

          return fetch(url, ...rest);
        };
      });
    });

    it('Plays the track through an audio element', function() {
      this.monogatari.setting('TypeAnimation', false);
      this.monogatari.script({
        'Start': [
          'play music theme loop',
          'One',
          'end',
        ],
      });

      cy.start();
      cy.get('text-box').contains('One');
      cy.wrap(this.monogatari).invoke('state', 'music').should('deep.equal', [{ statement: 'play music theme loop', paused: false }]);
      cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.element.tagName').should('equal', 'AUDIO');
      cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.element.loop').should('equal', true);
      cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.element.paused').should('equal', false);
      cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.element.currentTime').should('be.greaterThan', 0);
    });

    it('Pauses, resumes, sets the volume and stops with a fade', function() {
      this.monogatari.setting('TypeAnimation', false);
      this.monogatari.preference('Volume', { ...this.monogatari.preference('Volume'), Music: 1 });
      this.monogatari.script({
        'Start': [
          'play music theme loop volume 80',
          'One',
          'pause music',
          'Two',
          'play music with fade 1',
          'Three',
          'stop music theme with fade 1',
          'Four',
        ],
      });

      cy.start();
      cy.get('text-box').contains('One');
      cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.element.volume').should('be.closeTo', 0.8, 0.001);

      cy.proceed();
      cy.get('text-box').contains('Two');
      cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.element.paused').should('equal', true);

      cy.proceed();
      cy.get('text-box').contains('Three');
      cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.element.paused').should('equal', false);
      cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.element.volume').should('be.lessThan', 0.8);
      cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.element.volume').should('be.closeTo', 0.8, 0.001);

      // The player's music slider scales the track
      cy.get('[data-component="quick-menu"] [data-open="settings"]').click();

      cy.get('[data-action="set-volume"][data-target="music"]').then(($input) => {
        $input[0].value = '0.5';
        $input[0].dispatchEvent(new Event('click', { bubbles: true }));
      });

      cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.element.volume').should('be.closeTo', 0.4, 0.001);
      cy.get('[data-screen="settings"] [data-action="back"]').click();

      cy.proceed();
      cy.get('text-box').contains('Four');
      cy.wrap(this.monogatari).invoke('mediaPlayers', 'music').should('have.length', 0);
      cy.wrap(this.monogatari).invoke('state', 'music').should('be.empty');
    });

    it('Restores the track on load and goes back past it', function() {
      this.monogatari.setting('TypeAnimation', false);
      this.monogatari.script({
        'Start': [
          'Zero',
          'play music theme loop',
          'One',
          'end',
        ],
      });

      cy.start();
      cy.get('text-box').contains('Zero');
      cy.proceed();
      cy.get('text-box').contains('One');

      cy.save(1).then(() => {
        cy.proceed();
        cy.get('main-screen').should('be.visible');
        cy.wrap(this.monogatari).invoke('mediaPlayers', 'music').should('have.length', 0);

        cy.load(1).then(() => {
          cy.get('text-box').contains('One');
          cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.element.paused').should('equal', false);

          cy.rollback();
          cy.get('text-box').contains('Zero');
          cy.wrap(this.monogatari).invoke('mediaPlayers', 'music').should('have.length', 0);
          cy.wrap(this.monogatari).invoke('state', 'music').should('be.empty');
        });
      });
    });
  });

  context('Audio effects', () => {
    // Render one second through an AudioPlayer with one effect, offline, and
    // compare it with the sound that went in.
    const render = (win, effects, signal) => {
      const { AudioPlayer } = win.Monogatari;
      const sampleRate = 8000;
      const context = new win.OfflineAudioContext(1, sampleRate, sampleRate);
      const buffer = context.createBuffer(1, sampleRate, sampleRate);
      const input = buffer.getChannelData(0);

      for (let i = 0; i < input.length; i++) {
        input[i] = signal(i / sampleRate);
      }

      const output = context.createGain();

      output.connect(context.destination);

      return AudioPlayer.initialize(context).then(() => {
        const player = new AudioPlayer(context, buffer, { outputNode: output, effects });

        // What play () does, without resuming the context: an offline
        // context renders when startRendering () is called.
        player.sourceNode = player.createSourceNode();
        player.createEffectChain();
        player.sourceNode.start(0);

        return context.startRendering();
      }).then((rendered) => {
        return { input, output: rendered.getChannelData(0) };
      });
    };

    // How much the rendered sound differs from what went in, from 0 (not at all)
    const difference = ({ input, output }) => {
      let changed = 0;
      let total = 0;

      for (let i = 0; i < input.length; i++) {
        changed += (output[i] - input[i]) ** 2;
        total += input[i] ** 2;
      }

      return Math.sqrt(changed / total);
    };

    const tone = (time) => Math.sin(2 * Math.PI * 440 * time) * 0.5;

    it('Adds an echo with delay', () => {
      cy.window().then((win) => {
        const click = (time) => (time === 0 ? 1 : 0);

        return render(win, { delay: { time: 0.25, feedback: 0, mix: 0.5 } }, click).then(({ output }) => {
          expect(output[0], 'the dry click, at half volume').to.be.closeTo(0.5, 0.01);
          expect(output[Math.round(0.25 * 8000)], 'the echo, 0.25 s later').to.be.closeTo(0.5, 0.01);
        });
      });
    });

    ['chorus', 'phaser', 'ringmod', 'autowah'].forEach((effect) => {
      it(`Changes the sound with ${effect}`, () => {
        cy.window().then((win) => {
          return render(win, { [effect]: {} }, tone).then((result) => {
            expect(difference(result)).to.be.greaterThan(0.05);
          });
        });
      });
    });
  });

  it('Goes on past a track the browser holds back, and plays it after the player\'s next tap', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Zero',
        'play music theme',
        'One',
      ],
    });

    // As a browser does before the player's first tap or key: the audio is
    // suspended, and resume () doesn't settle until one comes
    let allow = () => {};

    cy.wrap(null).then(async () => {
      const context = this.monogatari.audioContext;
      const resume = context.resume.bind(context);

      await context.suspend();

      context.resume = () => new Promise(() => {});

      allow = () => {
        context.resume = resume;
      };
    });

    cy.start();
    cy.get('text-box').contains('Zero');
    cy.proceed();

    cy.get('text-box').contains('One');
    cy.get('.fancy-error').should('not.exist');
    cy.wrap(this.monogatari).invoke('state', 'music').should('deep.equal', [{ statement: 'play music theme', paused: false }]);
    cy.wrap(this.monogatari).invoke('mediaPlayers', 'music').should('have.length', 1);
    cy.wrap(this.monogatari).its('audioContext.state').should('equal', 'suspended');

    // The message the main menu's music shows asks the player for a tap
    cy.get('[data-ui="broadcast"][data-content="allow-playback"]').should('be.visible').contains('Click here to allow audio playback');

    // The player's next tap lets the browser play it, and takes the message away
    cy.document().then((page) => {
      allow();
      page.dispatchEvent(new page.defaultView.PointerEvent('pointerdown'));
    });

    cy.wrap(this.monogatari).its('audioContext.state').should('equal', 'running');
    cy.wrap(this.monogatari.mediaPlayers('music', true)).its('theme.isPlaying').should('equal', true);
    cy.get('[data-ui="broadcast"][data-content="allow-playback"]').should('not.exist');
  });

  it('Asks for a click when the browser holds the main menu\'s music back, and plays it on that click', function() {
    this.monogatari.setting('MainScreenMusic', 'theme');

    // As a browser does before the player's first tap or key
    let attempts = 0;

    cy.wrap(null).then(() => {
      const player = this.monogatari.ambientPlayer;

      player.pause();

      player.play = () => {
        attempts += 1;

        if (attempts === 1) {
          return Promise.reject(new DOMException('The browser holds audio back', 'NotAllowedError'));
        }

        return Promise.resolve();
      };

      this.monogatari.playAmbient();
    });

    cy.get('[data-ui="broadcast"][data-content="allow-playback"]').should('have.length', 1).click();
    cy.get('[data-ui="broadcast"][data-content="allow-playback"]').should('not.exist');

    cy.wrap(null).should(() => {
      expect(attempts).to.equal(2);
    });

    cy.then(() => {
      this.monogatari.setting('MainScreenMusic', '');
    });
  });
});
