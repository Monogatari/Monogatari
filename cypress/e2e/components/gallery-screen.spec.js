const beforeInit = (callback) => ({
  onBeforeLoad(win) {
    win.document.addEventListener('DOMContentLoaded', () => callback(win));
  },
});

context('Gallery Screen', () => {
  it('Shows locked and unlocked pictures as cards the player can see', () => {
    cy.visit('./dist/index.html', beforeInit((win) => {
      const monogatari = win.Monogatari.default;

      monogatari.settings({
        AssetsPath: Object.assign({}, monogatari.setting('AssetsPath'), {
          root: 'https://datadyne.hyuchia.com/monogatari/assets',
          gallery: 'images',
        }),
      });

      monogatari.assets('gallery', {
        'christmas': 'christmas.png',
        'polaroid': 'blurry_polaroid.jpg',
      });
    }));

    cy.window().its('Monogatari.default').as('monogatari');
    cy.get('@monogatari').invoke('global', '_didInit').should('equal', true);

    cy.get('gallery-screen').then(($gallery) => {
      $gallery.get(0).setState({ unlocked: ['christmas'] });
    });

    cy.get('main-menu [data-open="gallery"]').click();
    cy.get('[data-screen="gallery"]').should('be.visible');

    cy.get('[data-screen="gallery"] figure[data-image="christmas"]').should('be.visible').then(($card) => {
      expect($card.outerWidth()).to.be.greaterThan(100);
    });

    cy.get('[data-screen="gallery"] [data-ui="gallery"] figure:not([data-image])').should('be.visible').then(($card) => {
      expect($card.outerWidth()).to.be.greaterThan(100);
    });

    cy.get('[data-screen="gallery"] figure[data-image="christmas"]').click();
    cy.get('[data-ui="image-viewer"]').should('have.class', 'modal--active');
  });
});
