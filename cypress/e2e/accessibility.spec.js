// What a screen reader gets from the engine: names for the controls that show
// only an icon or sit away from their label, descriptions of character
// sprites, and new dialog lines read from a hidden live region.

const accessibleNameOf = (element) => {
  const labelledBy = element.getAttribute('aria-labelledby');

  if (labelledBy) {
    return labelledBy.split(' ').map((id) => element.ownerDocument.getElementById(id)?.textContent.trim()).join(' ');
  }

  return element.getAttribute('aria-label') ?? element.textContent.trim();
};

context('Accessibility', () => {
  beforeEach(() => {
    cy.open();
    cy.loadTestAssets();

    // The components are ready once the main menu shows.
    cy.get('[data-screen="main"]').should('be.visible');
  });

  it('Gives every screen\'s back button a name', () => {
    for (const screen of ['settings', 'load', 'save', 'help', 'credits']) {
      cy.get(`[data-screen="${screen}"] [data-action="back"]`).then(($button) => {
        expect($button.prop('tagName')).to.equal('BUTTON');
        expect(accessibleNameOf($button[0])).to.equal('Back');
      });
    }
  });

  it('Keeps the gallery\'s back button a button with a name', () => {
    // The starter game has no gallery images, so the engine removes its gallery
    // screen when it starts: add one to see what it renders.
    cy.get('visual-novel').then(($root) => {
      $root[0].appendChild($root[0].ownerDocument.createElement('gallery-screen'));
    });

    cy.get('gallery-screen [data-action="back"]').then(($button) => {
      expect($button.prop('tagName')).to.equal('BUTTON');
      expect(accessibleNameOf($button[0])).to.equal('Back');
    });
  });

  it('Names the settings screen\'s sliders after the text above them', () => {
    const sliders = {
      '[data-action="set-volume"][data-target="music"]': 'Music Volume',
      '[data-action="set-volume"][data-target="sound"]': 'Sound Volume',
      '[data-action="set-volume"][data-target="voice"]': 'Voice Volume',
      '[data-action="set-volume"][data-target="video"]': 'Video Volume',
      '[data-action="set-text-speed"]': 'Text Speed',
      '[data-action="set-auto-play-speed"]': 'Autoplay Speed',
    };

    for (const [selector, name] of Object.entries(sliders)) {
      cy.get(`[data-screen="settings"] ${selector}`).then(($slider) => {
        expect(accessibleNameOf($slider[0])).to.equal(name);
      });
    }
  });

  it('Names the quick menu\'s buttons on a narrow screen, where only their icons show', function() {
    cy.viewport(360, 640);
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Hello.',
        'end',
      ],
    });

    cy.start();
    cy.get('[data-component="quick-menu"] [data-string="Save"]').should('not.be.visible');

    // A hidden label doesn't name the button it's in: the button has to point at it.
    cy.get('[data-component="quick-menu"] [data-action="open-screen"][data-open="save"]').should('have.attr', 'aria-labelledby').then(() => {
      cy.get('[data-component="quick-menu"] [data-action="open-screen"][data-open="save"]').then(($button) => {
        expect(accessibleNameOf($button[0])).to.equal('Save');
      });
    });
  });

  it('Keeps the quick menu\'s button names in the player\'s language', function() {
    cy.viewport(360, 640);
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Hello.',
        'end',
      ],
    });

    cy.start();
    cy.wrap(this.monogatari).invoke('preference', 'Language', 'Español');
    cy.wrap(this.monogatari).invoke('localize');

    cy.get('[data-component="quick-menu"] [data-action="open-screen"][data-open="save"]').should('have.attr', 'aria-labelledby').then(() => {
      cy.get('[data-component="quick-menu"] [data-action="open-screen"][data-open="save"]').then(($button) => {
        expect(accessibleNameOf($button[0])).to.equal('Guardar');
      });
    });
  });

  it('Describes a character\'s sprite with the character\'s name and the sprite\'s name', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y normal at center',
        'y Hello.',
        'show character y happy at center',
        'y Better now.',
        'end',
      ],
    });

    cy.start();
    cy.get('[data-character="y"]').should('have.attr', 'alt', 'Yui, normal');
    cy.proceed();
    cy.get('[data-character="y"]').should('have.attr', 'alt', 'Yui, happy');
    cy.rollback();
    cy.get('[data-character="y"]').should('have.attr', 'alt', 'Yui, normal');
  });

  it('Reads each new line with its speaker\'s name from a live region', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'y Hello <b>there</b>.',
        'A narrator line.',
        'centered A centered line.',
        'end',
      ],
    });

    cy.start();
    cy.get('[data-ui="announcer"]').should('have.attr', 'aria-live', 'polite');
    cy.get('[data-ui="announcer"]').should('have.text', 'Yui: Hello there.');
    cy.proceed();
    cy.get('[data-ui="announcer"]').should('have.text', 'A narrator line.');
    cy.proceed();
    cy.get('[data-ui="announcer"]').should('have.text', 'A centered line.');
    cy.rollback();
    cy.get('[data-ui="announcer"]').should('have.text', 'A narrator line.');
  });

  it('Reads the whole line at once while the text box types it', function() {
    // 50 letters, 50 milliseconds apart: the text box types for 2.5 seconds.
    this.monogatari.setting('TypeAnimation', true);
    this.monogatari.preference('TextSpeed', 50);
    this.monogatari.script({
      'Start': [
        'y This line types out slowly, one letter at a time.',
        'end',
      ],
    });

    cy.start();
    cy.get('[data-ui="announcer"]', { timeout: 1000 }).should('have.text', 'Yui: This line types out slowly, one letter at a time.');
  });

  it('Lets players pinch to zoom the starter game', () => {
    cy.get('meta[name="viewport"]').should('have.attr', 'content').and('not.match', /user-scalable=no|maximum-scale/);
    cy.get('body').should('have.css', 'touch-action', 'manipulation');
  });
});
