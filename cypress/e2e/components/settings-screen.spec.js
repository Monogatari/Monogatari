const beforeInit = (callback) => ({
  onBeforeLoad(win) {
    win.document.addEventListener('DOMContentLoaded', () => callback(win));
  },
});

context('Settings Screen', () => {
  it('Shows the player\'s volumes on its sliders by itself', () => {
    // Start without stored preferences, so the ones below are used
    cy.open();
    cy.get('@monogatari').invoke('global', '_didInit').should('equal', true);
    cy.clearStorage();

    // Without the Play action nothing else sets the sliders, so this checks the screen's own code.
    cy.visit('./dist/index.html', beforeInit((win) => {
      const monogatari = win.Monogatari.default;

      monogatari.unregisterAction('Play');
      monogatari.preferences({
        Volume: {
          Music: 0.3,
          Sound: 0.6,
          Voice: 0.8,
          Video: 0.2,
        },
      });
    }));

    cy.window().its('Monogatari.default').as('monogatari');
    cy.get('@monogatari').invoke('global', '_didInit').should('equal', true);

    cy.get('[data-action="set-volume"][data-target="music"]').should('have.value', '0.3');
    cy.get('[data-action="set-volume"][data-target="sound"]').should('have.value', '0.6');
    cy.get('[data-action="set-volume"][data-target="voice"]').should('have.value', '0.8');
    cy.get('[data-action="set-volume"][data-target="video"]').should('have.value', '0.2');
  });

  context('Text Speed', () => {
    beforeEach(() => {
      cy.open();
      cy.loadTestAssets();
    });

    it('Types faster with the Text Speed slider further right', function() {
      this.monogatari.setting('TypeAnimation', true);
      this.monogatari.script({
        'Start': [
          'Hello.',
        ],
      });

      cy.start();

      // The starter game's TextSpeed of 20 (milliseconds between letters) sits
      // at 31 on a slider that goes from 1 to 50.
      cy.wrap(this.monogatari).invoke('preference', 'TextSpeed').should('equal', 20);
      cy.get('[data-action="set-text-speed"]').should('have.value', '31');

      cy.get('[data-action="set-text-speed"]').invoke('val', 50).trigger('change', { force: true });
      cy.wrap(this.monogatari).invoke('preference', 'TextSpeed').should('equal', 1);

      cy.get('[data-action="set-text-speed"]').invoke('val', 1).trigger('change', { force: true });
      cy.wrap(this.monogatari).invoke('preference', 'TextSpeed').should('equal', 50);
    });
  });

  it('Shows preferences the game changed after it started when it opens', () => {
    cy.open();
    cy.get('@monogatari').invoke('global', '_didInit').should('equal', true);

    cy.get('@monogatari').then((monogatari) => {
      monogatari.preference('TextSpeed', 10);
      monogatari.preference('Volume', Object.assign({}, monogatari.preference('Volume'), { Music: 0.4 }));
    });

    cy.get('main-menu [data-open="settings"]').click();
    cy.get('[data-screen="settings"]').should('be.visible');

    // The slider goes from 1 to 50, faster to the right: a delay of 10 sits at 41.
    cy.get('[data-action="set-text-speed"]').should('have.value', '41');
    cy.get('[data-action="set-volume"][data-target="music"]').should('have.value', '0.4');

    // The preferences were saved: leave the next test the starter's own
    cy.get('@monogatari').then((monogatari) => monogatari.Storage.clear());
  });

  it('Sets itself up when a game adds it after the game started', () => {
    cy.open();
    cy.get('@monogatari').invoke('global', '_didInit').should('equal', true);
    cy.get('@monogatari').invoke('preference', 'TextSpeed', 10);

    cy.document().then((appDocument) => {
      const old = appDocument.querySelector('settings-screen');
      const replacement = appDocument.createElement('settings-screen');

      old.parentElement.insertBefore(replacement, old);
      old.remove();
    });

    cy.get('settings-screen [data-action="set-text-speed"]').should('have.value', '41');

    // Without a desktop app, its window sizes are removed, as in the page's own screen
    cy.get('settings-screen [data-platform="desktop"]').should('not.exist');

    cy.get('@monogatari').then((monogatari) => monogatari.Storage.clear());
  });
});
