const beforeInit = (callback) => ({
  onBeforeLoad(win) {
    win.document.addEventListener('DOMContentLoaded', () => callback(win));
  },
});

context('Component', () => {
  it('Passes the selector the game started with to its setup', () => {
    cy.visit('./dist/index.html', beforeInit((win) => {
      const { Component } = win.Monogatari;
      const monogatari = win.Monogatari.default;

      class SetupProbe extends Component {
        static async setup(selector) {
          win.setupSelector = selector;
        }
      }

      SetupProbe.tag = 'setup-probe';

      monogatari.registerComponent(SetupProbe);
    }));

    cy.window().its('Monogatari.default').invoke('global', '_didInit').should('equal', true);
    cy.window().its('setupSelector').should('equal', '#monogatari');
  });

  it('Finds one of its elements by its data-instance', () => {
    cy.open();
    cy.get('@monogatari').invoke('global', '_didInit').should('equal', true);

    cy.window().then((win) => {
      const monogatari = win.Monogatari.default;

      class NameCard extends win.Monogatari.Component {
        render() {
          return `<p>${this.dataset.instance}</p>`;
        }
      }

      NameCard.tag = 'name-card';

      monogatari.registerComponent(NameCard);

      for (const name of ['yui', 'mio']) {
        const card = win.document.createElement('name-card');

        card.dataset.instance = name;
        win.document.body.append(card);
      }

      expect(NameCard.get('mio').length).to.equal(1);
      expect(NameCard.get('mio').get(0).dataset.instance).to.equal('mio');

      const yui = NameCard.get('yui').get(0);

      expect(yui.instance('mio').length).to.equal(1);
      expect(yui.instance('mio').get(0).dataset.instance).to.equal('mio');
      expect(NameCard.get('rin').length).to.equal(0);
    });
  });

  it('Refuses a second class for a tag already defined and keeps one entry', () => {
    cy.open();
    cy.get('@monogatari').invoke('global', '_didInit').should('equal', true);

    cy.window().then((win) => {
      const monogatari = win.Monogatari.default;
      const original = monogatari.component('main-menu');

      class OtherMenu extends win.Monogatari.MenuComponent {}

      OtherMenu.tag = 'main-menu';

      monogatari.registerComponent(OtherMenu);

      expect(monogatari.components().filter((component) => component.tag === 'main-menu')).to.have.length(1);
      expect(monogatari.component('main-menu')).to.equal(original);
    });

    cy.get('.fancy-error h2').should('contain', 'Unable to register component "main-menu"');
  });

  it('Replaces a built-in component registered again before the game starts', () => {
    cy.visit('./dist/index.html', beforeInit((win) => {
      const monogatari = win.Monogatari.default;

      class PlainMenu extends win.Monogatari.MenuComponent {
        render() {
          return '<p class="plain-menu">Plain</p>';
        }
      }

      PlainMenu.tag = 'main-menu';

      monogatari.registerComponent(PlainMenu);
    }));

    cy.window().its('Monogatari.default').as('monogatari');
    cy.get('@monogatari').invoke('global', '_didInit').should('equal', true);

    cy.get('main-menu .plain-menu').should('contain', 'Plain');

    cy.get('@monogatari').invoke('components').then((components) => {
      expect(components.filter((component) => component.tag === 'main-menu')).to.have.length(1);
    });
  });
});
