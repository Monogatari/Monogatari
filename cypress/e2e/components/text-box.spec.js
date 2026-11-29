context('Text Box', () => {
  beforeEach(() => {
    cy.open();
    cy.loadTestAssets();
  });

  it('Right-aligns the line with the rtl class', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'narrator::rtl A short line.',
      ],
    });

    cy.start();
    cy.get('text-box').should('have.class', 'rtl');

    cy.get('text-box [data-ui="say"] .type-writer-container').should(($container) => {
      const appDocument = $container[0].ownerDocument;
      const box = appDocument.querySelector('text-box [data-content="text"]').getBoundingClientRect();
      const range = appDocument.createRange();

      range.selectNodeContents($container[0]);

      const text = range.getBoundingClientRect();

      expect(box.right - text.right).to.be.lessThan(40);
      expect(text.left - box.left).to.be.greaterThan(box.width / 2);
    });
  });

  it('Puts the side image beside the text only with side-image--non-independent', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'y Default layout.',
        'y::side-image--non-independent The other layout.',
      ],
    });

    cy.start();
    cy.get('text-box [data-content="side-image"]').should('have.css', 'grid-row-start', '1');
    cy.proceed();
    cy.get('text-box').should('have.class', 'side-image--non-independent');
    cy.get('text-box [data-content="side-image"]').should('have.css', 'grid-row-start', '2');
    cy.get('text-box [data-content="name"]').should('have.css', 'grid-column-start', '1');
  });

  it('Gives the name and the text half of the box each with side-image--unconstrained', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'y::side-image--unconstrained The other layout.',
      ],
    });

    cy.start();

    cy.get('text-box').should(($box) => {
      const [header, text] = getComputedStyle($box[0]).gridTemplateRows.split(' ').map(parseFloat);

      expect(header).to.be.closeTo(text, 1);
    });

    cy.get('text-box [data-content="name"]').should('have.css', 'align-items', 'flex-end');
  });

  it('Keeps a line on the right with the rtl class in a right-to-left page', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'narrator::rtl A short line.',
      ],
    });

    // The engine sets the page's direction from the language when it starts
    cy.wrap(this.monogatari).invoke('global', '_didInit').should('equal', true);

    cy.document().then((appDocument) => {
      appDocument.documentElement.setAttribute('dir', 'rtl');
    });

    cy.start();
    cy.get('text-box').should('have.class', 'rtl');
    cy.document().its('documentElement').should('have.attr', 'dir', 'rtl');

    // The page already lays the box out right to left: the class swaps nothing back
    cy.get('text-box').should('have.css', 'grid-template-areas', '"header header" "side-image text"');

    cy.get('text-box [data-ui="say"] .type-writer-container').should(($container) => {
      const appDocument = $container[0].ownerDocument;
      const box = appDocument.querySelector('text-box [data-content="text"]').getBoundingClientRect();
      const range = appDocument.createRange();

      range.selectNodeContents($container[0]);

      const text = range.getBoundingClientRect();

      expect(box.right - text.right).to.be.lessThan(40);
    });
  });

  it('Swaps its sides with the rtl class in a left-to-right page', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'narrator::rtl A short line.',
      ],
    });

    cy.start();
    cy.get('text-box').should('have.css', 'grid-template-areas', '"header header" "text side-image"');
  });
});
