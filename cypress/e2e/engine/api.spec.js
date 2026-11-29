context('Engine API', () => {
  beforeEach(() => {
    cy.open();
    cy.get('[data-screen="main"]').should('be.visible');
  });

  it('configuration() with an object merges each part into the configuration', function() {
    const updates = [];
    const buttons = this.monogatari.configuration('main-menu').buttons;

    this.monogatari.on('configurationElementUpdate::credits', (event) => updates.push(event.detail.newConfiguration));

    this.monogatari.configuration({
      'credits': {
        'Story': {
          'Writer': 'Ana',
        },
      },
    });

    cy.wrap(this.monogatari).invoke('configuration', 'credits').should('deep.equal', {
      'Story': {
        'Writer': 'Ana',
      },
    });

    cy.wrap(this.monogatari).invoke('configuration', 'main-menu').its('buttons').should('deep.equal', buttons);
    cy.wrap(updates).should('have.length', 1);
  });

  it('fn() with only a name reads the stored functions without replacing them', function() {
    const apply = () => false;
    const revert = () => false;

    this.monogatari.fn('greet', { apply, revert });

    cy.wrap(null).then(() => {
      expect(this.monogatari.fn('greet').apply).to.equal(apply);
      expect(this.monogatari.fn('greet').revert).to.equal(revert);
      expect(this.monogatari.fn('greet').apply()).to.equal(false);

      // A name with nothing stored gives functions that return true, and stores nothing.
      expect(this.monogatari.fn('unknown').apply()).to.equal(true);
      expect(this.monogatari._functions.unknown).to.equal(undefined);
    });
  });

  it('Calls every action\'s and component\'s onSave () once a game is saved', function() {
    const calls = [];

    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.setting('Screenshots', false);
    this.monogatari.script({
      'Start': [
        'Hello.',
        'end',
      ],
    });

    this.monogatari.action('Dialog').onSave = async (slot) => {
      calls.push(`Dialog ${slot.key} ${slot.value.name}`);
    };

    // A hook that fails is logged, and the save stays.
    this.monogatari.component('text-box').onSave = async () => {
      throw new Error('The text box could not do its part.');
    };

    this.monogatari.component('dialog-log').onSave = async (slot) => {
      calls.push(`dialog-log ${slot.key}`);
    };

    cy.start();
    cy.get('text-box').contains('Hello.');

    cy.wrap(null).then(() => this.monogatari.saveTo('SaveLabel', 1, 'Before the bell'));

    cy.wrap(calls).should('deep.equal', [
      'Dialog Save_1 Before the bell',
      'dialog-log Save_1',
    ]);

    cy.wrap(null).then(() => this.monogatari.Storage.get('Save_1')).its('name').should('equal', 'Before the bell');
  });

  it('removeMediaPlayer() empties a media element without an error event', function() {
    const errors = [];

    cy.window().then((win) => {
      const element = win.document.createElement('audio');

      element.addEventListener('error', () => errors.push(element.error ? element.error.code : 'error'));
      element.src = 'assets/icons/icon_48x48.png';
      this.monogatari.mediaPlayer('music', 'radio', element);
    });

    cy.wait(300);

    cy.wrap(null).then(() => {
      // The picture isn't audio: forget the error it gave while loading
      errors.length = 0;

      const element = this.monogatari.mediaPlayer('music', 'radio');

      this.monogatari.removeMediaPlayer('music', 'radio');

      expect(element.hasAttribute('src')).to.equal(false);
      expect(this.monogatari.mediaPlayer('music', 'radio')).to.be.undefined;
    });

    cy.wait(300);

    cy.wrap(errors).should('have.length', 0);
  });
});
