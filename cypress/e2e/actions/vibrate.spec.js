context('Vibrate', () => {
  beforeEach(() => {
    cy.open();
    cy.loadTestAssets();
  });

  it('Vibrates with the pattern and goes on', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'vibrate 100 200 300',
        'Two',
      ],
    });

    cy.window().then((win) => {
      cy.stub(win.navigator, 'vibrate').returns(true).as('vibrate');
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.get('@vibrate').should('have.been.calledWith', [100, 200, 300]);
  });

  it('Goes on in a browser without vibration', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'vibrate 400',
        'Two',
      ],
    });

    cy.window().then((win) => {
      Object.defineProperty(win.navigator, 'vibrate', { value: undefined, configurable: true });
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.get('.fancy-error').should('not.exist');
  });

  it('Shows an error naming the statement when a time is not a number', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'vibrate long',
        'Two',
      ],
    });

    cy.window().then((win) => {
      cy.stub(win.navigator, 'vibrate').returns(true);
    });

    cy.start();
    cy.proceed();
    cy.get('.fancy-error').should('be.visible');
    cy.get('.fancy-error').contains('vibrate long');
    cy.get('.fancy-error').should('not.contain', 'undefined');
  });

  it('Shows the error for a time that is not a number in a browser without vibration', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'vibrate long',
        'Two',
      ],
    });

    cy.window().then((win) => {
      Object.defineProperty(win.navigator, 'vibrate', { value: undefined, configurable: true });
    });

    cy.start();
    cy.proceed();
    cy.get('.fancy-error').contains('vibrate long');
    cy.get('.fancy-error button').click();
    cy.get('text-box').contains('Two');
  });

  it('Does not show its error again when going back over it', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'vibrate long',
        'Two',
      ],
    });

    cy.window().then((win) => {
      cy.stub(win.navigator, 'vibrate').returns(true);
    });

    cy.start();
    cy.proceed();
    cy.get('.fancy-error button').click();
    cy.get('.fancy-error').should('not.exist');
    cy.get('text-box').contains('Two');

    cy.rollback();
    cy.get('text-box').contains('One');
    cy.get('.fancy-error').should('not.exist');
  });
});
