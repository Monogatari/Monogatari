const beforeInit = (callback) => ({
  onBeforeLoad(win) {
    win.document.addEventListener('DOMContentLoaded', () => callback(win));
  },
});

context('Credits Screen', () => {
  beforeEach(() => {
    cy.visit('./dist/index.html', beforeInit((win) => {
      const monogatari = win.Monogatari.default;

      monogatari.storage({ player: { name: 'Rin', title: '<i>The Bold</i>' } });

      monogatari.configuration('credits', {
        'Story': {
          'Writing': 'Yui',
          'Art': ['Mio', 'Yui'],
        },
        'Music': 'All music by {{player.name}}',
        'Thanks': {
          'Player': '{{player.title}}',
          'Website': '<a href="https://monogatari.io" target="_blank">Monogatari</a>',
        },
      });
    }));

    cy.window().its('Monogatari.default').as('monogatari');
    cy.get('@monogatari').invoke('global', '_didInit').should('equal', true);

    cy.get('main-menu [data-open="credits"]').click();
    cy.get('[data-screen="credits"]').should('be.visible');
  });

  it('Gives a section written as text its heading and its variables', () => {
    cy.get('[data-screen="credits"] [data-content="credits"] h3').should('have.length', 3);
    cy.get('[data-screen="credits"] [data-content="credits"] h3').eq(1).should('have.text', 'Music');
    cy.get('[data-screen="credits"] [data-content="credits"] h3').eq(1).next('div').should('have.text', 'All music by Rin');
  });

  it('Lays out each role and its names with the screen\'s own style', () => {
    cy.get('[data-screen="credits"] [data-content="credits"] p').first().should('have.css', 'display', 'flex');
    cy.get('[data-screen="credits"] [data-content="credits"] p').first().should('have.css', 'justify-content', 'space-between');
  });

  it('Shows a variable\'s value as text and keeps the credits\' own markup', () => {
    cy.get('[data-screen="credits"] [data-content="credits"]').should('contain', '<i>The Bold</i>');
    cy.get('[data-screen="credits"] [data-content="credits"] i').should('not.exist');
    cy.get('[data-screen="credits"] [data-content="credits"] a[href="https://monogatari.io"]').should('contain', 'Monogatari');
  });
});
