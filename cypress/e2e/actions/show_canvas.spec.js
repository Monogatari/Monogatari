context('Show Canvas', () => {
  beforeEach(() => {
    cy.open();
    cy.loadTestAssets();
  });

  it('Displays a default base layer if none is provided', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show canvas square displayable with fadeIn',
        'y Tada!',
      ],
    });

    cy.start();
    cy.get('[data-layer="base"]').should('be.visible');
    cy.get('[canvas="square"]').should('have.class', 'fadeIn');
  });

  it('Displays provided layers correctly', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show canvas stars background with fadeIn',
        'y Tada!',
      ],
    });

    cy.start();
    cy.get('[data-layer="sky"]').should('be.visible');
    cy.get('[data-layer="stars"]').should('be.visible');
    cy.get('[canvas="stars"]').should('have.class', 'fadeIn');
  });

  it('Allows the game to continue while showing background canvas', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show canvas stars background with fadeIn',
        'One',
        'Two',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('text-box').contains('Two');
  });

  it('Removes canvas on rollback', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show canvas stars displayable with fadeIn',
        'Two',
      ],
    });

    cy.start();
    cy.wrap(this.monogatari).invoke('state', 'canvas').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'canvas').should('be.empty');
    cy.get('text-box').contains('One');

    cy.proceed();
    cy.get('[canvas="stars"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'canvas').should('deep.equal', ['show canvas stars displayable with fadeIn']);
    cy.wrap(this.monogatari).invoke('history', 'canvas').should('deep.equal', ['show canvas stars displayable with fadeIn']);
    cy.get('text-box').contains('Two');

    cy.rollback();
    cy.get('[canvas="stars"]').should('not.exist');
    cy.wrap(this.monogatari).invoke('state', 'canvas').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'canvas').should('be.empty');
    cy.get('text-box').contains('One');
  });

  it('Allows hiding the canvas from its object functions', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show canvas circle background with fadeIn',
        'wait 5000',
        'y Tada!',
      ],
    });

    cy.start();
    cy.get('[canvas="circle"]').should('be.visible');
    cy.wait(6000);
    cy.get('text-box').contains('Tada!');
    cy.get('[canvas="circle"]').should('not.exist');
    cy.wrap(this.monogatari).invoke('state', 'canvas').should('be.empty');
  });

  it('Only removes the last canvas that completely matches the statement', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show canvas stars background with fadeIn',
        'One',
        'show canvas stars displayable with fadeIn',
        'Two',
      ],
    });

    cy.start();
    cy.wrap(this.monogatari).invoke('state', 'canvas').should('deep.equal', ['show canvas stars background with fadeIn']);
    cy.wrap(this.monogatari).invoke('history', 'canvas').should('deep.equal', ['show canvas stars background with fadeIn']);
    cy.get('text-box').contains('One');

    cy.proceed();
    cy.wrap(this.monogatari).invoke('state', 'canvas').should('deep.equal', ['show canvas stars background with fadeIn', 'show canvas stars displayable with fadeIn']);
    cy.wrap(this.monogatari).invoke('history', 'canvas').should('deep.equal', ['show canvas stars background with fadeIn', 'show canvas stars displayable with fadeIn']);
    cy.get('text-box').contains('Two');

    cy.rollback();
    cy.wrap(this.monogatari).invoke('state', 'canvas').should('deep.equal', ['show canvas stars background with fadeIn']);
    cy.wrap(this.monogatari).invoke('history', 'canvas').should('deep.equal', ['show canvas stars background with fadeIn']);
    cy.get('text-box').contains('One');
    cy.get('[canvas="stars"][mode="background"]').should('be.visible');
    cy.get('[canvas="stars"][mode="displayable"]').should('not.exist');
  });

  it('Displays an error when an invalid mode was provided.', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show canvas stars whatever with fadeIn',
        'y Tada!',
      ],
    });

    cy.start();
    cy.get('.fancy-error').should('be.visible');
  });

  it('Displays an error when the object provided does not exist.', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show canvas whatever background with fadeIn',
        'y Tada!',
      ],
    });

    cy.start();
    cy.get('.fancy-error').should('be.visible');
  });

  it('Handles consecutive statements correctly', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show canvas stars background with fadeIn',
        'show canvas square displayable with fadeIn',
        'Two',
      ],
    });

    cy.start();
    cy.wrap(this.monogatari).invoke('state', 'canvas').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'canvas').should('be.empty');
    cy.get('text-box').contains('One');

    cy.proceed();
    cy.get('[canvas="stars"]').should('be.visible');
    cy.get('[canvas="square"]').should('be.visible');

    cy.wrap(this.monogatari).invoke('state', 'canvas').should('deep.equal', ['show canvas stars background with fadeIn', 'show canvas square displayable with fadeIn']);
    cy.wrap(this.monogatari).invoke('history', 'canvas').should('deep.equal', ['show canvas stars background with fadeIn', 'show canvas square displayable with fadeIn']);
    cy.get('text-box').contains('Two');

    cy.rollback();
    cy.get('[canvas="stars"]').should('not.exist');
    cy.get('[canvas="square"]').should('not.exist');
    cy.wrap(this.monogatari).invoke('state', 'canvas').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'canvas').should('be.empty');
    cy.get('text-box').contains('One');
  });

  it('Restores state correctly on load', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show canvas stars background with fadeIn',
        'show canvas square displayable with fadeIn',
        'Two',
        'end',
      ],
    });

    cy.start();
    cy.wrap(this.monogatari).invoke('state', 'canvas').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'canvas').should('be.empty');
    cy.get('text-box').contains('One');

    cy.proceed();
    cy.get('[canvas="stars"]').should('be.visible');
    cy.get('[canvas="square"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'canvas').should('deep.equal', ['show canvas stars background with fadeIn', 'show canvas square displayable with fadeIn']);
    cy.wrap(this.monogatari).invoke('history', 'canvas').should('deep.equal', ['show canvas stars background with fadeIn', 'show canvas square displayable with fadeIn']);
    cy.get('text-box').contains('Two');

    cy.save(1).then(() => {
      cy.proceed();
      cy.get('main-screen').should('be.visible');
      cy.wrap(this.monogatari).invoke('state', 'canvas').should('be.empty');
      cy.wrap(this.monogatari).invoke('history', 'canvas').should('be.empty');
      cy.get('[canvas]').should('not.exist');

      cy.load(1).then(() => {
        cy.get('main-screen').should('not.be.visible');
        cy.get('game-screen').should('be.visible');
        cy.get('[canvas="stars"]').should('be.visible');
        cy.get('[canvas="square"]').should('be.visible');
        cy.wrap(this.monogatari).invoke('state', 'canvas').should('deep.equal', ['show canvas stars background with fadeIn', 'show canvas square displayable with fadeIn']);
        cy.wrap(this.monogatari).invoke('history', 'canvas').should('deep.equal', ['show canvas stars background with fadeIn', 'show canvas square displayable with fadeIn']);
        cy.get('text-box').contains('Two');
      });
    });
  });

  it('Removes a modal canvas when going back while it waits', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show canvas square modal',
        'Two',
      ],
    });

    cy.start();
    cy.proceed();
    cy.get('[canvas="square"][mode="modal"]').should('be.visible');

    cy.rollback();
    cy.get('text-box').contains('One');
    cy.get('[canvas="square"]').should('not.exist');
    cy.wrap(this.monogatari).invoke('state', 'canvas').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'canvas').should('be.empty');

    cy.proceed();
    cy.get('[canvas="square"][mode="modal"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'canvas').should('deep.equal', ['show canvas square modal']);
  });

  it('Removes an immersive canvas when going back while it waits', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show canvas stars immersive',
        'Two',
      ],
    });

    cy.start();
    cy.proceed();
    cy.get('[canvas="stars"][mode="immersive"]').should('be.visible');

    cy.rollback();
    cy.get('text-box').contains('One');
    cy.get('[canvas="stars"]').should('not.exist');
    cy.wrap(this.monogatari).invoke('state', 'canvas').should('be.empty');
  });

  it('Goes back past a modal canvas its own code hid', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show canvas square modal',
        'Two',
      ],
    });

    cy.start();
    cy.proceed();
    cy.get('[canvas="square"][mode="modal"]').should('be.visible');

    // What a canvas object's own code does when its mini-game is over
    cy.wrap(this.monogatari).invoke('run', 'hide canvas square');
    cy.get('text-box').contains('Two');
    cy.get('[canvas="square"]').should('not.exist');

    cy.rollback();
    cy.get('text-box').contains('One');
    cy.wrap(this.monogatari).invoke('state', 'canvas').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'canvas').should('be.empty');
  });

  it('Gives each show its own copy of the nested values in state', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.action('Canvas').objects({
      counter: {
        state: {
          shown: { times: 0 },
          marks: [],
        },
        start: (layers, props, state) => {
          state.shown.times += 1;
          state.marks.push('start');
        },
      },
    });
    this.monogatari.script({
      'Start': [
        'show canvas counter',
        'One',
        'hide canvas counter',
        'show canvas counter',
        'Two',
      ],
    });

    cy.start();
    cy.get('[canvas="counter"]').its('0.props.object.state.shown.times').should('equal', 1);
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.get('[canvas="counter"]').its('0.props.object.state.shown.times').should('equal', 1);
    cy.get('[canvas="counter"]').its('0.props.object.state.marks').should('deep.equal', ['start']);
    cy.wrap(this.monogatari).invoke('action', 'Canvas').invoke('objects', 'counter').its('state.shown.times').should('equal', 0);
  });

  it('Reads a with right after the name as the start of the classes', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show canvas square with fadeIn',
        'Two',
      ],
    });

    cy.start();
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.get('.fancy-error').should('not.exist');
    cy.get('[canvas="square"][mode="displayable"]').should('be.visible');
    cy.get('[canvas="square"]').should('have.class', 'fadeIn');

    cy.rollback();
    cy.get('text-box').contains('One');
    cy.get('[canvas="square"]').should('not.exist');
    cy.wrap(this.monogatari).invoke('state', 'canvas').should('be.empty');
  });

  it('Lets the player click a modal canvas shown over particles', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show particles snow',
        'show canvas square modal',
        'Two',
      ],
    });

    cy.start();

    cy.get('[canvas="square"][mode="modal"] canvas').should('be.visible').then(($canvas) => {
      const box = $canvas[0].getBoundingClientRect();
      const element = $canvas[0].ownerDocument.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);

      expect(element.closest('canvas-container')).to.equal($canvas[0].closest('canvas-container'));
    });
  });
});
