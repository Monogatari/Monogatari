// The loading screen shown while the game preloads its files.

const centerOf = ($element) => {
  const box = $element[0].getBoundingClientRect();

  return box.left + box.width / 2;
};

context('Loading Screen', () => {
  beforeEach(() => {
    cy.open();
    cy.get('[data-screen="main"]').should('be.visible');
  });

  it('Centers its title and loading bar', function() {
    for (const [width, height] of [[1280, 720], [400, 700]]) {
      cy.viewport(width, height);
      cy.wrap(this.monogatari).invoke('showScreen', 'loading');

      cy.get('loading-screen [data-content="wrapper"]').should(($wrapper) => {
        expect(Math.abs(centerOf($wrapper) - width / 2)).to.be.below(2);
      });

      cy.get('loading-screen [data-content="progress"]').should(($bar) => {
        expect(Math.abs(centerOf($bar) - width / 2)).to.be.below(2);
      });
    }
  });
});
