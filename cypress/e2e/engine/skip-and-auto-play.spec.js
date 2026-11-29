const LINES = ['One.', 'Two.', 'Three.', 'Four.', 'Five.', 'Six.', 'Seven.', 'Eight.', 'Nine.', 'Ten.', 'end'];

context('Skip', () => {
  it('Turns skipping on and off with the s key', () => {
    cy.open();
    cy.get('@monogatari').invoke('global', '_didInit').should('equal', true);

    cy.get('@monogatari').then((monogatari) => {
      monogatari.setting('TypeAnimation', false);
      monogatari.setting('Skip', 100);
      monogatari.script({ 'Start': LINES });
    });

    cy.start();
    cy.get('text-box').contains('One.');

    cy.get('body').type('s');
    cy.get('text-box').contains('Four.');

    cy.get('body').type('s');
    cy.get('@monogatari').invoke('global', 'skip').should('equal', undefined);

    cy.get('@monogatari').invoke('state', 'step').then((step) => {
      cy.wait(500);
      cy.get('@monogatari').invoke('state', 'step').should('equal', step);
    });
  });

  it('Turns skipping on and off with the quick menu\'s Skip button', () => {
    // The quick menu only has a Skip button when the game's Skip setting is
    // above 0 when it starts, and the starter game's js/options.js sets 0.
    cy.visit('./dist/index.html', {
      onBeforeLoad(win) {
        let engine;

        Object.defineProperty(win, 'Monogatari', {
          configurable: true,
          get() {
            return engine;
          },
          set(value) {
            engine = value;

            const settings = value.default.settings.bind(value.default);

            value.default.settings = (object) => {
              return settings(object && 'Skip' in object ? { ...object, 'Skip': 100 } : object);
            };
          },
        });
      },
    });
    cy.window().its('Monogatari.default').as('monogatari');
    cy.get('@monogatari').invoke('global', '_didInit').should('equal', true);

    cy.get('@monogatari').then((monogatari) => {
      monogatari.setting('TypeAnimation', false);
      monogatari.script({ 'Start': LINES });
    });

    cy.start();
    cy.get('text-box').contains('One.');

    cy.get('[data-component="quick-menu"] [data-action="skip"]').click();
    cy.get('text-box').contains('Four.');

    cy.get('[data-component="quick-menu"] [data-action="skip"]').click();
    cy.get('@monogatari').invoke('global', 'skip').should('equal', undefined);

    cy.get('@monogatari').invoke('state', 'step').then((step) => {
      cy.wait(500);
      cy.get('@monogatari').invoke('state', 'step').should('equal', step);
    });
  });

  it('Waits at a choice while skipping, and goes on skipping after the pick', () => {
    cy.open();
    cy.get('@monogatari').invoke('global', '_didInit').should('equal', true);

    cy.get('@monogatari').then((monogatari) => {
      monogatari.setting('TypeAnimation', false);
      monogatari.setting('Skip', 100);
      monogatari.script({
        'Start': [
          'One.',
          'Two.',
          {
            'Choice': {
              'Yes': { 'Text': 'Yes', 'Do': 'next' },
              'No': { 'Text': 'No', 'Do': 'next' },
            },
          },
          ...LINES,
        ],
      });
    });

    cy.start();
    cy.get('body').type('s');
    cy.get('[data-choice="Yes"]').should('be.visible');
    cy.wait(500);
    cy.get('[data-choice="Yes"]').should('be.visible');
    cy.get('@monogatari').invoke('state', 'step').should('equal', 2);

    cy.get('[data-choice="Yes"]').click();
    cy.get('@monogatari').invoke('global', 'skip').should('not.equal', undefined);
    cy.get('text-box').contains('Five.');
    cy.get('body').type('s');
    cy.get('@monogatari').invoke('global', 'skip').should('equal', undefined);
  });

  it('Stops skipping when a menu opens', () => {
    cy.open();
    cy.get('@monogatari').invoke('global', '_didInit').should('equal', true);

    cy.get('@monogatari').then((monogatari) => {
      monogatari.setting('TypeAnimation', false);
      monogatari.setting('Skip', 100);
      monogatari.script({ 'Start': LINES });
    });

    cy.start();
    cy.get('body').type('s');
    cy.get('text-box').contains('Three.');
    cy.get('@monogatari').invoke('showScreen', 'settings');
    cy.get('@monogatari').invoke('global', 'skip').should('equal', undefined);
  });
});

context('Auto-play', () => {
  beforeEach(() => {
    cy.open();
    cy.get('@monogatari').invoke('global', '_didInit').should('equal', true);
  });

  it('Stops at once when it is turned off', () => {
    cy.get('@monogatari').then((monogatari) => {
      monogatari.setting('TypeAnimation', false);
      monogatari.preference('AutoPlaySpeed', 0.5);
      monogatari.script({ 'Start': LINES });
    });

    cy.start();
    cy.get('text-box').contains('One.');

    cy.get('@monogatari').invoke('autoPlay', true);
    cy.get('text-box').contains('Two.');
    cy.get('@monogatari').invoke('autoPlay', false);

    cy.get('@monogatari').invoke('state', 'step').then((step) => {
      // Two more ticks' time: nothing may advance
      cy.wait(1200);
      cy.get('@monogatari').invoke('state', 'step').should('equal', step);
    });
  });

  it('Turns on and off from the quick menu\'s button', () => {
    cy.get('@monogatari').then((monogatari) => {
      monogatari.setting('TypeAnimation', false);
      monogatari.preference('AutoPlaySpeed', 0.5);
      monogatari.script({ 'Start': LINES });
    });

    cy.start();
    cy.get('text-box').contains('One.');

    cy.get('[data-component="quick-menu"] [data-action="auto-play"]').click();
    cy.get('text-box').contains('Three.');
    cy.get('[data-component="quick-menu"] [data-action="auto-play"]').click();
    cy.get('@monogatari').invoke('global', '_auto_play_timer').should('equal', undefined);

    cy.get('@monogatari').invoke('state', 'step').then((step) => {
      cy.wait(1200);
      cy.get('@monogatari').invoke('state', 'step').should('equal', step);
    });
  });
});
