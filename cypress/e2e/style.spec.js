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

  it('Keeps the quick menu\'s buttons readable and whole on every screen', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Hello.',
        'end',
      ],
    });

    // Width, height, where the menu is, and whether the names show beside
    // the icons
    const screens = [
      [390, 844, 'top', false], // a phone held upright
      [844, 390, 'bottom', true], // the same phone held sideways
      [768, 1024, 'bottom', true], // a tablet held upright
      [1024, 768, 'bottom', true], // the same tablet held sideways
      [1440, 900, 'bottom', true], // a laptop
    ];

    for (const [width, height, place, names] of screens) {
      cy.viewport(width, height);
      cy.start();
      cy.get('text-box').contains('Hello.');

      cy.get('quick-menu').should(($menu) => {
        const menu = $menu[0];
        const view = menu.ownerDocument.defaultView;
        const bar = menu.getBoundingClientRect();
        const textBox = menu.ownerDocument.querySelector('text-box').getBoundingClientRect();

        // Never see-through icons on the scene: on a phone held upright, at
        // the top with each button on a pill and the text box at the bottom;
        // everywhere else, a bar of its own below the text box
        expect(bar.height, `${width}×${height} height`).to.be.closeTo(40, 1);

        if (place === 'top') {
          expect(bar.top, `${width}×${height} top`).to.be.closeTo(0, 1);
          expect(textBox.bottom, `${width}×${height} text box`).to.be.closeTo(view.innerHeight, 1);

          for (const button of menu.querySelectorAll('button')) {
            expect(view.getComputedStyle(button).backgroundColor, `${width}×${height} ${button.dataset.action} pill`).to.not.equal('rgba(0, 0, 0, 0)');
          }
        } else {
          expect(view.getComputedStyle(menu).backgroundColor, `${width}×${height} background`).to.not.equal('rgba(0, 0, 0, 0)');
          expect(bar.bottom, `${width}×${height} bottom`).to.be.closeTo(view.innerHeight, 1);
          expect(textBox.bottom, `${width}×${height} text box`).to.be.closeTo(bar.top, 1);
        }

        for (const button of menu.querySelectorAll('button')) {
          const box = button.getBoundingClientRect();
          const label = button.querySelector('[data-string]');

          // Every button whole inside the bar, its name on one line beside
          // the icon where names show
          expect(box.top, `${width}×${height} ${button.dataset.action} top`).to.be.at.least(bar.top - 1);
          expect(box.bottom, `${width}×${height} ${button.dataset.action} bottom`).to.be.at.most(bar.bottom + 1);
          expect(view.getComputedStyle(label).display !== 'none', `${width}×${height} ${button.dataset.action} name`).to.equal(names);

          // The whole icon shows, even one that draws past its own box
          // (Log's), inside its pill or the bar
          const icon = button.querySelector('svg');
          const drawn = icon.querySelector('path').getBoundingClientRect();
          const room = place === 'top' ? box : bar;

          expect(view.getComputedStyle(icon).overflow, `${width}×${height} ${button.dataset.action} icon`).to.equal('visible');
          expect(drawn.top, `${width}×${height} ${button.dataset.action} icon top`).to.be.at.least(room.top - 1);
          expect(drawn.bottom, `${width}×${height} ${button.dataset.action} icon bottom`).to.be.at.most(room.bottom + 1);

          if (names) {
            const name = label.getBoundingClientRect();

            expect(name.top, `${width}×${height} ${button.dataset.action} name top`).to.be.at.least(bar.top - 1);
            expect(name.bottom, `${width}×${height} ${button.dataset.action} name bottom`).to.be.at.most(bar.bottom + 1);
          }
        }
      });

      cy.get('quick-menu [data-action="end"]').click();
      cy.get('alert-modal [data-action="quit"]').click();
      cy.get('[data-screen="main"]').should('be.visible');
    }
  });

  it('Scrolls the quick menu\'s bar instead of cutting its names when its buttons don\'t fit', function() {
    cy.viewport(700, 900);
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Hello.',
        'end',
      ],
    });

    const quickMenu = this.monogatari.component('quick-menu');

    for (const string of ['Help', 'Gallery', 'Credits']) {
      quickMenu.addButtonBefore('Save', {
        string,
        icon: 'fas fa-question-circle',
        data: {
          action: 'open-screen',
          open: string.toLowerCase(),
        },
      });
    }

    cy.start();
    cy.get('text-box').contains('Hello.');

    cy.get('quick-menu').should(($menu) => {
      const menu = $menu[0];
      const bar = menu.getBoundingClientRect();

      expect(menu.scrollWidth, 'the buttons are wider than the bar').to.be.greaterThan(menu.clientWidth);

      for (const label of menu.querySelectorAll('button > [data-string]')) {
        const name = label.getBoundingClientRect();

        expect(name.top, `${label.dataset.string} top`).to.be.at.least(bar.top - 1);
        expect(name.bottom, `${label.dataset.string} bottom`).to.be.at.most(bar.bottom + 1);
      }

      // The scroll reaches the first button and the last one
      menu.scrollLeft = 0;
      expect(menu.querySelector('button').getBoundingClientRect().left).to.be.at.least(bar.left - 1);

      menu.scrollLeft = menu.scrollWidth;
      expect(menu.querySelector('button:last-of-type').getBoundingClientRect().right).to.be.at.most(bar.right + 1);
    });
  });

  it('Keeps the quick menu\'s bar while Hide keeps the text box away', function() {
    cy.viewport(1280, 720);
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Hello.',
        'end',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Hello.');
    cy.get('quick-menu [data-action="distraction-free"]').click();
    cy.get('quick-menu').should('have.class', 'transparent');
    cy.get('text-box').should('not.be.visible');

    cy.get('quick-menu').should(($menu) => {
      const view = $menu[0].ownerDocument.defaultView;

      expect(view.getComputedStyle($menu[0]).backgroundColor).to.not.equal('rgba(0, 0, 0, 0)');

      for (const button of $menu[0].querySelectorAll('button')) {
        expect(view.getComputedStyle(button).backgroundColor, `${button.dataset.action} on the bar`).to.equal('rgba(0, 0, 0, 0)');
      }
    });
  });

  it('Keeps an NVL page out from under the quick menu on a phone held upright', function() {
    cy.viewport(390, 844);
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'nvl Hello.',
        'end',
      ],
    });

    cy.start();
    cy.get('text-box[mode="nvl"]').contains('Hello.');

    cy.get('quick-menu').should(($menu) => {
      const bar = $menu[0].getBoundingClientRect();
      const page = $menu[0].ownerDocument.querySelector('text-box').getBoundingClientRect();

      expect(page.top).to.be.closeTo(bar.bottom, 1);
      expect(page.bottom).to.be.closeTo($menu[0].ownerDocument.defaultView.innerHeight, 1);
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
