context('Hide Image', () => {
  beforeEach(() => {
    cy.open();
    cy.loadTestAssets();
  });

  it('Hides the image correctly', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show image polaroid with fadeIn',
        'One',
        'hide image polaroid with fadeOut',
        'Two',
      ],
    });

    cy.start();
    cy.get('[data-image="polaroid"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'images').should('deep.equal', ['show image polaroid with fadeIn']);
    cy.wrap(this.monogatari).invoke('history', 'image').should('deep.equal', ['show image polaroid with fadeIn']);
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('[data-image="polaroid"]').should('not.exist');
    cy.wrap(this.monogatari).invoke('state', 'images').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'image').should('deep.equal', ['show image polaroid with fadeIn']);
    cy.get('text-box').contains('Two');
  });

  it('Keeps the position of the image', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show image polaroid at left',
        'One',
        'hide image polaroid with fadeOut',
      ],
    });

    cy.start();
    cy.get('[data-image="polaroid"]').should('have.class', 'left');
    cy.get('[data-image="polaroid"]').should('have.data', 'position', 'left');

    cy.proceed();

    cy.get('[data-image="polaroid"]').should('have.class', 'left');
    cy.get('[data-image="polaroid"]').should('have.data', 'position', 'left');
  });

  it('Forces a new position if one is provided', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show image polaroid at left',
        'One',
        'hide image polaroid at center with fadeOut',
      ],
    });

    cy.start();
    cy.get('[data-image="polaroid"]').should('have.class', 'left');
    cy.get('[data-image="polaroid"]').should('have.data', 'position', 'left');

    cy.proceed();

    cy.get('[data-image="polaroid"]').should('have.class', 'center');
    cy.get('[data-image="polaroid"][data-position="center"]').should('exist');
    cy.get('[data-image="polaroid"]').should('not.exist');
  });

  it('Hides the image correctly and restores it after a rollback', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show image polaroid with fadeIn',
        'One',
        'hide image polaroid with fadeOut',
        'Two',
      ],
    });

    cy.start();
    cy.get('[data-image="polaroid"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'images').should('deep.equal', ['show image polaroid with fadeIn']);
    cy.wrap(this.monogatari).invoke('history', 'image').should('deep.equal', ['show image polaroid with fadeIn']);
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('[data-image="polaroid"]').should('not.exist');
    cy.wrap(this.monogatari).invoke('state', 'images').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'image').should('deep.equal', ['show image polaroid with fadeIn']);
    cy.get('text-box').contains('Two');
    cy.rollback();
    cy.get('[data-image="polaroid"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'images').should('deep.equal', ['show image polaroid with fadeIn']);
    cy.wrap(this.monogatari).invoke('history', 'image').should('deep.equal', ['show image polaroid with fadeIn']);
    cy.get('text-box').contains('One');
  });

  it('Hides the image correctly and restores it after a rollback', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Zero',
        'show image polaroid with fadeIn',
        'One',
        'hide image polaroid with fadeOut',
        'Two',
      ],
    });

    cy.start();
    cy.wrap(this.monogatari).invoke('state', 'images').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'image').should('be.empty');
    cy.get('text-box').contains('Zero');
    cy.proceed();
    cy.get('[data-image="polaroid"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'images').should('deep.equal', ['show image polaroid with fadeIn']);
    cy.wrap(this.monogatari).invoke('history', 'image').should('deep.equal', ['show image polaroid with fadeIn']);
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('[data-image="polaroid"]').should('not.exist');
    cy.wrap(this.monogatari).invoke('state', 'images').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'image').should('deep.equal', ['show image polaroid with fadeIn']);
    cy.get('text-box').contains('Two');
    cy.rollback();
    cy.get('[data-image="polaroid"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'images').should('deep.equal', ['show image polaroid with fadeIn']);
    cy.wrap(this.monogatari).invoke('history', 'image').should('deep.equal', ['show image polaroid with fadeIn']);
    cy.get('text-box').contains('One');
    cy.rollback();
    cy.wrap(this.monogatari).invoke('state', 'images').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'image').should('be.empty');
    cy.get('text-box').contains('Zero');
  });

  it('Handles consecutive statements correctly', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Zero',
        'show image polaroid with fadeIn',
        'show image christmas with fadeIn',
        'One',
        'hide image polaroid with fadeOut',
        'hide image christmas with fadeIn',
        'Two',
      ],
    });

    cy.start();
    cy.wrap(this.monogatari).invoke('state', 'images').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'image').should('be.empty');
    cy.get('text-box').contains('Zero');
    cy.proceed();
    cy.get('[data-image="polaroid"]').should('be.visible');
    cy.get('[data-image="christmas"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'images').should('deep.equal', ['show image polaroid with fadeIn', 'show image christmas with fadeIn']);
    cy.wrap(this.monogatari).invoke('history', 'image').should('deep.equal', ['show image polaroid with fadeIn', 'show image christmas with fadeIn']);
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('[data-image="polaroid"]').should('not.exist');
    cy.get('[data-image="christmas"]').should('not.exist');
    cy.wrap(this.monogatari).invoke('state', 'images').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'image').should('deep.equal', ['show image polaroid with fadeIn', 'show image christmas with fadeIn']);
    cy.get('text-box').contains('Two');
    cy.rollback();
    cy.get('[data-image="polaroid"]').should('be.visible');
    cy.get('[data-image="christmas"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'images').should('deep.equal', ['show image christmas with fadeIn', 'show image polaroid with fadeIn']);
    cy.wrap(this.monogatari).invoke('history', 'image').should('deep.equal', ['show image polaroid with fadeIn', 'show image christmas with fadeIn']);
    cy.get('text-box').contains('One');
    cy.rollback();
    cy.wrap(this.monogatari).invoke('state', 'images').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'image').should('be.empty');
    cy.get('text-box').contains('Zero');
  });

  it('Brings back every copy it hid when going back', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show image polaroid at left',
        'show image polaroid at right',
        'Two copies',
        'hide image polaroid',
        'None left',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Two copies');
    cy.get('[data-image="polaroid"]').should('have.length', 2);

    cy.proceed();
    cy.get('text-box').contains('None left');
    cy.get('[data-image="polaroid"]').should('not.exist');
    cy.wrap(this.monogatari).invoke('state', 'images').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'hideImage').should('deep.equal', [{
      asset: 'polaroid',
      statements: ['show image polaroid at left', 'show image polaroid at right'],
    }]);

    cy.rollback();
    cy.get('text-box').contains('Two copies');
    cy.get('[data-image="polaroid"]').should('have.length', 2);
    cy.get('[data-image="polaroid"][data-position="left"]').should('exist');
    cy.get('[data-image="polaroid"][data-position="right"]').should('exist');
    cy.wrap(this.monogatari).invoke('state', 'images').should('deep.equal', ['show image polaroid at left', 'show image polaroid at right']);
    cy.wrap(this.monogatari).invoke('history', 'hideImage').should('be.empty');
  });

  it('Brings back the last copy shown when going back over a hide from a 2.8 save', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show image polaroid at left',
        'Shown',
        'hide image polaroid',
        'Hidden',
      ],
    });

    cy.start();
    cy.proceed();
    cy.get('text-box').contains('Hidden');

    // A save from 2.8 has no record of what the hide removed
    cy.wrap(this.monogatari).invoke('history', 'hideImage').invoke('splice', 0);

    cy.rollback();
    cy.get('text-box').contains('Shown');
    cy.get('[data-image="polaroid"]').should('have.length', 1);
    cy.wrap(this.monogatari).invoke('state', 'images').should('deep.equal', ['show image polaroid at left']);
  });

  it('Removes the image when the class is not an animation', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show image polaroid',
        'One',
        'hide image polaroid with notAnAnimation',
        'Two',
      ],
    });

    cy.start();
    cy.get('[data-image="polaroid"]').should('be.visible');
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.get('[data-image="polaroid"]').should('not.exist');
  });

  it('Plays the end animation of the image', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show image polaroid with fadeIn end-fadeOut',
        'One',
        'hide image polaroid',
        'Two',
      ],
    });

    cy.start();
    cy.get('[data-image="polaroid"]').should('be.visible');
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.get('[data-image="polaroid"]').should('have.class', 'fadeOut');
    cy.get('[data-image="polaroid"]').should('not.exist');
    cy.wrap(this.monogatari).invoke('state', 'images').should('be.empty');
  });
});
