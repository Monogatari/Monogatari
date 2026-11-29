context('Show Background', () => {
  beforeEach(() => {
    cy.open();
    cy.loadTestAssets();
  });

  it('Shows a named color with an animation', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show background red with fadeIn',
        'One',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.get('[data-ui="background"]').should('have.css', 'background-color', 'rgb(255, 0, 0)');
    cy.get('[data-ui="background"]').should('have.class', 'fadeIn');
    cy.get('[data-ui="background"]').should('have.class', 'animated');
  });

  it('Shows a scene of a named color with an animation', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show scene blue with fadeIn',
        'One',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.get('[data-ui="background"]').should('have.css', 'background-color', 'rgb(0, 0, 255)');
    cy.get('[data-ui="background"]').should('have.class', 'fadeIn');
  });

  it('Adds only the animation classes to the background', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show background christmas with fadeIn',
        'One',
        'show background #555555 with fadeIn',
        'Two',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.get('[data-ui="background"]').should('have.class', 'fadeIn');
    cy.get('[data-ui="background"]').should('not.have.class', 'with');

    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.get('[data-ui="background"]').should('have.css', 'background-color', 'rgb(85, 85, 85)');
    cy.get('[data-ui="background"]').should('not.have.class', 'with');
    cy.get('[data-ui="background"]').should('not.have.class', '#555555');
  });

  it('Clears the background when going back past the first one', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show background christmas with fadeIn',
        'Two',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.get('[data-ui="background"]').should('have.css', 'background-image', 'url("https://datadyne.hyuchia.com/monogatari/assets/images/christmas.png")');

    cy.rollback();
    cy.get('text-box').contains('One');
    cy.get('[data-ui="background"]').should('have.css', 'background-image', 'none');
    cy.wrap(this.monogatari).invoke('state', 'background').should('equal', '');
    cy.wrap(this.monogatari).invoke('history', 'background').should('be.empty');
  });

  it('Clears the scene when going back past the first one', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show scene christmas with fadeIn',
        'Two',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.wrap(this.monogatari).invoke('state', 'scene').should('equal', 'show scene christmas with fadeIn');

    cy.rollback();
    cy.get('text-box').contains('One');
    cy.get('[data-ui="background"]').should('have.css', 'background-image', 'none');
    cy.wrap(this.monogatari).invoke('state', 'background').should('equal', '');
    cy.wrap(this.monogatari).invoke('state', 'scene').should('equal', '');
    cy.wrap(this.monogatari).invoke('history', 'scene').should('be.empty');
  });

  it('Restores the previous duration when going back', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show background christmas with fadeIn',
        'One',
        'show background red with fadeIn duration 7s',
        'Two',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('text-box').contains('Two');

    cy.get('[data-ui="background"]').should(([background]) => {
      expect(background.style.animationDuration).to.equal('7s');
    });

    cy.rollback();
    cy.get('text-box').contains('One');
    cy.get('[data-ui="background"]').should('have.css', 'background-image', 'url("https://datadyne.hyuchia.com/monogatari/assets/images/christmas.png")');

    cy.get('[data-ui="background"]').should(([background]) => {
      expect(background.style.animationDuration).to.equal('');
    });
  });
});
