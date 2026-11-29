context('Load Screen', () => {
  beforeEach(() => {
    cy.open();
    cy.clearStorage();
    cy.loadTestAssets();
  });

  it('Gets open when clicking the load button on the main menu', () => {
    cy.get('[data-component="main-menu"] [data-action="open-screen"][data-open="load"]').click();

    cy.get('[data-component="load-screen"]').should('be.visible');
  });

  it('Displays the no saved games message if it\'s empty', () => {
    cy.get('[data-component="main-menu"] [data-action="open-screen"][data-open="load"]').click();

    cy.get('[data-component="load-screen"] p').contains('No saved games');
  });

  it('Displays the previously saved slots', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        'After',
        'end',
      ],
    });

    cy.start();

    cy.save(1).then(() => {
      cy.get('[data-component="quick-menu"] [data-action="open-screen"][data-open="load"]').click();

      cy.get('[data-component="load-screen"] [data-component="save-slot"]').should('have.length', 1);
    });
  });

  it('Loads a game when a slot is pressed', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        'After',
        'end',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Before');

    cy.save(1);

    cy.proceed();
    cy.get('text-box').contains('After');
    cy.save(2);

    cy.proceed();

    cy.get('[data-component="main-menu"] [data-action="open-screen"][data-open="load"]').click();
    cy.get('[data-component="load-screen"] [data-component="save-slot"]').should('have.length', 2);
    cy.get('[data-component="load-screen"] [data-component="save-slot"]').first().click();

    cy.get('[data-component="game-screen"]').should('be.visible');
    cy.get('text-box').contains('Before');

    cy.proceed();
    cy.proceed();

    cy.get('[data-component="main-menu"] [data-action="open-screen"][data-open="load"]').click();
    cy.get('[data-component="load-screen"]').should('be.visible');
    cy.get('[data-component="load-screen"] [data-component="save-slot"]').last().click();
    cy.get('[data-component="game-screen"]').should('be.visible');
    cy.get('text-box').contains('After');
  });

  it('Gives priority to the last known background', function() {
    // https://github.com/Monogatari/Monogatari/pull/154

    this.monogatari.setting('TypeAnimation', false);

    // The starter game keeps a picture with each save, and the slot would show it instead of the scene.
    this.monogatari.setting('Screenshots', false);
    this.monogatari.script({
      'Start': [
        'show scene #555555 with fadeIn',
        'show background christmas with fadeIn',
        'Hello.',
        'end',
      ],
    });

    cy.start();

    cy.wrap(this.monogatari).invoke('state', 'scene').should('equal', 'show scene #555555 with fadeIn');
    cy.wrap(this.monogatari).invoke('history', 'scene').should('deep.equal', ['show scene #555555 with fadeIn']);

    cy.wrap(this.monogatari).invoke('state', 'background').should('equal', 'show background christmas with fadeIn');
    cy.wrap(this.monogatari).invoke('history', 'background').should('deep.equal', ['show background #555555 with fadeIn', 'show background christmas with fadeIn']);

    cy.get('text-box').contains('Hello');

    cy.save(1);
    cy.proceed();
    cy.get('[data-component="main-menu"] [data-action="open-screen"][data-open="load"]').click();
    cy.get('[data-component="load-screen"]').should('be.visible');
    cy.get('[data-component="load-screen"] [data-component="save-slot"] [data-content="background"]').last().should('have.css', 'background-image', 'url("https://datadyne.hyuchia.com/monogatari/assets/images/christmas.png")');
  });

  it('Loads a save without the variables of the game being played', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        function() {
          this.storage({ secret: 'found', player: { nickname: 'Z' } });
          return true;
        },
        'After',
        'end',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Before');
    cy.save(1);

    cy.proceed();
    cy.get('text-box').contains('After');
    cy.wrap(this.monogatari).invoke('storage', 'secret').should('equal', 'found');

    cy.load(1);
    cy.get('text-box').contains('Before');
    cy.wrap(this.monogatari).invoke('storage').should('deep.equal', { player: { name: '' } });
  });

  it('Keeps the game as it was when the slot doesn\'t exist', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show scene #335577',
        'Before',
        'After',
        'end',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Before');

    cy.wrap(null).then(() => {
      return this.monogatari.loadFromSlot('Save_999').then(() => 'loaded', () => 'refused');
    }).should('equal', 'refused');

    cy.get('.fancy-error').should('be.visible').contains('Save_999');
    cy.get('.fancy-error button').click();

    cy.document().its('body.style.cursor').should('not.equal', 'wait');
    cy.wrap(this.monogatari).invoke('state', 'step').should('equal', 1);
    cy.wrap(this.monogatari).invoke('state', 'scene').should('equal', 'show scene #335577');
    cy.get('[data-screen="game"]').should('be.visible');
    cy.get('text-box').contains('Before');

    cy.proceed();
    cy.get('text-box').contains('After');
  });

  it('Refuses a save whose label is no longer in the script', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Hello',
        'jump Rooftop',
      ],
      'Rooftop': [
        'On the rooftop',
        'end',
      ],
    });

    cy.start();
    cy.proceed();
    cy.get('text-box').contains('On the rooftop');
    cy.save(1);

    // A later version of the game renamed the label
    cy.open();

    cy.then(() => {
      this.monogatari.setting('TypeAnimation', false);
      this.monogatari.script({
        'Start': [
          'Hello',
          'jump Roof',
        ],
        'Roof': [
          'On the rooftop',
          'end',
        ],
      });
    });

    cy.get('[data-component="main-menu"] [data-action="open-screen"][data-open="load"]').click();
    cy.get('[data-component="load-screen"] [data-component="save-slot"]').first().click();

    cy.get('.fancy-error').should('be.visible').contains('Rooftop');
    cy.get('.fancy-error button').click();
    cy.get('[data-component="load-screen"]').should('be.visible');
    cy.document().its('body.style.cursor').should('not.equal', 'wait');
    cy.get('@monogatari').invoke('global', 'playing').should('equal', false);
  });

  it('Shows the date of a save made with v1.4.1', function() {
    // v1.4.1 wrote the date with the browser's toLocaleString ()
    const v1Save = {
      Name: 'Before the rooftop',
      Date: '11/28/2026, 1:09:17 PM',
      Engine: {
        Step: 0,
        Label: 'Start',
        Scene: '#335577',
        Song: '',
        Sound: '',
        Particles: '',
        MusicHistory: [],
        SoundHistory: [],
        ImageHistory: [],
        CharacterHistory: [],
        SceneHistory: [],
        SceneElementsHistory: [],
        ParticlesHistory: [],
      },
      Show: '',
      Storage: { player: { name: '' } },
    };

    // The value must come from the game's own window: the storage adapter
    // refuses objects made in the spec's.
    cy.window().then((win) => {
      return this.monogatari.Storage.set('Save_1', win.JSON.parse(JSON.stringify(v1Save)));
    });

    cy.get('[data-component="main-menu"] [data-action="open-screen"][data-open="load"]').click();
    cy.get('[data-component="load-screen"] [data-component="save-slot"] small').contains('Before the rooftop');
    cy.get('[data-component="load-screen"] [data-component="save-slot"] figcaption').invoke('text').invoke('trim').should('equal', '11/28/2026, 1:09:17 PM');
  });
});
