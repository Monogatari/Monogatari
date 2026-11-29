context('Dialog Log', () => {
  beforeEach(() => {
    cy.open();
    cy.loadTestAssets();
  });

  it('Dims the narrator lines', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'The narrator speaks.',
        'y Yui speaks.',
      ],
    });

    cy.start();
    cy.proceed();

    cy.get('dialog-log [data-spoke="_narrator"] p').should(($paragraph) => {
      const narrator = getComputedStyle($paragraph[0]).color;
      const character = getComputedStyle($paragraph[0].ownerDocument.querySelector('dialog-log [data-spoke="y"] p')).color;

      // The narrator's lines take --main-color, rgba(0, 0, 0, 0.5) by default.
      expect(narrator).to.not.equal(character);
      expect(narrator).to.equal('rgba(0, 0, 0, 0.5)');
    });
  });
});
