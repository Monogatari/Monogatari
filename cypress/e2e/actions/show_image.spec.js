context('Show Image', () => {
  beforeEach(() => {
    cy.open();
    cy.loadTestAssets();
  });

  it('Displays the image correctly', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show image polaroid with fadeIn',
        'One',
      ],
    });

    cy.start();
    cy.get('[data-image="polaroid"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'images').should('deep.equal', ['show image polaroid with fadeIn']);
    cy.wrap(this.monogatari).invoke('history', 'image').should('deep.equal', ['show image polaroid with fadeIn']);
    cy.get('text-box').contains('One');
  });

  it('Displays the image correctly', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show image polaroid with fadeIn',
        'Two',
      ],
    });

    cy.start();
    cy.wrap(this.monogatari).invoke('state', 'images').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'image').should('be.empty');
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('[data-image="polaroid"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'images').should('deep.equal', ['show image polaroid with fadeIn']);
    cy.wrap(this.monogatari).invoke('history', 'image').should('deep.equal', ['show image polaroid with fadeIn']);
    cy.get('text-box').contains('Two');
    cy.rollback();
    cy.get('[data-image="polaroid"]').should('not.exist');
    cy.wrap(this.monogatari).invoke('state', 'images').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'image').should('be.empty');
    cy.get('text-box').contains('One');
  });

  it('Adds the center position by default if none was provided', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show image polaroid',
        'y Tada!',
      ],
    });

    cy.start();
    cy.get('[data-image="polaroid"]').should('have.class', 'center');
    cy.get('[data-image="polaroid"]').should('have.data', 'position', 'center');
  });

  it('Sets the data position property correctly when one is provided', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show image polaroid at left',
        'y Tada!',
      ],
    });

    cy.start();
    cy.get('[data-image="polaroid"]').should('have.class', 'left');
    cy.get('[data-image="polaroid"]').should('have.data', 'position', 'left');
  });

  it('Handles consecutive statements correctly', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show image polaroid with fadeIn',
        'show image christmas with fadeIn',
        'Two',
      ],
    });

    cy.start();
    cy.wrap(this.monogatari).invoke('state', 'images').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'image').should('be.empty');
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('[data-image="polaroid"]').should('be.visible');
    cy.get('[data-image="christmas"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'images').should('deep.equal', ['show image polaroid with fadeIn', 'show image christmas with fadeIn']);
    cy.wrap(this.monogatari).invoke('history', 'image').should('deep.equal', ['show image polaroid with fadeIn', 'show image christmas with fadeIn']);
    cy.get('text-box').contains('Two');
    cy.rollback();
    cy.get('[data-image="polaroid"]').should('not.exist');
    cy.get('[data-image="christmas"]').should('not.exist');
    cy.wrap(this.monogatari).invoke('state', 'images').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'image').should('be.empty');
    cy.get('text-box').contains('One');
  });

  it('Restores state correctly after load', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show image polaroid with fadeIn',
        'show image christmas with fadeIn',
        'One',
        'end',
      ],
    });

    cy.start();
    cy.get('[data-image="polaroid"]').should('be.visible');
    cy.get('[data-image="christmas"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'images').should('deep.equal', ['show image polaroid with fadeIn', 'show image christmas with fadeIn']);
    cy.wrap(this.monogatari).invoke('history', 'image').should('deep.equal', ['show image polaroid with fadeIn', 'show image christmas with fadeIn']);
    cy.get('text-box').contains('One');

    cy.save(1).then(() => {
      cy.proceed();
      cy.get('main-screen').should('be.visible');
      cy.get('[data-image]').should('not.exist');
      cy.wrap(this.monogatari).invoke('state', 'images').should('be.empty');
      cy.wrap(this.monogatari).invoke('history', 'image').should('be.empty');

      cy.load(1).then(() => {
        cy.get('main-screen').should('not.be.visible');
        cy.get('game-screen').should('be.visible');
        cy.get('[data-image="polaroid"]').should('be.visible');
        cy.get('[data-image="christmas"]').should('be.visible');
        cy.wrap(this.monogatari).invoke('state', 'images').should('deep.equal', ['show image polaroid with fadeIn', 'show image christmas with fadeIn']);
        cy.wrap(this.monogatari).invoke('history', 'image').should('deep.equal', ['show image polaroid with fadeIn', 'show image christmas with fadeIn']);
        cy.get('text-box').contains('One');
      });
    });
  });

  it('Shows the image on rollback only when it was previously visible.', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show image polaroid',
        'One',
        'hide image polaroid',
        'show image christmas',
        'Two',
        'Three',
        'hide image christmas',
        'show image polaroid',
        'Four',
      ],
    });

    cy.start();

    cy.get('[data-image="polaroid"]').should('be.visible');
    cy.get('text-box').contains('One');
    cy.proceed();

    cy.get('[data-image="polaroid"]').should('not.exist');
    cy.get('[data-image="christmas"]').should('be.visible');
    cy.get('text-box').contains('Two');
    cy.proceed();

    cy.get('[data-image="polaroid"]').should('not.exist');
    cy.get('[data-image="christmas"]').should('be.visible');
    cy.get('text-box').contains('Three');
    cy.proceed();

    cy.get('[data-image="christmas"]').should('not.exist');
    cy.get('[data-image="polaroid"]').should('be.visible');
    cy.get('text-box').contains('Four');

    cy.rollback();

    cy.get('[data-image="polaroid"]').should('not.exist');
    cy.get('[data-image="christmas"]').should('be.visible');
    cy.get('text-box').contains('Three');

    cy.rollback();

    cy.get('text-box').contains('Two');
    cy.get('[data-image="polaroid"]').should('not.exist');
    cy.get('[data-image="christmas"]').should('be.visible');

    cy.rollback();

    cy.get('[data-image="polaroid"]').should('be.visible');
    cy.get('text-box').contains('One');
  });

  it('Removes only the last copy of an image when going back', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show image polaroid at left',
        'One',
        'show image polaroid at right',
        'Two',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.get('[data-image="polaroid"]').should('have.length', 2);

    cy.rollback();
    cy.get('text-box').contains('One');
    cy.get('[data-image="polaroid"]').should('have.length', 1);
    cy.get('[data-image="polaroid"]').should('have.data', 'position', 'left');
    cy.wrap(this.monogatari).invoke('state', 'images').should('deep.equal', ['show image polaroid at left']);
    cy.wrap(this.monogatari).invoke('history', 'image').should('deep.equal', ['show image polaroid at left']);
  });

  it('Puts an image whose name ends in "at" in the center', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.assets('images', {
      'boat': 'blurry_polaroid.jpg',
    });

    this.monogatari.script({
      'Start': [
        'show image boat with fadeIn',
        'One',
      ],
    });

    cy.start();
    cy.get('[data-image="boat"]').should('be.visible');
    cy.get('[data-image="boat"]').should('have.data', 'position', 'center');
    cy.get('[data-image="boat"]').should('have.class', 'fadeIn');
  });
});
