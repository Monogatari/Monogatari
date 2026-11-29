context('Error Dialogs', () => {
  beforeEach(() => {
    cy.open();
    cy.window().its('Monogatari.FancyError').as('FancyError');
  });

  it('Links the Help page, Discord and GitHub, and no services that are gone', function() {
    this.FancyError.show('engine:script:label_not_found', { startLabel: 'Start', availableLabels: [] });

    cy.get('.fancy-error a[href="https://monogatari.io/v2/help"]').should('exist');
    cy.get('.fancy-error a[href="https://discord.gg/gWSeDTz"]').should('exist');
    cy.get('.fancy-error a[href="https://github.com/Monogatari/Monogatari/issues"]').should('exist');
    cy.get('.fancy-error').should('not.contain', 'community.monogatari.io');
    cy.get('.fancy-error').should('not.contain', 'twitter.com');
  });

  it('Shows an error thrown after the game started', () => {
    // The error is the point of this test: don't let it fail the spec.
    cy.on('uncaught:exception', () => false);

    cy.window().then((win) => {
      // Thrown from the game's own window, as a game's timer would be
      win.setTimeout(() => {
        throw new win.Error('Late failure');
      }, 0);
    });

    cy.get('.fancy-error h2').should('contain', 'An Unknown Error Occurred');
    cy.get('.fancy-error').should('contain', 'Late failure');
  });

  it('Shows elements of the page as their markup', function() {
    cy.window().then((win) => {
      const element = win.document.createElement('p');
      element.dataset.string = 'NoSuchString';
      win.document.body.appendChild(element);

      this.FancyError.show('engine:translation:key_not_found', {
        key: 'NoSuchString',
        language: 'English',
        elements: [element],
        availableStrings: ['Start', 'Load'],
      });
    });

    cy.get('.fancy-error').should('not.contain', '[object');
    cy.get('.fancy-error code.language-markup').should('contain', 'data-string="NoSuchString"');
    cy.get('.fancy-error').should('contain', 'Start, Load');
  });

  it('Names a component by its class and tag, not its source code', function() {
    class MyComponent {}

    this.FancyError.show('engine:component:already_registered', {
      tag: 'my-component',
      component: MyComponent,
      unregisterCode: '',
    });

    cy.get('.fancy-error').should('contain', 'MyComponent');
    cy.get('.fancy-error').should('contain', 'my-component');
    cy.get('.fancy-error').should('not.contain', 'class MyComponent');
  });

  it('Shows a value the caller left undefined as (none)', function() {
    this.FancyError.show('action:show_character:sprite_not_found', {
      asset: 'y',
      sprite: undefined,
      availableSprites: ['happy'],
      statement: '<code class=\'language-javascript\'>"show character y"</code>',
      label: 'Start',
      step: 0,
    });

    cy.get('.fancy-error h2').should('contain', 'The sprite "(none)" for character "y" does not exist');
    cy.get('.fancy-error').should('not.contain', '{{sprite}}');
  });

  it('Has the texts of an error shown before the debug file filled its catalog', function() {
    // Code in js/main.js that runs while the page loads gets here before the
    // debug file has registered its errors.
    this.FancyError.registry.clear();
    this.FancyError.show('engine:element:not_ready', {});

    cy.get('.fancy-error h2').should('contain', 'Main element is not ready yet');
    cy.get('.fancy-error').should('not.contain', '[object Object]');
    cy.get('.fancy-error').should('contain', '$_ready');
  });

  it('Prints no step-by-step trace without the debug file', function() {
    cy.window().then((win) => {
      const debugFile = win.MonogatariDebug;
      const calls = [];
      const { debug, log, error } = win.console;

      win.console.debug = (...args) => calls.push(['debug', ...args]);
      win.console.log = (...args) => calls.push(['log', ...args]);
      win.console.error = (...args) => calls.push(['error', ...args]);

      // A released game, without the debug file, at the starter's level
      delete win.MonogatariDebug;
      this.monogatari.debug.level(5);
      this.monogatari.debug.debug('Trace');
      this.monogatari.debug.log('Trace');
      this.monogatari.debug.error('Failure');

      // While making the game, with the debug file
      win.MonogatariDebug = debugFile;
      this.monogatari.debug.debug('Trace with the debug file');

      win.console.debug = debug;
      win.console.log = log;
      win.console.error = error;

      expect(calls).to.deep.equal([
        ['error', 'Failure'],
        ['debug', 'Trace with the debug file'],
      ]);
    });
  });

  it('Shows the text in an error as written, without running its markup', function() {
    cy.window().then((win) => {
      win.markupRan = false;

      this.FancyError.show('action:jump:label_not_found', {
        targetLabel: '<b>Nowhere</b>',
        availableLabels: ['Start'],
        statement: '<code class=\'language-javascript\'>"jump <img src=x onerror=\"window.markupRan = true\">"</code>',
        label: 'Start',
        step: 0,
      });
    });

    cy.get('.fancy-error').should('contain', 'jump <img src=x');
    cy.get('.fancy-error').should('contain', '<b>Nowhere</b>');
    cy.get('.fancy-error .error-section img').should('not.exist');
    cy.get('.fancy-error .error-section b').contains('Nowhere').should('not.exist');
    cy.get('.fancy-error code.language-javascript').should('exist');
    cy.window().its('markupRan').should('equal', false);
  });

  it('Shows text the engine escaped once, not twice', function() {
    this.FancyError.show('action:jump:label_not_found', {
      targetLabel: 'Nowhere',
      availableLabels: ['Start'],
      statement: '<code class=\'language-javascript\'>&lt;b&gt;Hi&lt;/b&gt;</code>',
      label: 'Start',
      step: 0,
    });

    cy.get('.fancy-error code.language-javascript').should('have.text', '<b>Hi</b>');
  });
});
