context('Centered Dialog', () => {
  beforeEach(() => {
    cy.open();
    cy.loadTestAssets();
  });

  it('Shows a centered line in the text box colors', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show scene #000000',
        'centered Chapter One',
      ],
    });

    cy.start();
    cy.get('centered-dialog').contains('Chapter One');

    cy.get('centered-dialog').should(($dialog) => {
      const style = getComputedStyle($dialog[0]);
      const textBox = getComputedStyle($dialog[0].ownerDocument.querySelector('text-box'));

      expect(style.backgroundColor).to.equal(textBox.backgroundColor);
      expect(style.color).to.equal('rgb(255, 255, 255)');
    });
  });
});
