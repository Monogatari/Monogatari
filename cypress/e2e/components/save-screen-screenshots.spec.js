context('Save Screen Screenshots', () => {
  beforeEach(() => {
    cy.open();
    cy.clearStorage();
  });

  it('Saves without screenshot when Screenshots setting is false', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.setting('Screenshots', false);
    this.monogatari.script({
      'Start': [
        'show scene #333333 with fadeIn',
        'Hello world',
        'end',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Hello world');
    cy.get('[data-action="open-screen"][data-open="save"]').click();
    cy.get('[data-action="save"]').click();

    cy.get('[data-component="save-screen"] [data-component="save-slot"]').should('have.length', 1);
  });

  it('Creates a save slot when Screenshots is enabled', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.setting('Screenshots', true);
    this.monogatari.script({
      'Start': [
        'show scene #333333 with fadeIn',
        'Hello world',
        'end',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Hello world');
    cy.get('[data-action="open-screen"][data-open="save"]').click();
    cy.get('[data-action="save"]').click();

    cy.get('[data-component="save-screen"] [data-component="save-slot"]').should('have.length', 1);
  });

  it('Does not include __screenshot keys as save slots', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.setting('Screenshots', true);
    this.monogatari.script({
      'Start': [
        'show scene #333333 with fadeIn',
        'Hello world',
        'end',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Hello world');
    cy.get('[data-action="open-screen"][data-open="save"]').click();
    cy.get('[data-action="save"]').click();

    cy.get('[data-component="save-screen"] [data-component="save-slot"]').should('have.length', 1);
  });

  it('Falls back to scene image when screenshot capture fails', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.setting('Screenshots', true);

    // Override onSaveScreenshot to simulate failure
    this.monogatari.onSaveScreenshot = async () => {
      throw new Error('Simulated failure');
    };

    this.monogatari.script({
      'Start': [
        'show scene #333333 with fadeIn',
        'Hello world',
        'end',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Hello world');
    cy.get('[data-action="open-screen"][data-open="save"]').click();
    cy.get('[data-action="save"]').click();

    // Slot should still be created despite screenshot failure
    cy.get('[data-component="save-screen"] [data-component="save-slot"]').should('have.length', 1);
  });

  it('Keeps a picture for every save made in one visit to the save screen', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.setting('Screenshots', true);
    this.monogatari.script({
      'Start': [
        'show scene #333333 with fadeIn',
        'Hello world',
        'end',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Hello world');
    cy.get('[data-action="open-screen"][data-open="save"]').click();
    cy.get('[data-action="save"]').click();
    cy.get('[data-component="save-screen"] [data-component="save-slot"]').should('have.length', 1);
    cy.get('[data-action="save"]').click();
    cy.get('[data-component="save-screen"] [data-component="save-slot"]').should('have.length', 2);

    cy.then(() => this.monogatari.Storage.keys()).then((keys) => {
      const saves = keys.filter((key) => key.indexOf('Save_') === 0);

      expect(saves).to.have.length(2);

      return Promise.all(saves.map((key) => this.monogatari.Storage.get(key)));
    }).then((saves) => {
      for (const save of saves) {
        expect(save.screenshot).to.be.a('string');
      }
    });

    cy.get('[data-component="save-screen"] [data-component="save-slot"] [data-content="background"]').each(($background) => {
      expect($background.attr('style')).to.match(/background-image: url\((blob|data):/);
    });
  });
});

context('Save Screen Screenshots with LocalStorage', () => {
  beforeEach(() => {
    cy.openWithOptions((body) => body.replace("'Adapter': 'IndexedDB'", "'Adapter': 'LocalStorage'"));
    cy.clearStorage();
  });

  it('Keeps the picture apart from the save', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.setting('Screenshots', true);
    this.monogatari.script({
      'Start': [
        'show scene #333333 with fadeIn',
        'Hello world',
        'end',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Hello world');
    cy.get('[data-action="open-screen"][data-open="save"]').click();
    cy.get('[data-action="save"]').click();

    cy.get('[data-component="save-screen"] [data-component="save-slot"]').should('have.length', 1);
    cy.get('[data-component="save-screen"] [data-component="save-slot"] [data-content="background"]').should('have.attr', 'style').and('match', /background-image: url\((blob|data):/);

    cy.then(() => {
      const keys = Object.keys(localStorage).filter((key) => key.indexOf('my-visual-novel::GameData::') === 0);

      expect(keys.some((key) => /_Save_\d+$/.test(key))).to.equal(true);
      expect(keys.some((key) => key.indexOf('__screenshot') > -1)).to.equal(false);
    });
  });
});
