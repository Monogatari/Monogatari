context('Message', () => {
  beforeEach(() => {
    cy.open();
    cy.window().its('monogatari').invoke('global', '_didInit').should('equal', true);

    // A language an earlier test picked can still be stored
    cy.window().its('monogatari').then((monogatari) => {
      if (monogatari.preference('Language') !== 'English') {
        monogatari.preference('Language', 'English');
        monogatari.localize();
      }
    });
  });

  afterEach(function() {
    this.monogatari.preference('Language', 'English');
  });

  it('shows a button label written as text', function() {
    this.monogatari.action('Message').messages({
      'Letter': {
        title: 'A letter',
        body: 'It has no sender.',
        actionString: 'Fold the letter',
      },
    });
    this.monogatari.script({
      'Start': ['show message Letter', 'end'],
    });

    cy.start();
    cy.get('message-modal [data-action="close"]').should('have.text', 'Fold the letter');
    cy.get('message-modal [data-action="close"]').should('not.have.attr', 'data-string');
  });

  it('translates a button label written as a key again after a language change', function() {
    this.monogatari.action('Message').messages({
      'Letter': {
        title: 'A letter',
        body: 'It has no sender.',
        actionString: 'Cancel',
      },
    });
    this.monogatari.script({
      'Start': ['show message Letter', 'end'],
    });

    cy.start();
    cy.get('message-modal [data-action="close"]').should('have.text', 'Cancel');

    cy.then(() => {
      this.monogatari.preference('Language', 'Español');
      this.monogatari.localize();
    });

    cy.get('message-modal [data-action="close"]').should('have.text', 'Cancelar');
  });

  it('shows Close in the player\'s language when no label is given', function() {
    this.monogatari.preference('Language', 'Español');
    this.monogatari.action('Message').messages({
      'Letter': {
        title: 'A letter',
        body: 'It has no sender.',
      },
    });
    this.monogatari.script({
      'Start': ['show message Letter', 'end'],
    });

    cy.start();
    cy.get('message-modal [data-action="close"]').should('have.text', 'Cerrar');
  });

  it('shows variables as text and keeps the message\'s own markup', function() {
    this.monogatari.storage({ player: { name: '<i>Kim</i>' } });
    this.monogatari.action('Message').messages({
      'Letter': {
        title: 'For {{player.name}}',
        body: '<b>Dear</b> {{player.name}},',
      },
    });
    this.monogatari.script({
      'Start': ['show message Letter', 'end'],
    });

    cy.start();
    cy.get('message-modal [data-content="title"]').should('have.text', 'For <i>Kim</i>');
    cy.get('message-modal [data-content="body"] b').should('have.text', 'Dear');
    cy.get('message-modal [data-content="body"] i').should('not.exist');
    cy.get('message-modal [data-content="body"]').should('have.text', 'Dear <i>Kim</i>,');
  });
});
