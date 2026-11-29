context('Game Screen', () => {
  beforeEach(() => {
    cy.open();
    cy.get('@monogatari').invoke('global', '_didInit').should('equal', true);

    cy.get('@monogatari').then((monogatari) => {
      monogatari.setting('TypeAnimation', false);
      monogatari.script({
        'Start': [
          'One',
          'Two',
          'Three',
          'end',
        ],
      });
    });
  });

  const addButton = (monogatari, { action, result, markup }) => {
    cy.window().then((win) => {
      win.rings = 0;

      monogatari.registerListener(action, {
        callback: () => {
          win.rings += 1;

          return result;
        },
      });

      const panel = win.document.createElement('div');

      panel.setAttribute('style', 'position: absolute; top: 40%; left: 40%; z-index: 100;');
      panel.innerHTML = markup;
      win.document.querySelector('[data-screen="game"]').appendChild(panel);
    });
  };

  it('Advances when the player clicks the screen', () => {
    cy.start();
    cy.get('text-box').contains('One');
    cy.get('[data-screen="game"]').click();
    cy.get('text-box').contains('Two');
  });

  it('Doesn\'t advance when the player clicks a button with a data-action inside it', function() {
    cy.start();
    cy.get('text-box').contains('One');
    addButton(this.monogatari, { action: 'ring-bell', result: undefined, markup: '<button data-action="ring-bell">Ring</button>' });

    cy.get('[data-action="ring-bell"]').click();
    cy.window().its('rings').should('equal', 1);
    cy.wait(300);
    cy.get('@monogatari').invoke('state', 'step').should('equal', 0);
  });

  it('Doesn\'t advance when the button\'s listener lets the event go on', function() {
    cy.start();
    cy.get('text-box').contains('One');
    addButton(this.monogatari, { action: 'ring-bell', result: true, markup: '<button data-action="ring-bell">Ring</button>' });

    cy.get('[data-action="ring-bell"]').click();
    cy.window().its('rings').should('equal', 1);
    cy.wait(300);
    cy.get('@monogatari').invoke('state', 'step').should('equal', 0);
  });

  it('Doesn\'t advance when the player clicks inside such a button', function() {
    cy.start();
    cy.get('text-box').contains('One');
    addButton(this.monogatari, { action: 'ring-bell', result: undefined, markup: '<button data-action="ring-bell"><span class="label">Ring</span></button>' });

    cy.get('[data-action="ring-bell"] .label').click();
    cy.window().its('rings').should('equal', 1);
    cy.wait(300);
    cy.get('@monogatari').invoke('state', 'step').should('equal', 0);
  });

  it('Doesn\'t advance when the player clicks a quick menu button', () => {
    cy.start();
    cy.get('text-box').contains('One');

    // Back on the first line has nothing to go back to, so only the click itself could move the game
    cy.get('[data-component="quick-menu"] [data-action="back"]').click();
    cy.wait(300);
    cy.get('@monogatari').invoke('state', 'step').should('equal', 0);
    cy.get('text-box').contains('One');
  });
});
