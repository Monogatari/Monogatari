// The engine's stylesheet: the widths of modal boxes at each screen size, the
// quick menu's icon size, the colour variables and Kayros' margin class.

const widthPercent = ($element) => {
  return Math.round($element[0].getBoundingClientRect().width / $element[0].ownerDocument.defaultView.innerWidth * 100);
};

const showQuitAlert = (monogatari) => {
  monogatari.alert('quit-warning', {
    message: 'Confirm',
    actions: [
      {
        label: 'Cancel',
        listener: 'dismiss-alert',
      },
    ],
  });
};

context('Style', () => {
  beforeEach(() => {
    cy.open();

    // The components are ready once the main menu shows.
    cy.get('[data-screen="main"]').should('be.visible');
  });

  it('Narrows modal boxes on wider screens', function() {
    const widths = [[360, 640, 90], [700, 500, 70], [800, 600, 60], [1000, 600, 50], [1280, 720, 40], [1920, 1080, 30]];

    for (const [width, height, percent] of widths) {
      cy.viewport(width, height);
      cy.wrap(this.monogatari).then(showQuitAlert);

      cy.get('alert-modal .modal__content').should(($box) => {
        expect(widthPercent($box)).to.equal(percent);
      });

      cy.wrap(this.monogatari).invoke('dismissAlert');
    }
  });

  it('Keeps error dialogs and the dialog log wide on wide screens', function() {
    cy.viewport(1280, 720);

    cy.get('body').then(($body) => {
      $body.append("<div class='fancy-error modal modal--active' data-error='style-test'><div class='modal__content'><h2>Test</h2></div></div>");
    });

    cy.get('[data-error="style-test"] .modal__content').should(($box) => {
      expect(widthPercent($box)).to.equal(90);
    });

    cy.get('[data-error="style-test"]').invoke('remove');

    // The dialog log is inside the game screen.
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Hello.',
        'end',
      ],
    });

    cy.start();
    cy.get('dialog-log').invoke('addClass', 'modal--active');

    cy.get('dialog-log .modal__content').should(($box) => {
      expect($box[0].getBoundingClientRect().width).to.equal(1000);
    });
  });

  it('Draws the quick menu\'s icons 1.5rem tall', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Hello.',
        'end',
      ],
    });

    for (const [width, height] of [[360, 640], [1280, 720]]) {
      cy.viewport(width, height);
      cy.start();

      cy.get('[data-component="quick-menu"] button svg').first().should(($icon) => {
        expect($icon[0].getBoundingClientRect().height).to.equal(24);
      });

      cy.get('[data-component="quick-menu"] [data-action="end"]').click();
      cy.get('alert-modal [data-action="quit"]').click();
    }
  });

  it('Lets a game\'s own rule change the quick menu\'s icon size', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Hello.',
        'end',
      ],
    });

    cy.get('head').then(($head) => {
      $head.append('<style>[data-component="quick-menu"] svg { font-size: 1.25rem; }</style>');
    });

    cy.start();

    cy.get('[data-component="quick-menu"] button svg').first().should(($icon) => {
      expect($icon[0].getBoundingClientRect().height).to.equal(20);
    });
  });

  it('Colours the text box, buttons, modals and game screen from variables', function() {
    const variables = {
      '--text-box-text-color': ['text-box', 'color'],
      '--button-text-color': ['[data-component="main-menu"] button', 'color'],
      '--modal-background-color': ['alert-modal .modal__content', 'background-color'],
      '--modal-backdrop-color': ['alert-modal', 'background-color'],
      '--game-screen-background-color': ['game-screen', 'background-color'],
      '--save-slot-text-color': ['save-slot', 'color'],
    };

    const rule = Object.keys(variables).map((name, index) => `${name}: rgb(${index + 1}, 100, 200);`).join(' ');

    cy.get('head').then(($head) => {
      $head.append(`<style>:root { ${rule} }</style>`);
    });

    cy.wrap(this.monogatari).then(showQuitAlert);

    cy.get('visual-novel').then(($root) => {
      $root[0].appendChild($root[0].ownerDocument.createElement('save-slot'));
    });

    Object.entries(variables).forEach(([name, [selector, property]], index) => {
      cy.get(selector).first().should('have.css', property, `rgb(${index + 1}, 100, 200)`);
    });
  });

  it('Gives Kayros\' margin class 1rem of margin', () => {
    cy.get('body').then(($body) => {
      $body.append('<div class="margin" id="margin-test"></div>');
    });

    cy.get('#margin-test').should('have.css', 'margin-top', '16px');
  });

  it('Colours the bars at the top of the game from variables', () => {
    cy.document().then((appDocument) => {
      const bar = appDocument.createElement('div');

      bar.dataset.ui = 'broadcast';
      bar.textContent = 'There is new content available';
      appDocument.querySelector('visual-novel').appendChild(bar);
    });

    cy.get('[data-ui="broadcast"]').should('have.css', 'background-color', 'rgb(255, 255, 255)');
    cy.get('[data-ui="broadcast"]').should('have.css', 'color', 'rgb(66, 66, 66)');

    cy.document().then((appDocument) => {
      appDocument.documentElement.style.setProperty('--broadcast-background-color', 'rgb(20, 20, 20)');
      appDocument.documentElement.style.setProperty('--broadcast-text-color', 'rgb(240, 240, 240)');
    });

    cy.get('[data-ui="broadcast"]').should('have.css', 'background-color', 'rgb(20, 20, 20)');
    cy.get('[data-ui="broadcast"]').should('have.css', 'color', 'rgb(240, 240, 240)');
  });
});
