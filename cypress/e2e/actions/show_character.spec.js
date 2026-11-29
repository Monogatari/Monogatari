context('Show Character', () => {
  beforeEach(() => {
    cy.open();
    cy.loadTestAssets();
  });

  it('Displays the character correctly', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y happy with fadeIn',
        'y Tada!',
      ],
    });

    cy.start();
    cy.get('[data-sprite="happy"]').should('be.visible');
    cy.get('[data-sprite="happy"]').should('have.class', 'fadeIn');
  });

  it('Displays the character in the right position', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y happy at center',
        'y Tada!',
      ],
    });

    cy.start();
    cy.get('[data-sprite="happy"]').should('be.visible');
  });

  it('Adds the center position by default if none was provided', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y happy',
        'y Tada!',
      ],
    });

    cy.start();
    cy.get('[data-sprite="happy"]').should('have.class', 'center');
    cy.get('[data-sprite="happy"]').should('have.data', 'position', 'center');
  });

  it('Sets the data position property correctly when one is provided', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y happy at left',
        'y Tada!',
      ],
    });

    cy.start();
    cy.get('[data-sprite="happy"]').should('have.class', 'left');
    cy.get('[data-sprite="happy"]').should('have.data', 'position', 'left');
  });

  // it ('Reuses the data position property as the position for a sprite if none is provided in a later statement', function () {
  //   this.monogatari.setting ('TypeAnimation', false);
  //   this.monogatari.script ({
  //     'Start': [
  //       'show character y happy at left',
  //       'One',
  //       'show character y angry with fadeIn',
  //       'Two'
  //     ]
  //   });

  //   cy.start ();
  //   cy.get ('[data-sprite="happy"]').should ('have.class', 'left');
  //   cy.get ('[data-sprite="happy"]').should ('have.data', 'position', 'left');

  //   cy.proceed ();

  //   cy.get ('[data-sprite="angry"]').should ('have.class', 'left');
  //   cy.get ('[data-sprite="angry"]').should ('have.data', 'position', 'left');
  // });

  it('Resets the position if none is provided in a later statement', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y happy at left',
        'One',
        'show character y angry with fadeIn',
        'Two',
      ],
    });

    cy.start();
    cy.get('[data-sprite="happy"]').should('have.class', 'left');
    cy.get('[data-sprite="happy"]').should('have.data', 'position', 'left');

    cy.proceed();

    cy.get('[data-sprite="angry"]').should('have.class', 'center');
    cy.get('[data-sprite="angry"][data-position="center"]').should('exist');
  });

  it('Transitions the sprite between positions when the move property is used', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y happy at left with fadeIn',
        'y One',
        'show character y happy at center with move transition 3s',
        'y Two',
      ],
    });

    cy.start();
    cy.get('[data-sprite="happy"]').should('have.class', 'left');

    cy.proceed();

    cy.get('[data-sprite="happy"]').should('have.class', 'move');
    cy.get('[data-sprite="happy"]').should('have.class', 'center');
    cy.get('[data-sprite="happy"]').should('not.have.class', 'left');

    // The position properties must be transitionable on both ends, otherwise
    // the browser jumps straight to the new position instead of moving.
    cy.get('[data-sprite="happy"]').then(([sprite]) => {
      const transitions = sprite.getAnimations().filter((animation) => {
        return animation instanceof sprite.ownerDocument.defaultView.CSSTransition;
      });

      const properties = transitions.map((transition) => transition.transitionProperty);

      expect(properties, 'running transitions').to.include.members(['left', 'translate']);

      for (const transition of transitions) {
        expect(transition.effect.getTiming().duration, `${transition.transitionProperty} duration`).to.equal(3000);
      }
    });
  });

  it('Anchors the sprite to each position', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y happy at left',
        'y One',
        'show character y happy at center',
        'y Two',
        'show character y happy at right',
        'y Three',
      ],
    });

    const measure = () => {
      return cy.get('[data-sprite="happy"]').then(([sprite]) => {
        return {
          container: sprite.parentElement.getBoundingClientRect(),
          sprite: sprite.getBoundingClientRect(),
        };
      });
    };

    cy.start();

    // The position classes share their names with global utility classes,
    // so the sprite has to be measured to catch those leaking back in.
    cy.get('[data-sprite="happy"]', { timeout: 20000 }).should(([sprite]) => {
      expect(sprite.complete && sprite.naturalWidth > 0, 'sprite image loaded').to.equal(true);
    });

    measure().then(({ container, sprite }) => {
      expect(sprite.left, 'left edge at left').to.be.closeTo(container.left, 2);
    });

    cy.proceed();

    measure().then(({ container, sprite }) => {
      expect(
        sprite.left + (sprite.width / 2),
        'middle at center',
      ).to.be.closeTo(container.left + (container.width / 2), 2);
    });

    cy.proceed();

    measure().then(({ container, sprite }) => {
      expect(sprite.right, 'right edge at right').to.be.closeTo(container.right, 2);
    });
  });

  it('Uses the default move duration when no transition property is given', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y happy at left with fadeIn',
        'y One',
        'show character y happy at right with move',
        'y Two',
      ],
    });

    cy.start();
    cy.proceed();

    cy.get('[data-sprite="happy"]').should('have.class', 'move');

    cy.get('[data-sprite="happy"]').then(([sprite]) => {
      const styles = sprite.ownerDocument.defaultView.getComputedStyle(sprite);

      expect(styles.transitionProperty).to.equal('left, translate');

      // A single duration is repeated over the property list, so browsers
      // may serialize it either as one value or as one per property.
      expect(styles.transitionDuration).to.match(/^0\.2s(, 0\.2s)?$/);
    });
  });

  it('Clears the previous classes from the image correctly', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y happy with fadeIn',
        'y Tada!',
        'show character y happy with rollInLeft',
      ],
    });

    cy.start();
    cy.get('[data-sprite="happy"]').should('be.visible');
    cy.get('[data-sprite="happy"]').should('have.class', 'fadeIn');

    cy.proceed();
    cy.get('[data-sprite="happy"]').should('be.visible');
    cy.get('[data-sprite="happy"]').should('not.have.class', 'fadeIn');
    cy.get('[data-sprite="happy"]').should('have.class', 'rollInLeft');
  });

  it('Engages the end-animation once the main one is over.', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y normal at center with fadeIn end-fadeOut',
        'y Tada!',
        'show character y happy at center with fadeIn end-fadeOut',
        'wait 5000',

        // 'show character y happy with rollInLeft',
      ],
    });

    cy.start();

    cy.get('[data-sprite="happy"]').should('not.exist');
  });

  it('Rollbacks to the right sprite', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show image polaroid',
        'y One',
        'show character y normal at left',
        'm Two',
        'show character y angry at left with fadeIn',
        'hide image polaroid',
        'show image christmas.png center with fadeIn',
        'm Three',
        'y Four',
        'hide image christmas.png with fadeOut',
        'y Five',
        'play music theme with fade 5',
        'y Six',
        'show character y normal at left with fadeIn',
        'm Seven',
        'Eight',
      ],
    });

    cy.start();

    // Going forward
    cy.get('[data-image="polaroid"]').should('be.visible');
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('[data-sprite="normal"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'characters').should('deep.equal', ['show character y normal at left']);
    cy.wrap(this.monogatari).invoke('history', 'character').should('deep.equal', [
      {
        statement: 'show character y normal at left',
        previous: null,
      },
    ]);
    cy.proceed();
    cy.get('[data-sprite="angry"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'characters').should('deep.equal', ['show character y angry at left with fadeIn']);
    cy.wrap(this.monogatari).invoke('history', 'character').should('deep.equal', [
      {
        statement: 'show character y normal at left',
        previous: null,
      },
      {
        statement: 'show character y angry at left with fadeIn',
        previous: 'show character y normal at left',
      },
    ]);
    cy.get('[data-image="polaroid"]').should('not.exist');
    cy.get('[data-image="christmas.png"]').should('be.visible');
    cy.get('text-box').contains('Three');
    cy.proceed();
    cy.get('text-box').contains('Four');
    cy.proceed();
    cy.get('[data-image="christmas.png"]').should('not.exist');
    cy.get('text-box').contains('Five');
    cy.proceed();
    cy.get('text-box').contains('Six');
    cy.proceed();
    cy.get('[data-sprite="normal"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'characters').should('deep.equal', ['show character y normal at left with fadeIn']);
    cy.wrap(this.monogatari).invoke('history', 'character').should('deep.equal', [
      {
        statement: 'show character y normal at left',
        previous: null,
      },
      {
        statement: 'show character y angry at left with fadeIn',
        previous: 'show character y normal at left',
      },
      {
        statement: 'show character y normal at left with fadeIn',
        previous: 'show character y angry at left with fadeIn',
      },
    ]);
    cy.get('[data-sprite="angry"]').should('not.exist');
    cy.get('text-box').contains('Seven');
    cy.proceed();
    cy.get('text-box').contains('Eight');

    // Going backward
    cy.rollback();
    cy.get('text-box').contains('Seven');
    cy.rollback();
    cy.get('[data-sprite="angry"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'characters').should('deep.equal', ['show character y angry at left with fadeIn']);
    cy.wrap(this.monogatari).invoke('history', 'character').should('deep.equal', [
      {
        statement: 'show character y normal at left',
        previous: null,
      },
      {
        statement: 'show character y angry at left with fadeIn',
        previous: 'show character y normal at left',
      },
    ]);
    cy.get('[data-sprite="normal"]').should('not.exist');
    cy.get('text-box').contains('Six');
    cy.rollback();
    cy.get('text-box').contains('Five');
    cy.rollback();
    cy.get('[data-image="christmas.png"]').should('be.visible');
    cy.get('text-box').contains('Four');
    cy.rollback();
    cy.get('text-box').contains('Three');
    cy.rollback();
    cy.get('[data-sprite="angry"]').should('not.exist');
    cy.get('[data-sprite="normal"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'characters').should('deep.equal', ['show character y normal at left']);
    cy.wrap(this.monogatari).invoke('history', 'character').should('deep.equal', [
      {
        statement: 'show character y normal at left',
        previous: null,
      },
    ]);
    cy.get('[data-image="polaroid"]').should('be.visible');
    cy.get('[data-image="christmas.png"]').should('not.exist');
    cy.get('text-box').contains('Two');
    cy.rollback();
    cy.get('[data-sprite="normal"]').should('not.exist');
    cy.get('text-box').contains('One');
    cy.wrap(this.monogatari).invoke('state', 'characters').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'character').should('be.empty');
  });

  it('Updates the sprite corectly on consecutive show statements', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y happy with fadeIn',
        'show character y angry with fadeIn',
        'y Tada!',
      ],
    });

    cy.start();
    cy.get('[data-sprite="happy"]').should('not.exist');
    cy.get('[data-sprite="angry"]').should('be.visible');
    cy.get('[data-sprite="angry"]').should('have.class', 'fadeIn');
  });

  it('Doesn\'t duplicate sprites on consecutive end animations', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y normal at left with end-fadeOut',
        'y Tada!',
        'show character y happy at left with fadeIn end-fadeOut',
        'y Tada!',

        // 'show character y happy with rollInLeft',
      ],
    });

    cy.start();
    cy.get('[data-sprite="normal"]').should('be.visible');
    cy.proceed();
    cy.get('[data-sprite="normal"]').should('not.exist');
    cy.get('[data-sprite="happy"]').should('be.visible');
  });

  it('Displays and rolls back to the right sprite when multiple are present', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y normal at left',
        'show character m normal at right',
        'y One',
        'show character m angry at right',
        'm Two',
        'show character y angry at left',
        'y Three',
      ],
    });

    cy.start();

    // Going forward
    cy.get('[data-character="y"][data-sprite="normal"]').should('be.visible');
    cy.get('[data-character="m"][data-sprite="normal"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('history', 'character').should('deep.equal', [
      {
        statement: 'show character y normal at left',
        previous: null,
      },
      {
        statement: 'show character m normal at right',
        previous: null,
      },
    ]);
    cy.wrap(this.monogatari).invoke('state', 'characters').should('deep.equal', ['show character y normal at left', 'show character m normal at right']);
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('[data-character="y"][data-sprite="normal"]').should('be.visible');
    cy.get('[data-character="m"][data-sprite="angry"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('history', 'character').should('deep.equal', [
      {
        statement: 'show character y normal at left',
        previous: null,
      },
      {
        statement: 'show character m normal at right',
        previous: null,
      },
      {
        statement: 'show character m angry at right',
        previous: 'show character m normal at right',
      },
    ]);
    cy.wrap(this.monogatari).invoke('state', 'characters').should('deep.equal', ['show character y normal at left', 'show character m angry at right']);
    cy.get('text-box').contains('Two');
    cy.proceed();
    cy.get('[data-character="y"][data-sprite="angry"]').should('be.visible');
    cy.get('[data-character="m"][data-sprite="angry"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('history', 'character').should('deep.equal', [
      {
        statement: 'show character y normal at left',
        previous: null,
      },
      {
        statement: 'show character m normal at right',
        previous: null,
      },
      {
        statement: 'show character m angry at right',
        previous: 'show character m normal at right',
      },
      {
        statement: 'show character y angry at left',
        previous: 'show character y normal at left',
      },
    ]);
    cy.wrap(this.monogatari).invoke('state', 'characters').should('deep.equal', ['show character m angry at right', 'show character y angry at left']);
    cy.get('text-box').contains('Three');
    cy.rollback();
    cy.get('[data-character="y"][data-sprite="normal"]').should('be.visible');
    cy.get('[data-character="m"][data-sprite="angry"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('history', 'character').should('deep.equal', [
      {
        statement: 'show character y normal at left',
        previous: null,
      },
      {
        statement: 'show character m normal at right',
        previous: null,
      },
      {
        statement: 'show character m angry at right',
        previous: 'show character m normal at right',
      },
    ]);
    cy.wrap(this.monogatari).invoke('state', 'characters').should('deep.equal', ['show character m angry at right', 'show character y normal at left']);
    cy.get('text-box').contains('Two');
    cy.rollback();
    cy.get('[data-character="y"][data-sprite="normal"]').should('be.visible');
    cy.get('[data-character="m"][data-sprite="normal"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('history', 'character').should('deep.equal', [
      {
        statement: 'show character y normal at left',
        previous: null,
      },
      {
        statement: 'show character m normal at right',
        previous: null,
      },
    ]);
    cy.wrap(this.monogatari).invoke('state', 'characters').should('deep.equal', ['show character y normal at left', 'show character m normal at right']);
    cy.get('text-box').contains('One');
  });

  it('Restores state after load correctly', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y normal at left',
        'show character m normal at right',
        'y One',
        'end',
      ],
    });

    cy.start();

    // Going forward
    cy.get('[data-character="y"][data-sprite="normal"]').should('be.visible');
    cy.get('[data-character="m"][data-sprite="normal"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('history', 'character').should('deep.equal', [
      {
        statement: 'show character y normal at left',
        previous: null,
      },
      {
        statement: 'show character m normal at right',
        previous: null,
      },
    ]);
    cy.wrap(this.monogatari).invoke('state', 'characters').should('deep.equal', ['show character y normal at left', 'show character m normal at right']);
    cy.get('text-box').contains('One');

    cy.save(1).then(() => {
      cy.proceed();
      cy.get('main-screen').should('be.visible');
      cy.wrap(this.monogatari).invoke('history', 'character').should('be.empty');
      cy.wrap(this.monogatari).invoke('state', 'characters').should('be.empty');

      cy.load(1).then(() => {
        cy.get('main-screen').should('not.be.visible');
        cy.get('game-screen').should('be.visible');
        cy.get('[data-character="y"][data-sprite="normal"]').should('be.visible');
        cy.get('[data-character="m"][data-sprite="normal"]').should('be.visible');
        cy.wrap(this.monogatari).invoke('history', 'character').should('deep.equal', [
          {
            statement: 'show character y normal at left',
            previous: null,
          },
          {
            statement: 'show character m normal at right',
            previous: null,
          },
        ]);
        cy.wrap(this.monogatari).invoke('state', 'characters').should('deep.equal', ['show character y normal at left', 'show character m normal at right']);
        cy.get('text-box').contains('One');
      });
    });
  });

  it('Shows the character on rollback only when it was previously visible.', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y normal',
        'One',
        'hide character y',
        'show character m normal at center with fadeIn',
        'Two',
        'Three',
        'hide character m',
        'show character y angry at centre with fadeIn',
        'Four',
      ],
    });

    cy.start();

    cy.get('[data-character="y"][data-sprite="normal"]').should('be.visible');
    cy.get('text-box').contains('One');
    cy.proceed();

    cy.get('[data-character="y"]').should('not.exist');
    cy.get('[data-character="m"][data-sprite="normal"]').should('be.visible');
    cy.get('text-box').contains('Two');
    cy.proceed();

    cy.get('[data-character="y"]').should('not.exist');
    cy.get('[data-character="m"][data-sprite="normal"]').should('be.visible');
    cy.get('text-box').contains('Three');
    cy.proceed();

    cy.get('[data-character="m"]').should('not.exist');
    cy.get('[data-character="y"][data-sprite="angry"]').should('be.visible');
    cy.get('text-box').contains('Four');

    cy.rollback();

    cy.get('[data-character="y"]').should('not.exist');
    cy.get('[data-character="m"][data-sprite="normal"]').should('be.visible');
    cy.get('text-box').contains('Three');

    cy.rollback();

    cy.get('text-box').contains('Two');
    cy.get('[data-character="y"]').should('not.exist');
    cy.get('[data-character="m"][data-sprite="normal"]').should('be.visible');

    cy.rollback();

    cy.get('[data-character="y"][data-sprite="normal"]').should('be.visible');
    cy.get('text-box').contains('One');
  });

  it('Shows an error when the statement names no character', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character',
        'One',
      ],
    });

    cy.start();
    cy.get('.fancy-error').should('be.visible');
    cy.get('.fancy-error').contains('show character');
  });

  it('Shows an error when the character has no sprites', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.characters({
      'z': {
        name: 'Zed',
      },
    });

    this.monogatari.script({
      'Start': [
        'show character z happy',
        'One',
      ],
    });

    cy.start();
    cy.get('.fancy-error').should('be.visible');
    cy.get('.fancy-error').contains('The sprite "happy" for character "z" does not exist');
  });

  it('Puts a sprite whose name ends in "at" in the center', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.character('y', {
      sprites: {
        flat: 'happy.png',
      },
    });

    this.monogatari.script({
      'Start': [
        'show character y flat with fadeIn',
        'One',
      ],
    });

    cy.start();
    cy.get('[data-sprite="flat"]').should('have.class', 'center');
    cy.get('[data-sprite="flat"]').should('have.data', 'position', 'center');
    cy.get('[data-sprite="flat"]').should('have.class', 'fadeIn');
  });

  it('Plays an end animation with a hyphenated name when the sprite changes', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y normal with fadeIn end-shake-hard',
        'One',
        'show character y happy',
        'Two',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.get('[data-sprite="normal"]').should('be.visible');
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.get('[data-sprite="normal"]').should('have.class', 'shake-hard');
    cy.get('[data-sprite="normal"]').should('not.exist');
    cy.get('[data-sprite="happy"]').should('be.visible');
  });

  it('Shows an error when a character is named like an action', function() {
    this.monogatari.characters({
      'jump': {
        name: 'Jumper',
      },
    });

    cy.get('.fancy-error').should('be.visible');
    cy.get('.fancy-error').contains('jump');
  });
});
