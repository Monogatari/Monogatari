context('Proceed and Rollback', () => {
  beforeEach(() => {
    cy.open();
    cy.get('@monogatari').invoke('global', '_didInit').should('equal', true);
  });

  it('Advances once when it is asked to proceed twice in the same moment', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'Two',
        'Three',
        'end',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');

    cy.get('@monogatari').then((monogatari) => {
      const options = { userInitiated: true, skip: false, autoPlay: false };

      // A double click, or a key and a click: both reach the engine before either finished its checks
      monogatari.proceed(options).catch(() => {});
      monogatari.proceed(options).catch(() => {});
    });

    cy.get('text-box').contains('Two');
    cy.wait(300);
    cy.get('@monogatari').invoke('state', 'step').should('equal', 1);
    cy.get('text-box').contains('Two');
  });

  it('Goes back once when it is asked to roll back twice in the same moment', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'Two',
        'Three',
        'end',
      ],
    });

    cy.start();
    cy.proceed();
    cy.proceed();
    cy.get('text-box').contains('Three');

    cy.get('@monogatari').then((monogatari) => {
      monogatari.rollback().catch(() => {});
      monogatari.rollback().catch(() => {});
    });

    cy.get('text-box').contains('Two');
    cy.wait(300);
    cy.get('@monogatari').invoke('state', 'step').should('equal', 1);
  });

  it('Still proceeds one click after another', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'Two',
        'Three',
        'end',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.get('[data-screen="game"]').click();
    cy.get('text-box').contains('Two');
    cy.get('[data-screen="game"]').click();
    cy.get('text-box').contains('Three');
  });
});
