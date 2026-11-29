// Runs a callback once the page's scripts have loaded, before js/main.js calls monogatari.init (),
// the way a game's own js/script.js or the top of js/main.js would.
const beforeInit = (callback) => ({
  onBeforeLoad(win) {
    win.document.addEventListener('DOMContentLoaded', () => callback(win));
  },
});

const openBeforeInit = (callback) => {
  cy.visit('./dist/index.html', beforeInit(callback));
  cy.window().its('Monogatari.default').as('monogatari');
  cy.get('@monogatari').invoke('global', '_didInit').should('equal', true);
};

context('Main Menu', () => {
  it('Adds a button from the menu helpers before the game starts', () => {
    openBeforeInit((win) => {
      const monogatari = win.Monogatari.default;

      monogatari.translation('English', { Website: 'Website' });

      monogatari.component('main-menu').addButton({
        string: 'Website',
        icon: 'fas fa-globe',
        data: { action: 'open-website' },
      });

      monogatari.component('main-menu').removeButton('Help');
    });

    cy.get('main-menu button').should('have.length', 4);
    cy.get('main-menu button').last().should('have.attr', 'data-action', 'open-website').and('contain', 'Website');
    cy.get('main-menu [data-open="help"]').should('not.exist');
  });

  it('Adds a quick menu button from the menu helpers before the game starts', () => {
    openBeforeInit((win) => {
      const monogatari = win.Monogatari.default;

      monogatari.translation('English', { Bookmark: 'Bookmark' });

      monogatari.component('quick-menu').addButtonAfter('Save', {
        string: 'Bookmark',
        icon: 'fas fa-bookmark',
        data: { action: 'bookmark' },
      });
    });

    cy.get('quick-menu [data-action="open-screen"][data-open="save"] + [data-action="bookmark"]').should('exist');
  });

  it('Draws no icon for a button that has none', () => {
    cy.open();
    cy.get('@monogatari').invoke('global', '_didInit').should('equal', true);

    cy.get('main-menu button').should('have.length', 4);
    cy.get('main-menu button[icon]').should('not.exist');
    cy.get('main-menu .undefined').should('not.exist');
    cy.get('main-menu button [data-string="Start"]').should('contain', 'Start');
  });

  it('Keeps its template when a button is added', () => {
    openBeforeInit((win) => {
      const MainMenu = win.Monogatari.default.component('main-menu');

      MainMenu.template((menu) => `<div class="menu-frame">${menu.render()}</div>`);
    });

    cy.get('main-menu .menu-frame button').should('have.length', 4);

    cy.get('@monogatari').then((monogatari) => {
      monogatari.translation('English', { Website: 'Website' });

      monogatari.component('main-menu').addButton({
        string: 'Website',
        data: { action: 'open-website' },
      });
    });

    cy.get('main-menu .menu-frame button').should('have.length', 5);
    cy.get('main-menu .menu-frame [data-action="open-website"]').should('contain', 'Website');
  });

  it('Reads and replaces its buttons through its own configuration', () => {
    cy.open();
    cy.get('@monogatari').invoke('global', '_didInit').should('equal', true);

    cy.get('@monogatari').then((monogatari) => {
      const mainMenu = monogatari.component('main-menu');

      expect(mainMenu.configuration('buttons').map((button) => button.string)).to.deep.equal(['Start', 'Load', 'Settings', 'Help']);

      mainMenu.configuration('buttons', mainMenu.buttons().filter((button) => button.string !== 'Load'));
    });

    cy.get('main-menu button').should('have.length', 3);
    cy.get('main-menu [data-open="load"]').should('not.exist');
    cy.get('@monogatari').invoke('configuration', 'main-menu').its('buttons').should('have.length', 3);

    cy.get('@monogatari').then((monogatari) => {
      const mainMenu = monogatari.component('main-menu');

      mainMenu.configuration({ buttons: [mainMenu.button('Start')] });
    });

    cy.get('main-menu button').should('have.length', 1);
  });

  it('Redraws when the game changes its configuration after the game started', () => {
    cy.open();
    cy.get('@monogatari').invoke('global', '_didInit').should('equal', true);
    cy.get('main-menu button').should('have.length', 4);

    cy.get('@monogatari').then((monogatari) => {
      monogatari.configuration('main-menu', {
        buttons: [monogatari.component('main-menu').button('Start')],
      });
    });

    cy.get('main-menu button').should('have.length', 1);
    cy.get('main-menu button').should('have.attr', 'data-action', 'start');
  });

  it('Shows a button\'s label as written when it isn\'t a translation key', () => {
    openBeforeInit((win) => {
      const monogatari = win.Monogatari.default;

      monogatari.component('main-menu').addButton({
        string: 'Visit our website',
        data: { action: 'open-website' },
      });

      monogatari.component('quick-menu').addButton({
        string: 'Bookmark this line',
        icon: 'fas fa-bookmark',
        data: { action: 'bookmark' },
      });
    });

    cy.get('main-menu [data-action="open-website"]').should('contain', 'Visit our website').and('not.contain', 'undefined');
    cy.get('quick-menu [data-action="bookmark"]').should('contain', 'Bookmark this line').and('not.contain', 'undefined');

    // A language change translates the keys again and leaves the text as it is
    cy.get('@monogatari').invoke('localize');
    cy.get('main-menu [data-action="open-website"]').should('contain', 'Visit our website');
    cy.get('main-menu [data-action="start"]').should('contain', 'Start');
  });
});
