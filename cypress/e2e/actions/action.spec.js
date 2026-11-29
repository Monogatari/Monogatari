const beforeInit = (callback) => ({
  onBeforeLoad(win) {
    win.document.addEventListener('DOMContentLoaded', () => callback(win));
  },
});

// An action that never matches a statement and records when its hooks run
const probeAction = (win, id, loadingOrder) => {
  class Probe extends win.Monogatari.Action {
    static matchString() {
      return false;
    }

    static async setup(selector) {
      win.setupSelectors = [...(win.setupSelectors || []), [id, selector]];
    }

    static async onLoad() {
      win.loadOrder = [...(win.loadOrder || []), id];
    }
  }

  Probe.id = id;
  Probe.loadingOrder = loadingOrder;

  return Probe;
};

context('Action', () => {
  it('Passes the selector the game started with to its setup', () => {
    cy.visit('./dist/index.html', beforeInit((win) => {
      win.Monogatari.default.registerAction(probeAction(win, 'SetupProbe', 0));
    }));

    cy.window().its('Monogatari.default').invoke('global', '_didInit').should('equal', true);
    cy.window().its('setupSelectors').should('deep.equal', [['SetupProbe', '#monogatari']]);
  });

  it('Restores a loaded game in loading order, as numbers', () => {
    cy.open();
    cy.get('@monogatari').invoke('global', '_didInit').should('equal', true);
    cy.clearStorage();

    cy.window().then((win) => {
      const monogatari = win.Monogatari.default;

      monogatari.registerAction(probeAction(win, 'Ten', 10));
      monogatari.registerAction(probeAction(win, 'Two', 2));
      monogatari.setting('TypeAnimation', false);
      monogatari.script({
        'Start': [
          'One',
          'Two',
          'end',
        ],
      });
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.save(1);
    cy.load(1);

    cy.get('text-box').contains('One');
    cy.window().its('loadOrder').should('deep.equal', ['Two', 'Ten']);
  });
});
