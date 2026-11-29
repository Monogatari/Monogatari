context('Show Video', () => {
  beforeEach(() => {
    cy.open();
    cy.loadTestAssets();
    cy.window().its('Monogatari.default').as('monogatari');
  });

  it('Displays a video in modal mode correctly', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino modal with fadeIn close',
        'y Tada!',
      ],
    });

    cy.start();
    cy.get('[data-video="kirino"][data-mode="modal"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'videos').should('deep.equal', ['show video kirino modal with fadeIn close']);
  });

  it('Displays a video in displayable mode correctly', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino displayable with fadeIn loop',
        'y Tada!',
      ],
    });

    cy.start();
    cy.get('[data-video="kirino"][data-mode="displayable"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'videos').should('deep.equal', ['show video kirino displayable with fadeIn loop']);
    cy.get('text-box').contains('Tada!');
  });

  it('Allows the game to continue while playing a background video', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino background with fadeIn',
        'One',
        'Two',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('text-box').contains('Two');
  });

  it('Closes the video automatically and proceeds to the next statement when close was provided on immersive mode', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino immersive with fadeIn close',
        'y Tada!',
      ],
    });

    cy.start();
    cy.wait(6000);
    cy.get('text-box').contains('Tada!');
  });

  it('Closes the video automatically and proceeds to the next statement when close was provided on background mode', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino background with fadeIn close',
        'y Tada!',
      ],
    });

    cy.start();
    cy.wait(6000);
    cy.get('text-box').contains('Tada!');
  });

  it('Removes the video from the state when closed automatically on immersive mode', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino immersive with fadeIn close',
        'y Tada!',
      ],
    });

    cy.start();
    cy.wait(6000);
    cy.wrap(this.monogatari).invoke('state', 'videos').should('be.empty');
  });

  it('Removes the video from the state when closed automatically on background mode', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino background with fadeIn close',
        'y Tada!',
      ],
    });

    cy.start();
    cy.wait(6000);
    cy.wrap(this.monogatari).invoke('state', 'videos').should('be.empty');
  });

  it('Only removes the last video that completely matches the statement', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino background with fadeIn close',
        'wait 100',
        'show video kirino displayable with fadeIn',
        'y Tada!',
      ],
    });

    cy.start();
    cy.wait(100);
    cy.wrap(this.monogatari).invoke('state', 'videos').should('deep.equal', ['show video kirino background with fadeIn close', 'show video kirino displayable with fadeIn']);
    cy.wait(5000);
    cy.wrap(this.monogatari).invoke('state', 'videos').should('deep.equal', ['show video kirino displayable with fadeIn']);
    cy.get('[data-video="kirino"][data-mode="displayable"]').should('be.visible');
  });

  it('Displays an error when an invalid mode was provided.', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino whatever with fadeIn loop',
        'y Tada!',
      ],
    });

    cy.start();
    cy.get('.fancy-error').should('be.visible');
  });

  it('Removes video on rollback', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show video kirino displayable with fadeIn loop',
        'Two',
      ],
    });

    cy.start();
    cy.wrap(this.monogatari).invoke('state', 'videos').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'video').should('be.empty');
    cy.get('text-box').contains('One');

    cy.proceed();
    cy.get('[data-video="kirino"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'videos').should('deep.equal', ['show video kirino displayable with fadeIn loop']);
    cy.wrap(this.monogatari).invoke('history', 'video').should('deep.equal', ['show video kirino displayable with fadeIn loop']);
    cy.get('text-box').contains('Two');

    cy.rollback();
    cy.get('[data-video="kirino"]').should('not.exist');
    cy.wrap(this.monogatari).invoke('state', 'videos').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'video').should('be.empty');
    cy.get('text-box').contains('One');
  });

  it('Handles consecutive statements correctly', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show video kirino displayable with fadeIn loop',
        'show video dandelion displayable with fadeIn loop',
        'Two',
      ],
    });

    cy.start();
    cy.wrap(this.monogatari).invoke('state', 'videos').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'video').should('be.empty');
    cy.get('text-box').contains('One');

    cy.proceed();
    cy.get('[data-video="kirino"]').should('be.visible');
    cy.get('[data-video="dandelion"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'videos').should('deep.equal', ['show video kirino displayable with fadeIn loop', 'show video dandelion displayable with fadeIn loop']);
    cy.wrap(this.monogatari).invoke('history', 'video').should('deep.equal', ['show video kirino displayable with fadeIn loop', 'show video dandelion displayable with fadeIn loop']);
    cy.get('text-box').contains('Two');

    cy.rollback();
    cy.get('[data-video="kirino"]').should('not.exist');
    cy.get('[data-video="dandelion"]').should('not.exist');
    cy.wrap(this.monogatari).invoke('state', 'videos').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'video').should('be.empty');
    cy.get('text-box').contains('One');
  });

  it('Restores state correctly on load', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show video kirino displayable with fadeIn loop',
        'show video dandelion displayable with fadeIn loop',
        'Two',
        'end',
      ],
    });

    cy.start();
    cy.wrap(this.monogatari).invoke('state', 'videos').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'video').should('be.empty');
    cy.get('text-box').contains('One');

    cy.proceed();
    cy.get('[data-video="kirino"]').should('be.visible');
    cy.get('[data-video="dandelion"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'videos').should('deep.equal', ['show video kirino displayable with fadeIn loop', 'show video dandelion displayable with fadeIn loop']);
    cy.wrap(this.monogatari).invoke('history', 'video').should('deep.equal', ['show video kirino displayable with fadeIn loop', 'show video dandelion displayable with fadeIn loop']);
    cy.get('text-box').contains('Two');

    cy.save(1).then(() => {
      cy.proceed();
      cy.get('main-screen').should('be.visible');
      cy.wrap(this.monogatari).invoke('state', 'videos').should('be.empty');
      cy.wrap(this.monogatari).invoke('history', 'video').should('be.empty');
      cy.get('[data-video]').should('not.exist');

      cy.load(1).then(() => {
        cy.get('main-screen').should('not.be.visible');
        cy.get('game-screen').should('be.visible');
        cy.get('[data-video="kirino"]').should('be.visible');
        cy.get('[data-video="dandelion"]').should('be.visible');
        cy.wrap(this.monogatari).invoke('state', 'videos').should('deep.equal', ['show video kirino displayable with fadeIn loop', 'show video dandelion displayable with fadeIn loop']);
        cy.wrap(this.monogatari).invoke('history', 'video').should('deep.equal', ['show video kirino displayable with fadeIn loop', 'show video dandelion displayable with fadeIn loop']);
        cy.get('text-box').contains('Two');
      });
    });
  });

  it('Applies loop attribute when specified', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino displayable loop',
        'y Tada!',
      ],
    });

    cy.start();
    cy.get('[data-video="kirino"]').should('have.attr', 'loop');
  });

  it('Applies controls attribute when specified', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino displayable controls',
        'y Tada!',
      ],
    });

    cy.start();
    cy.get('[data-video="kirino"]').should('have.attr', 'controls');
  });

  it('Blocks game progression in modal mode until video ends', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino modal',
        'y Tada!',
      ],
    });

    cy.start();
    cy.get('[data-video="kirino"][data-mode="modal"]').should('be.visible');

    // Game should be blocked - trying to proceed shouldn't work immediately
    cy.wrap(this.monogatari).invoke('action', 'Video').its('blocking').should('eq', true);
  });

  it('Blocks game progression in immersive mode', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino immersive',
        'y Tada!',
      ],
    });

    cy.start();
    cy.get('[data-video="kirino"][data-mode="immersive"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('action', 'Video').its('blocking').should('eq', true);
  });

  it('Does not block game progression in displayable mode', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino displayable loop',
        'y Tada!',
      ],
    });

    cy.start();
    cy.get('[data-video="kirino"][data-mode="displayable"]').should('be.visible');
    cy.get('text-box').contains('Tada!');
  });

  it('Handles multiple videos of different modes', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino background loop',
        'show video dandelion displayable loop',
        'y Tada!',
      ],
    });

    cy.start();
    cy.get('[data-video="kirino"][data-mode="background"]').should('exist');
    cy.get('[data-video="dandelion"][data-mode="displayable"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'videos').should('have.length', 2);
    cy.get('text-box').contains('Tada!');
  });

  it('Applies animation classes correctly', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino displayable with fadeIn loop',
        'y Tada!',
      ],
    });

    cy.start();
    cy.get('[data-video="kirino"]').should('have.class', 'animated');
    cy.get('[data-video="kirino"]').should('have.class', 'fadeIn');
  });

  it('Clears all videos on game reset', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino displayable loop',
        'show video dandelion background loop',
        'y Tada!',
        'end',
      ],
    });

    cy.start();
    cy.get('[data-video="kirino"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'videos').should('have.length', 2);

    cy.proceed();
    cy.get('main-screen').should('be.visible');
    cy.get('[data-video]').should('not.exist');
    cy.wrap(this.monogatari).invoke('state', 'videos').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'video').should('be.empty');
  });

  it('Plays in modal mode when the mode is left out before other words', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino with close',
        'y Tada!',
      ],
    });

    cy.start();
    cy.get('[data-video="kirino"][data-mode="modal"]').should('be.visible');
    cy.get('.fancy-error').should('not.exist');
    cy.wrap(this.monogatari).invoke('state', 'videos').should('deep.equal', ['show video kirino with close']);
  });

  it('Forgets a video with its mode left out when going back', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Zero',
        'show video kirino with loop',
        'One',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Zero');
    cy.proceed();
    cy.get('text-box').contains('One');
    cy.wrap(this.monogatari).invoke('state', 'videos').should('have.length', 1);

    cy.rollback();
    cy.get('text-box').contains('Zero');
    cy.get('[data-video="kirino"]').should('not.exist');
    cy.wrap(this.monogatari).invoke('state', 'videos').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'video').should('be.empty');
  });

  it('Keeps the line behind a modal video with close when it ends', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino modal close',
        'One',
        'Two',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.wait(6000);
    cy.get('[data-video="kirino"]').should('not.exist');
    cy.get('text-box').contains('One');
    cy.wrap(this.monogatari).invoke('state', 'videos').should('be.empty');

    cy.proceed();
    cy.get('text-box').contains('Two');
  });

  it('Lets the player move on once a modal video without close ends', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino modal',
        'One',
        'Two',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.wait(6000);
    cy.wrap(this.monogatari).invoke('action', 'Video').its('blocking').should('equal', false);

    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.get('[data-video="kirino"]').should('not.exist');
  });

  it('Waits for a click after an immersive video without close ends', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino immersive',
        'One',
      ],
    });

    cy.start();
    cy.get('[data-video="kirino"][data-mode="immersive"]').should('be.visible');
    cy.wait(6000);
    cy.get('[data-video="kirino"]').should('exist');
    cy.wrap(this.monogatari).invoke('action', 'Video').its('blocking').should('equal', false);

    cy.proceed();
    cy.get('text-box').contains('One');
    cy.get('[data-video="kirino"]').should('not.exist');
    cy.wrap(this.monogatari).invoke('state', 'videos').should('be.empty');
  });

  it('Removes an immersive video that plays when going back', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Zero',
        'show video kirino immersive close',
        'One',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Zero');
    cy.proceed();
    cy.get('[data-video="kirino"][data-mode="immersive"]').should('be.visible');

    cy.rollback();
    cy.get('[data-video="kirino"]').should('not.exist');
    cy.get('text-box').contains('Zero');
    cy.wrap(this.monogatari).invoke('action', 'Video').its('blocking').should('equal', false);
    cy.wrap(this.monogatari).invoke('state', 'videos').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'video').should('be.empty');

    // Waiting past the video's length doesn't move the game on
    cy.wait(6000);
    cy.get('text-box').contains('Zero');
  });

  it('Goes on when an immersive video does not load', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Zero',
        'show video missing immersive close',
        'One',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Zero');
    cy.proceed();
    cy.get('text-box').contains('One');
    cy.get('[data-video]').should('not.exist');
    cy.wrap(this.monogatari).invoke('action', 'Video').its('blocking').should('equal', false);
    cy.wrap(this.monogatari).invoke('state', 'videos').should('be.empty');
  });

  it('Lets the player move on when a modal video does not load', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video missing modal',
        'One',
        'Two',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.get('[data-video]').should('not.exist');
    cy.proceed();
    cy.get('text-box').contains('Two');
  });
});
