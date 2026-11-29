context('Hide Canvas', () => {
  beforeEach(() => {
    cy.open();
    cy.loadTestAssets();
    cy.window().its('Monogatari.default').as('monogatari');
  });

  it('Removes canvas element when it gets hidden by the script', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show canvas stars displayable with fadeIn',
        'wait 100',
        'hide canvas stars with fadeOut',
        'y Tada!',
      ],
    });

    cy.start();
    cy.wait(100);
    cy.get('[canvas="stars"]').should('not.exist');
  });

  it('Restores canvas element when rolling back', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show canvas stars displayable with fadeIn',
        'One',
        'hide canvas stars with fadeOut',
        'y Tada!',
      ],
    });

    cy.start();
    cy.wrap(this.monogatari).invoke('state', 'canvas').should('deep.equal', ['show canvas stars displayable with fadeIn']);

    cy.proceed();
    cy.get('[canvas="stars"]').should('not.exist');
    cy.wrap(this.monogatari).invoke('state', 'canvas').should('deep.equal', []);
    cy.rollback();
    cy.get('[canvas="stars"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'canvas').should('deep.equal', ['show canvas stars displayable with fadeIn']);
  });

  it('Restores canvas element when rolling back', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show canvas stars displayable with fadeIn',
        'show canvas square displayable with fadeIn',
        'Two',
        'hide canvas square with fadeOut',
        'hide canvas stars with fadeOut',
        'Three',
      ],
    });

    cy.start();
    cy.wrap(this.monogatari).invoke('state', 'canvas').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'canvas').should('be.empty');
    cy.get('text-box').contains('One');

    cy.proceed();
    cy.get('[canvas="stars"]').should('be.visible');
    cy.get('[canvas="square"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'canvas').should('deep.equal', ['show canvas stars displayable with fadeIn', 'show canvas square displayable with fadeIn']);
    cy.wrap(this.monogatari).invoke('history', 'canvas').should('deep.equal', ['show canvas stars displayable with fadeIn', 'show canvas square displayable with fadeIn']);
    cy.get('text-box').contains('Two');

    cy.proceed();
    cy.get('[canvas="stars"]').should('not.exist');
    cy.get('[canvas="square"]').should('not.exist');
    cy.wrap(this.monogatari).invoke('state', 'canvas').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'canvas').should('deep.equal', ['show canvas stars displayable with fadeIn', 'show canvas square displayable with fadeIn']);
    cy.get('text-box').contains('Three');

    cy.rollback();
    cy.get('[canvas="stars"]').should('be.visible');
    cy.get('[canvas="square"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'canvas').should('deep.equal', ['show canvas stars displayable with fadeIn', 'show canvas square displayable with fadeIn']);
    cy.wrap(this.monogatari).invoke('history', 'canvas').should('deep.equal', ['show canvas stars displayable with fadeIn', 'show canvas square displayable with fadeIn']);
    cy.get('text-box').contains('Two');

    cy.rollback();

    cy.wrap(this.monogatari).invoke('state', 'canvas').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'canvas').should('be.empty');
    cy.get('text-box').contains('One');
  });

  it('Stops, removes and forgets one canvas when the same object is shown twice', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show canvas stars background',
        'show canvas stars displayable',
        'One',
        'hide canvas stars',
        'Two',
      ],
    });

    cy.start();
    cy.get('[canvas="stars"]').should('have.length', 2);
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.get('[canvas="stars"]').should('have.length', 1);
    cy.wrap(this.monogatari).invoke('state', 'canvas').should('deep.equal', ['show canvas stars displayable']);
    cy.get('[canvas="stars"][mode="displayable"]').should('exist');
  });

  it('Removes the canvas at once when the class given animates nothing', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show canvas square displayable',
        'One',
        'hide canvas square with nothing',
        'Two',
      ],
    });

    cy.start();
    cy.get('[canvas="square"]').should('be.visible');
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.get('[canvas="square"]').should('not.exist');
  });

  it('Takes the classes written without with', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show canvas square displayable',
        'One',
        'hide canvas square fadeOut',
        'Two',
      ],
    });

    cy.start();
    cy.get('[canvas="square"]').should('be.visible');
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.get('[canvas="square"]').should('have.class', 'fadeOut').and('have.attr', 'data-visibility', 'invisible');
    cy.get('[canvas="square"]').should('not.exist');
  });

  it('Shows again, in its own mode, the canvas a hide removed when going back', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show canvas stars background',
        'show canvas stars displayable',
        'One',
        'hide canvas stars',
        'Two',
      ],
    });

    cy.start();
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.get('[canvas="stars"]').should('have.length', 1);

    cy.rollback();
    cy.get('text-box').contains('One');
    cy.get('[canvas="stars"][mode="background"]').should('have.length', 1);
    cy.get('[canvas="stars"][mode="displayable"]').should('have.length', 1);
    cy.wrap(this.monogatari).invoke('state', 'canvas').should('have.members', ['show canvas stars background', 'show canvas stars displayable']);
  });

  it('Records nothing for a canvas its own code hides', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show canvas square displayable',
        'One',
        function() {
          this.run('hide canvas square', false);

          return true;
        },
        'Two',
      ],
    });

    cy.start();
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.get('[canvas="square"]').should('not.exist');
    cy.wrap(this.monogatari).invoke('history', 'hideCanvas').should('be.empty');
  });
});
