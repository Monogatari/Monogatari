context('Gallery', () => {
  beforeEach(() => {
    // The gallery screen removes itself when the game starts without
    // gallery images, so they're declared before the engine initializes.
    cy.visit('./dist/index.html', {
      onBeforeLoad(win) {
        win.addEventListener('DOMContentLoaded', () => {
          win.Monogatari.default.assets('gallery', {
            'polaroid': 'blurry_polaroid.jpg',
            'christmas': 'christmas.png',
          });
        });
      },
    });

    cy.window().its('Monogatari.default').as('monogatari');
    cy.window().its('Monogatari.default.debug').invoke('level', 5);
    cy.loadTestAssets();
  });

  beforeEach(() => {
    // Gallery unlocks are kept between games, so each test starts from none.
    cy.get('gallery-screen').should(($gallery) => {
      expect($gallery[0].setState).to.be.a('function');
    }).then(($gallery) => {
      $gallery[0].setState({ unlocked: [] });
    });
  });

  it('Unlocks an image', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'gallery unlock polaroid',
        'Two',
      ],
    });

    cy.start();
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.get('gallery-screen').its('0.state.unlocked').should('deep.equal', ['polaroid']);
  });

  it('Keeps one entry when an image is unlocked twice', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'gallery unlock polaroid',
        'gallery unlock polaroid',
        'Two',
      ],
    });

    cy.start();
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.get('gallery-screen').its('0.state.unlocked').should('deep.equal', ['polaroid']);
  });

  it('Locks the image again when going back over the unlock', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'gallery unlock polaroid',
        'Two',
      ],
    });

    cy.start();
    cy.proceed();
    cy.get('gallery-screen').its('0.state.unlocked').should('deep.equal', ['polaroid']);

    cy.rollback();
    cy.get('text-box').contains('One');
    cy.get('gallery-screen').its('0.state.unlocked').should('deep.equal', []);
  });

  it('Keeps an image that was already unlocked when going back over its unlock', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'gallery unlock polaroid',
        'Two',
      ],
    });

    cy.get('gallery-screen').then(($gallery) => {
      $gallery[0].setState({ unlocked: ['polaroid'] });
    });

    cy.start();
    cy.proceed();
    cy.get('text-box').contains('Two');

    cy.rollback();
    cy.get('text-box').contains('One');
    cy.get('gallery-screen').its('0.state.unlocked').should('deep.equal', ['polaroid']);
  });

  it('Unlocks the image again when going back over a lock', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'gallery lock polaroid',
        'Two',
      ],
    });

    cy.get('gallery-screen').then(($gallery) => {
      $gallery[0].setState({ unlocked: ['polaroid'] });
    });

    cy.start();
    cy.proceed();
    cy.get('gallery-screen').its('0.state.unlocked').should('deep.equal', []);

    cy.rollback();
    cy.get('text-box').contains('One');
    cy.get('gallery-screen').its('0.state.unlocked').should('deep.equal', ['polaroid']);
  });

  it('Keeps an image that was already locked when going back over its lock', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'gallery lock polaroid',
        'Two',
      ],
    });

    cy.start();
    cy.proceed();
    cy.get('text-box').contains('Two');

    cy.rollback();
    cy.get('text-box').contains('One');
    cy.get('gallery-screen').its('0.state.unlocked').should('deep.equal', []);
  });
});
