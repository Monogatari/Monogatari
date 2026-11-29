context('Hide Character', () => {
  beforeEach(() => {
    cy.open();
    cy.loadTestAssets();
  });

  it('Removes the character', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y happy with fadeIn',
        'y Hi!',
        'hide character y with fadeOut',
        'y Goodbye!',
      ],
    });

    cy.start();
    cy.get('[data-sprite="happy"]').should('be.visible');
    cy.get('[data-sprite="happy"]').should('have.class', 'fadeIn');

    cy.proceed();
    cy.get('[data-sprite="happy"]').should('not.exist');
  });

  it('Shows an error if the character was not being shown.', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'hide character y with fadeOut',
        'y Goodbye!',
      ],
    });

    cy.start();
    cy.get('.fancy-error').should('be.visible');
  });

  it('Keeps the position of a character', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y happy at left with fadeIn',
        'y Hi!',
        'hide character y with fadeOut',
        'y Goodbye!',
      ],
    });

    cy.start();
    cy.get('[data-sprite="happy"]').should('be.visible');
    cy.get('[data-sprite="happy"]').should('have.class', 'fadeIn');
    cy.get('[data-sprite="happy"]').should('have.class', 'left');
    cy.get('[data-sprite="happy"]').should('have.data', 'position', 'left');

    cy.proceed();
    cy.get('[data-sprite="happy"]').should('have.class', 'left');
    cy.get('[data-sprite="happy"]').should('have.data', 'position', 'left');
    cy.get('[data-sprite="happy"]').should('not.exist');
  });

  it('Forces a new position if one is provided', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y happy at left with fadeIn',
        'y Hi!',
        'hide character y at center with fadeOut duration 2s',
        'y Goodbye!',
      ],
    });

    cy.start();
    cy.get('[data-sprite="happy"]').should('be.visible');
    cy.get('[data-sprite="happy"]').should('have.class', 'fadeIn');
    cy.get('[data-sprite="happy"]').should('have.class', 'left');
    cy.get('[data-sprite="happy"]').should('have.data', 'position', 'left');

    cy.proceed();
    cy.get('[data-sprite="happy"]').should('have.class', 'center');
    cy.get('[data-sprite="happy"][data-position="center"]').should('exist');
    cy.get('[data-sprite="happy"]').should('not.have.class', 'left');
    cy.get('[data-sprite="happy"]').should('not.exist');
  });

  it('Engages the end-animation once the main one is over.', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y normal at center with fadeIn end-fadeOut',
        'y Tada!',
        'hide character y',
        'wait 5000',

        // 'show character y happy with rollInLeft',
      ],
    });

    cy.start();

    cy.get('[data-sprite="normal"]').should('be.visible');
    cy.proceed();
    cy.get('[data-sprite="normal"]').should('not.exist');
  });

  it('Makes the character show up again when rolled back.', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y normal at center with fadeIn end-fadeOut',
        'Before',
        'hide character y with left',
        'After',

        // 'show character y happy with rollInLeft',
      ],
    });

    cy.start();

    cy.get('[data-sprite="normal"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'characters').should('deep.equal', ['show character y normal at center with fadeIn end-fadeOut']);
    cy.wrap(this.monogatari).invoke('history', 'character').should('deep.equal', [
      {
        statement: 'show character y normal at center with fadeIn end-fadeOut',
        previous: null,
      },
    ]);
    cy.get('text-box').contains('Before');
    cy.proceed();
    cy.get('[data-sprite="normal"]').should('not.exist');
    cy.wrap(this.monogatari).invoke('history', 'character').should('deep.equal', [
      {
        statement: 'show character y normal at center with fadeIn end-fadeOut',
        previous: null,
      },
    ]);
    cy.wrap(this.monogatari).invoke('state', 'characters').should('be.empty');
    cy.get('text-box').contains('After');
    cy.rollback();
    cy.get('[data-sprite="normal"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'characters').should('deep.equal', ['show character y normal at center with fadeIn end-fadeOut']);
    cy.wrap(this.monogatari).invoke('history', 'character').should('deep.equal', [
      {
        statement: 'show character y normal at center with fadeIn end-fadeOut',
        previous: null,
      },
    ]);
    cy.get('text-box').contains('Before');
  });

  it('Shows an error naming the statement when the character does not exist', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'hide character nobody',
        'Two',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('.fancy-error').should('be.visible');
    cy.get('.fancy-error').contains('The character "nobody" does not exist');
    cy.get('.fancy-error').contains('hide character nobody');
  });

  it('Removes the character when the class is not an animation', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y happy',
        'One',
        'hide character y with notAnAnimation',
        'Two',
      ],
    });

    cy.start();
    cy.get('[data-sprite="happy"]').should('be.visible');
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.get('[data-character="y"]').should('not.exist');
  });

  it('Removes the character when only a position is given', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y happy at left',
        'One',
        'hide character y at right',
        'Two',
      ],
    });

    cy.start();
    cy.get('[data-sprite="happy"]').should('be.visible');
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.get('[data-character="y"]').should('not.exist');
  });

  it('Plays an end animation with a hyphenated name', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y normal with fadeIn end-shake-hard',
        'One',
        'hide character y',
        'Two',
      ],
    });

    cy.start();
    cy.get('[data-sprite="normal"]').should('be.visible');
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.get('[data-sprite="normal"]').should('have.class', 'shake-hard');
    cy.get('[data-sprite="normal"]').should('not.exist');
  });
});
