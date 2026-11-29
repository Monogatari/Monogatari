context('Show Particles', () => {
  beforeEach(() => {
    cy.open();
    cy.loadTestAssets();
  });

  it('Starts the particle system', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show particles snow',
        'One',
      ],
    });

    cy.start();

    cy.wrap(this.monogatari).invoke('history', 'particle').should('deep.equal', ['show particles snow']);
    cy.wrap(this.monogatari).invoke('state', 'particles').should('equal', 'show particles snow');
    cy.get('[data-ui="particles"] canvas').should('be.visible');
  });

  it('Restores the particle system when rolled back', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Zero',
        'show particles snow',
        'One',
        'hide particles snow',
        'Two',
      ],
    });

    cy.start();
    cy.wrap(this.monogatari).invoke('history', 'particle').should('be.empty');
    cy.wrap(this.monogatari).invoke('state', 'particles').should('equal', '');
    cy.get('[data-ui="particles"] canvas').should('not.exist');
    cy.get('text-box').contains('Zero');
    cy.proceed();
    cy.wrap(this.monogatari).invoke('history', 'particle').should('deep.equal', ['show particles snow']);
    cy.wrap(this.monogatari).invoke('state', 'particles').should('equal', 'show particles snow');
    cy.get('[data-ui="particles"] canvas').should('be.visible');
    cy.get('text-box').contains('One');

    cy.proceed();

    cy.wrap(this.monogatari).invoke('history', 'particle').should('deep.equal', ['show particles snow']);
    cy.wrap(this.monogatari).invoke('state', 'particles').should('equal', '');
    cy.get('[data-ui="particles"] canvas').should('not.exist');
    cy.get('text-box').contains('Two');

    cy.rollback();

    cy.wrap(this.monogatari).invoke('history', 'particle').should('deep.equal', ['show particles snow']);
    cy.wrap(this.monogatari).invoke('state', 'particles').should('equal', 'show particles snow');
    cy.get('[data-ui="particles"] canvas').should('be.visible');
    cy.get('text-box').contains('One');

    cy.rollback();
    cy.wrap(this.monogatari).invoke('history', 'particle').should('be.empty');
    cy.wrap(this.monogatari).invoke('state', 'particles').should('equal', '');
    cy.get('[data-ui="particles"] canvas').should('not.exist');
    cy.get('text-box').contains('Zero');
  });

  it('Handles consecutive shows correctly', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show particles snow',
        'show particles fireflies',
        'Two',
      ],
    });

    cy.start();
    cy.wrap(this.monogatari).invoke('history', 'particle').should('be.empty');
    cy.wrap(this.monogatari).invoke('state', 'particles').should('equal', '');
    cy.get('[data-ui="particles"] canvas').should('not.exist');
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.wrap(this.monogatari).invoke('history', 'particle').should('deep.equal', ['show particles snow', 'show particles fireflies']);
    cy.wrap(this.monogatari).invoke('state', 'particles').should('equal', 'show particles fireflies');
    cy.get('[data-ui="particles"] canvas').should('be.visible');
    cy.get('text-box').contains('Two');

    cy.rollback();

    cy.wrap(this.monogatari).invoke('history', 'particle').should('be.empty');
    cy.wrap(this.monogatari).invoke('state', 'particles').should('equal', '');
    cy.get('[data-ui="particles"] canvas').should('not.exist');
    cy.get('text-box').contains('One');
  });

  it('Brings back the previous particle system when going back past a second one', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show particles snow',
        'Two',
        'show particles fireflies',
        'Three',
      ],
    });

    cy.start();
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.proceed();
    cy.get('text-box').contains('Three');
    cy.wrap(this.monogatari).invoke('state', 'particles').should('equal', 'show particles fireflies');

    cy.rollback();
    cy.get('text-box').contains('Two');
    cy.wrap(this.monogatari).invoke('state', 'particles').should('equal', 'show particles snow');
    cy.wrap(this.monogatari).invoke('history', 'particle').should('deep.equal', ['show particles snow']);
    cy.get('[data-ui="particles"] canvas').should('be.visible');

    cy.rollback();
    cy.get('text-box').contains('One');
    cy.wrap(this.monogatari).invoke('state', 'particles').should('equal', '');
    cy.get('[data-ui="particles"] canvas').should('not.exist');
  });

  it('Shows no particles when going back past a system shown after a hide', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show particles snow',
        'One',
        'hide particles',
        'Two',
        'show particles fireflies',
        'Three',
      ],
    });

    cy.start();
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.proceed();
    cy.get('text-box').contains('Three');

    cy.rollback();
    cy.get('text-box').contains('Two');
    cy.wrap(this.monogatari).invoke('state', 'particles').should('equal', '');
    cy.get('[data-ui="particles"] canvas').should('not.exist');
  });

  it('Brings back the previous particle system after a save is loaded', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show particles snow',
        'Two',
        'show particles fireflies',
        'Three',
        'end',
      ],
    });

    cy.start();
    cy.proceed();
    cy.proceed();
    cy.get('text-box').contains('Three');
    cy.save(1);
    cy.proceed();
    cy.get('[data-component="main-menu"]').should('be.visible');

    cy.load(1);
    cy.get('text-box').contains('Three');
    cy.wrap(this.monogatari).invoke('state', 'particles').should('equal', 'show particles fireflies');

    cy.rollback();
    cy.get('text-box').contains('Two');
    cy.wrap(this.monogatari).invoke('state', 'particles').should('equal', 'show particles snow');
  });
});
