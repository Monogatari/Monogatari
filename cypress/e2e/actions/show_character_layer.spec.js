context('Show Character', () => {
  beforeEach(() => {
    cy.open();
    cy.loadTestAssets();
  });

  it('Displays the character correctly', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show character y angry_layered with fadeIn',
        'Two',
        'hide character y',
        'Three',
        'show character y angry_layered with fadeIn',
        'Four',
        'hide character y:mouth',
        'Five',
        'show character y happy_layered with fadeIn',
        'Six',
        'show character y:mouth alone with fadeIn',
        'Seven',
        'show character y happy',
        'Eight',
        'show character y happy_layered with fadeIn',
        'Nine',
      ],
    });

    cy.start();

    cy.get('text-box').contains('One');

    cy.proceed();

    cy.get('[data-sprite="angry_layered"]').should('be.visible');
    cy.get('[data-sprite="angry_layered"]').should('have.class', 'fadeIn');

    cy.get('[data-layer="base"]').should('be.visible');
    cy.get('[data-layer="mouth"]').should('be.visible');
    cy.get('[data-layer="eyes"]').should('be.visible');

    cy.wrap(this.monogatari).invoke('state', 'characters').should('deep.equal', ['show character y angry_layered with fadeIn']);
    cy.wrap(this.monogatari).invoke('state', 'characterLayers').should('deep.equal', [
      'show character y:base normal',
      'show character y:mouth alone',
      'show character y:eyes alone',
    ]);
    cy.wrap(this.monogatari).invoke('history', 'characterLayer').should('deep.equal', [
      {
        parent: 'show character y angry_layered with fadeIn',
        layers: [
          {
            statement: 'show character y:base normal',
            previous: null,
          },
          {
            statement: 'show character y:mouth alone',
            previous: null,
          },
          {
            statement: 'show character y:eyes alone',
            previous: null,
          },
        ],
      },
    ]);

    cy.get('text-box').contains('Two');

    cy.proceed();

    cy.get('[data-sprite="angry_layered"]').should('not.exist');

    cy.wrap(this.monogatari).invoke('state', 'characters').should('deep.equal', []);
    cy.wrap(this.monogatari).invoke('state', 'characterLayers').should('deep.equal', []);

    cy.get('text-box').contains('Three');

    cy.proceed();

    cy.get('[data-sprite="angry_layered"]').should('be.visible');
    cy.get('[data-sprite="angry_layered"]').should('have.class', 'fadeIn');

    cy.get('[data-layer="base"]').should('be.visible');
    cy.get('[data-layer="mouth"]').should('be.visible');
    cy.get('[data-layer="eyes"]').should('be.visible');

    cy.wrap(this.monogatari).invoke('state', 'characters').should('deep.equal', ['show character y angry_layered with fadeIn']);
    cy.wrap(this.monogatari).invoke('state', 'characterLayers').should('deep.equal', [
      'show character y:base normal',
      'show character y:mouth alone',
      'show character y:eyes alone',
    ]);
    cy.wrap(this.monogatari).invoke('history', 'characterLayer').should('deep.equal', [
      {
        parent: 'show character y angry_layered with fadeIn',
        layers: [
          {
            statement: 'show character y:base normal',
            previous: null,
          },
          {
            statement: 'show character y:mouth alone',
            previous: null,
          },
          {
            statement: 'show character y:eyes alone',
            previous: null,
          },
        ],
      },
      {
        parent: 'show character y angry_layered with fadeIn',
        layers: [
          {
            statement: 'show character y:base normal',
            previous: null,
          },
          {
            statement: 'show character y:mouth alone',
            previous: null,
          },
          {
            statement: 'show character y:eyes alone',
            previous: null,
          },
        ],
      },
    ]);

    cy.get('text-box').contains('Four');

    cy.proceed();

    cy.wrap(this.monogatari).invoke('state', 'characterLayers').should('deep.equal', [
      'show character y:base normal',
      'show character y:eyes alone',
    ]);

    cy.get('[data-layer="mouth"]').should('not.exist');

    cy.get('text-box').contains('Five');

    cy.proceed();

    cy.get('[data-sprite="happy_layered"]').should('be.visible');
    cy.get('[data-sprite="happy_layered"]').should('have.class', 'fadeIn');

    cy.get('[data-layer="base"]').should('be.visible');
    cy.get('[data-layer="mouth"]').should('be.visible');
    cy.get('[data-layer="eyes"]').should('be.visible');
    cy.get('[data-layer="eyebrows"]').should('be.visible');

    cy.wrap(this.monogatari).invoke('state', 'characters').should('deep.equal', ['show character y happy_layered with fadeIn']);
    cy.wrap(this.monogatari).invoke('state', 'characterLayers').should('deep.equal', [
      'show character y:base arm_raised',
      'show character y:mouth smile',
      'show character y:eyes alone',
      'show character y:eyebrows normal',
    ]);
    cy.wrap(this.monogatari).invoke('history', 'characterLayer').should('deep.equal', [
      {
        parent: 'show character y angry_layered with fadeIn',
        layers: [
          {
            statement: 'show character y:base normal',
            previous: null,
          },
          {
            statement: 'show character y:mouth alone',
            previous: null,
          },
          {
            statement: 'show character y:eyes alone',
            previous: null,
          },
        ],
      },
      {
        parent: 'show character y angry_layered with fadeIn',
        layers: [
          {
            statement: 'show character y:base normal',
            previous: null,
          },
          {
            statement: 'show character y:mouth alone',
            previous: null,
          },
          {
            statement: 'show character y:eyes alone',
            previous: null,
          },
        ],
      },
      {
        parent: 'show character y happy_layered with fadeIn',
        layers: [
          {
            statement: 'show character y:base arm_raised',
            previous: 'show character y:base normal',
          },
          {
            statement: 'show character y:mouth smile',
            previous: null,
          },
          {
            statement: 'show character y:eyes alone',
            previous: 'show character y:eyes alone',
          },
          {
            statement: 'show character y:eyebrows normal',
            previous: null,
          },
        ],
      },
    ]);

    cy.get('text-box').contains('Six');

    cy.proceed();

    cy.wrap(this.monogatari).invoke('state', 'characterLayers').should('deep.equal', [
      'show character y:base arm_raised',
      'show character y:eyes alone',
      'show character y:eyebrows normal',
      'show character y:mouth alone with fadeIn',
    ]);

    cy.get('text-box').contains('Seven');

    cy.proceed();

    // show character y happy

    cy.wrap(this.monogatari).invoke('state', 'characterLayers').should('deep.equal', []);
    cy.get('[data-layer]:not([data-layer="base"])').should('not.exist');

    cy.get('text-box').contains('Eight');

    cy.proceed();

    cy.wrap(this.monogatari).invoke('state', 'characterLayers').should('deep.equal', [
      'show character y:base arm_raised',
      'show character y:mouth smile',
      'show character y:eyes alone',
      'show character y:eyebrows normal',
    ]);

    cy.get('text-box').contains('Nine');

    cy.rollback();

    cy.wrap(this.monogatari).invoke('state', 'characterLayers').should('deep.equal', []);
    cy.get('[data-layer]:not([data-layer="base"])').should('not.exist');

    cy.get('text-box').contains('Eight');

    cy.rollback();

    cy.wrap(this.monogatari).invoke('state', 'characterLayers').should('deep.equal', [
      'show character y:base arm_raised',

      'show character y:eyes alone',
      'show character y:eyebrows normal',
      'show character y:mouth alone with fadeIn',

    ]);

    cy.get('text-box').contains('Seven');

    cy.rollback();

    cy.get('[data-sprite="happy_layered"]').should('be.visible');
    cy.get('[data-sprite="happy_layered"]').should('have.class', 'fadeIn');

    cy.get('[data-layer="base"]').should('be.visible');
    cy.get('[data-layer="mouth"]').should('be.visible');
    cy.get('[data-layer="eyes"]').should('be.visible');
    cy.get('[data-layer="eyebrows"]').should('be.visible');

    cy.wrap(this.monogatari).invoke('state', 'characters').should('deep.equal', ['show character y happy_layered with fadeIn']);
    cy.wrap(this.monogatari).invoke('state', 'characterLayers').should('deep.equal', [
      'show character y:base arm_raised',

      'show character y:eyes alone',
      'show character y:eyebrows normal',
      'show character y:mouth smile',
    ]);
    cy.wrap(this.monogatari).invoke('history', 'characterLayer').should('deep.equal', [
      {
        parent: 'show character y angry_layered with fadeIn',
        layers: [
          {
            statement: 'show character y:base normal',
            previous: null,
          },
          {
            statement: 'show character y:mouth alone',
            previous: null,
          },
          {
            statement: 'show character y:eyes alone',
            previous: null,
          },
        ],
      },
      {
        parent: 'show character y angry_layered with fadeIn',
        layers: [
          {
            statement: 'show character y:base normal',
            previous: null,
          },
          {
            statement: 'show character y:mouth alone',
            previous: null,
          },
          {
            statement: 'show character y:eyes alone',
            previous: null,
          },
        ],
      },
      {
        parent: 'show character y happy_layered with fadeIn',
        layers: [
          {
            statement: 'show character y:base arm_raised',
            previous: 'show character y:base normal',
          },
          {
            statement: 'show character y:mouth smile',
            previous: null,
          },
          {
            statement: 'show character y:eyes alone',
            previous: 'show character y:eyes alone',
          },
          {
            statement: 'show character y:eyebrows normal',
            previous: null,
          },
        ],
      },
    ]);

    cy.get('text-box').contains('Six');

    cy.rollback();

    cy.wrap(this.monogatari).invoke('state', 'characterLayers').should('deep.equal', [
      'show character y:base normal',
      'show character y:eyes alone',
    ]);

    cy.get('[data-layer="mouth"]').should('not.exist');

    cy.get('text-box').contains('Five');

    cy.rollback();

    cy.get('[data-sprite="angry_layered"]').should('be.visible');
    cy.get('[data-sprite="angry_layered"]').should('have.class', 'fadeIn');

    cy.get('[data-layer="base"]').should('be.visible');
    cy.get('[data-layer="mouth"]').should('be.visible');
    cy.get('[data-layer="eyes"]').should('be.visible');

    cy.wrap(this.monogatari).invoke('state', 'characters').should('deep.equal', ['show character y angry_layered with fadeIn']);
    cy.wrap(this.monogatari).invoke('state', 'characterLayers').should('deep.equal', [
      'show character y:base normal',

      'show character y:eyes alone',
      'show character y:mouth alone',
    ]);
    cy.wrap(this.monogatari).invoke('history', 'characterLayer').should('deep.equal', [
      {
        parent: 'show character y angry_layered with fadeIn',
        layers: [
          {
            statement: 'show character y:base normal',
            previous: null,
          },
          {
            statement: 'show character y:mouth alone',
            previous: null,
          },
          {
            statement: 'show character y:eyes alone',
            previous: null,
          },
        ],
      },
      {
        parent: 'show character y angry_layered with fadeIn',
        layers: [
          {
            statement: 'show character y:base normal',
            previous: null,
          },
          {
            statement: 'show character y:mouth alone',
            previous: null,
          },
          {
            statement: 'show character y:eyes alone',
            previous: null,
          },
        ],
      },
    ]);

    cy.get('text-box').contains('Four');

    cy.rollback();

    cy.get('[data-sprite="angry_layered"]').should('not.exist');

    cy.wrap(this.monogatari).invoke('state', 'characters').should('deep.equal', []);
    cy.wrap(this.monogatari).invoke('state', 'characterLayers').should('deep.equal', []);

    cy.get('text-box').contains('Three');

    cy.rollback();

    cy.get('[data-sprite="angry_layered"]').should('be.visible');
    cy.get('[data-sprite="angry_layered"]').should('have.class', 'fadeIn');

    cy.get('[data-layer="base"]').should('be.visible');
    cy.get('[data-layer="mouth"]').should('be.visible');
    cy.get('[data-layer="eyes"]').should('be.visible');

    cy.wrap(this.monogatari).invoke('state', 'characters').should('deep.equal', ['show character y angry_layered with fadeIn']);
    cy.wrap(this.monogatari).invoke('state', 'characterLayers').should('deep.equal', [
      'show character y:base normal',
      'show character y:mouth alone',
      'show character y:eyes alone',
    ]);
    cy.wrap(this.monogatari).invoke('history', 'characterLayer').should('deep.equal', [
      {
        parent: 'show character y angry_layered with fadeIn',
        layers: [
          {
            statement: 'show character y:base normal',
            previous: null,
          },
          {
            statement: 'show character y:mouth alone',
            previous: null,
          },
          {
            statement: 'show character y:eyes alone',
            previous: null,
          },
        ],
      },
    ]);

    cy.get('text-box').contains('Two');

    cy.rollback();

    cy.get('text-box').contains('One');

    cy.wrap(this.monogatari).invoke('history', 'characterLayer').should('deep.equal', []);
    cy.wrap(this.monogatari).invoke('history', 'character').should('deep.equal', []);

    cy.wrap(this.monogatari).invoke('state', 'characterLayers').should('deep.equal', []);
    cy.wrap(this.monogatari).invoke('state', 'characters').should('deep.equal', []);
  });

  it('Shows an error when the layer has no assets', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y angry_layered',
        'One',
        'show character y:hat big',
        'Two',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('.fancy-error').should('be.visible');
    cy.get('.fancy-error').contains('The sprite "big" for layer "hat" of character "y" does not exist');
  });

  it('Shows an error and goes on when the layer isn\'t in the character\'s layers', function() {
    const yui = this.monogatari.character('y');

    this.monogatari.characters({
      'y': {
        ...yui,
        layer_assets: {
          ...yui.layer_assets,
          hat: {
            big: 'mouth/smile.png',
          },
        },
      },
    });

    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y angry_layered',
        'One',
        'show character y:hat big',
        'Two',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('.fancy-error').should('be.visible');
    cy.get('.fancy-error').contains('The layer "hat" isn\'t in the layers of character "y"');
    cy.get('text-box').contains('Two');
  });

  it('Keeps a layered sprite\'s size and place when one of its layers changes', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y angry_layered at right',
        'One',
        'show character y:mouth smile',
        'Two',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');

    cy.get('[data-character="y"] [data-content="wrapper"]').should(($wrapper) => {
      expect($wrapper[0].style.width).to.match(/^[\d.]+px$/);
    });

    cy.wait(300);

    cy.get('[data-character="y"]').then(($sprite) => {
      const before = $sprite[0].getBoundingClientRect();

      cy.proceed();
      cy.get('text-box').contains('Two');
      cy.get('[data-character="y"] img[data-layer="mouth"][data-sprite="smile"]').should('exist');
      cy.wait(500);

      cy.get('[data-character="y"]').should(($changed) => {
        const after = $changed[0].getBoundingClientRect();

        expect(Math.round(after.width), 'width').to.equal(Math.round(before.width));
        expect(Math.round(after.left), 'left').to.equal(Math.round(before.left));
      });
    });
  });

  it('Plays the exit animation of a layer', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y angry_layered',
        'One',
        'hide character y:mouth with fadeOut',
        'Two',
      ],
    });

    cy.start();
    cy.get('[data-layer="mouth"]').should('be.visible');
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.get('[data-layer="mouth"]').should('have.class', 'fadeOut');
    cy.get('[data-layer="mouth"]').should('not.exist');
    cy.get('[data-layer="base"]').should('be.visible');
    cy.get('[data-layer="eyes"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'characterLayers').should('deep.equal', [
      'show character y:base normal',
      'show character y:eyes alone',
    ]);
  });

  it('Removes a layer hidden with a class that is not an animation', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y angry_layered',
        'One',
        'hide character y:mouth with notAnAnimation',
        'Two',
      ],
    });

    cy.start();
    cy.get('[data-layer="mouth"]').should('be.visible');
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.get('[data-layer="mouth"]').should('not.exist');
  });

  it('Plays the end animation of a layer when it changes', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y angry_layered',
        'One',
        'show character y:mouth smile with fadeIn end-fadeOut',
        'Two',
        'show character y:mouth alone',
        'Three',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.get('[data-layer="mouth"][data-sprite="smile"]').should('be.visible');
    cy.proceed();
    cy.get('text-box').contains('Three');
    cy.get('[data-layer="mouth"][data-sprite="smile"]').should('have.class', 'fadeOut');
    cy.get('[data-layer="mouth"][data-sprite="smile"]').should('not.exist');
    cy.get('[data-layer="mouth"][data-sprite="alone"]').should('be.visible');
  });

  it('Keeps a layer removed by going back removed', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y angry_layered',
        'One',
        'show character y:eyebrows normal',
        'Two',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.get('[data-layer="eyebrows"]').should('be.visible');

    cy.rollback();
    cy.get('text-box').contains('One');
    cy.get('[data-layer="eyebrows"]').should('not.exist');
    cy.wrap(this.monogatari).invoke('state', 'characterLayers').should('deep.equal', [
      'show character y:base normal',
      'show character y:mouth alone',
      'show character y:eyes alone',
    ]);

    cy.get('character-sprite').then(([sprite]) => {
      expect(sprite.state.layers).to.not.have.property('eyebrows');

      // Drawing the sprite again from its state doesn't bring the layer back
      return sprite.forceRender();
    });

    cy.get('[data-layer="base"]').should('exist');
    cy.get('[data-layer="eyebrows"]').should('not.exist');
  });

  it('Brings back the layers the later sprite doesn\'t have when going back', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y happy_layered',
        'One',
        'show character y angry_layered',
        'Two',
        'show character y:eyebrows normal',
        'Three',
        'show character y angry_layered',
        'Four',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.get('[data-layer="eyebrows"]').should('not.exist');
    cy.proceed();
    cy.get('text-box').contains('Three');
    cy.proceed();
    cy.get('text-box').contains('Four');
    cy.get('[data-layer="eyebrows"]').should('not.exist');

    // A layer shown on its own comes back with the sprite it was shown on
    cy.rollback();
    cy.get('text-box').contains('Three');
    cy.get('[data-layer="eyebrows"][data-sprite="normal"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'characterLayers').should('deep.equal', [
      'show character y:base normal',
      'show character y:mouth alone',
      'show character y:eyes alone',
      'show character y:eyebrows normal',
    ]);

    cy.rollback();
    cy.get('text-box').contains('Two');
    cy.get('[data-layer="eyebrows"]').should('not.exist');

    // And so does one only the earlier sprite had
    cy.rollback();
    cy.get('text-box').contains('One');
    cy.get('[data-sprite="happy_layered"]').should('be.visible');
    cy.get('[data-layer="base"][data-sprite="arm_raised"]').should('be.visible');
    cy.get('[data-layer="mouth"][data-sprite="smile"]').should('be.visible');
    cy.get('[data-layer="eyebrows"][data-sprite="normal"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'characterLayers').should('deep.equal', [
      'show character y:base arm_raised',
      'show character y:mouth smile',
      'show character y:eyes alone',
      'show character y:eyebrows normal',
    ]);
    cy.wrap(this.monogatari).invoke('history', 'characterLayer').should('deep.equal', [
      {
        parent: 'show character y happy_layered',
        layers: [
          { statement: 'show character y:base arm_raised', previous: null },
          { statement: 'show character y:mouth smile', previous: null },
          { statement: 'show character y:eyes alone', previous: null },
          { statement: 'show character y:eyebrows normal', previous: null },
        ],
      },
    ]);
  });

  it('Brings back only a character\'s own layers when going back from a plain sprite', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.characters({
      'k': {
        name: 'Kana',
        directory: 'yui',
        layers: ['base', 'eyes'],
        sprites: {
          plain: 'happy.png',
          layered: {
            'base': 'normal',
            'eyes': 'alone',
          },
        },
        layer_assets: {
          base: {
            normal: 'layers/base.png',
          },
          eyes: {
            alone: 'layers/eyes_alone.png',
          },
        },
      },
    });

    this.monogatari.script({
      'Start': [
        'show character y happy_layered at left',
        'show character k layered at right',
        'One',
        'show character y happy at left',
        'Two',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.wrap(this.monogatari).invoke('state', 'characterLayers').should('deep.equal', [
      'show character k:base normal',
      'show character k:eyes alone',
    ]);

    cy.rollback();
    cy.get('text-box').contains('One');
    cy.get('[data-character="y"] [data-layer="base"][data-sprite="arm_raised"]').should('be.visible');
    cy.get('[data-character="y"] [data-layer]').should('have.length', 4);
    cy.get('[data-character="k"] [data-layer]').should('have.length', 2);
    cy.wrap(this.monogatari).invoke('state', 'characterLayers').should('deep.equal', [
      'show character k:base normal',
      'show character k:eyes alone',
      'show character y:base arm_raised',
      'show character y:mouth smile',
      'show character y:eyes alone',
      'show character y:eyebrows normal',
    ]);
  });

  it('Keeps every layer of a layered sprite inside it at each position', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show character y angry_layered at left',
        'One',
        'show character y angry_layered at center',
        'Two',
        'show character y angry_layered at right',
        'Three',
      ],
    });

    const expectLayersInside = () => {
      cy.get('character-sprite [data-layer]').should('have.length', 3).each(($layer) => {
        expect($layer[0].complete && $layer[0].naturalWidth > 0, 'layer loaded').to.equal(true);
      });

      cy.get('character-sprite').then(([sprite]) => {
        const box = sprite.getBoundingClientRect();

        for (const layer of sprite.querySelectorAll('[data-layer]')) {
          const rectangle = layer.getBoundingClientRect();

          expect(rectangle.left, `${layer.dataset.layer} left edge`).to.be.closeTo(box.left, 2);
          expect(rectangle.right, `${layer.dataset.layer} right edge`).to.be.at.most(box.right + 2);
        }
      });
    };

    cy.start();
    cy.get('text-box').contains('One');
    expectLayersInside();

    cy.proceed();
    cy.get('text-box').contains('Two');
    expectLayersInside();

    cy.proceed();
    cy.get('text-box').contains('Three');
    expectLayersInside();
  });
});
