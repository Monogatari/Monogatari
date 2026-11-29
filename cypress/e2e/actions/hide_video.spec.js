context('Hide Video', () => {
  beforeEach(() => {
    cy.open();
    cy.loadTestAssets();
    cy.window().its('Monogatari.default').as('monogatari');
  });

  it('Removes video element when it gets hidden by the script', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino displayable with fadeIn loop',
        'wait 100',
        'hide video kirino with fadeOut',
        'y Tada!',
      ],
    });

    cy.start();
    cy.wait(100);
    cy.get('[data-video="kirino"]').should('not.exist');
  });

  it('Removes video element immediately without animation', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino displayable loop',
        'One',
        'hide video kirino',
        'y Tada!',
      ],
    });

    cy.start();
    cy.get('[data-video="kirino"]').should('be.visible');
    cy.proceed();
    cy.get('[data-video="kirino"]').should('not.exist');
  });

  it('Restores video element when rolling back', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino displayable with fadeIn loop',
        'One',
        'hide video kirino with fadeOut',
        'y Tada!',
      ],
    });

    cy.start();
    cy.wrap(this.monogatari).invoke('state', 'videos').should('deep.equal', ['show video kirino displayable with fadeIn loop']);

    cy.proceed();
    cy.get('[data-video="kirino"]').should('not.exist');
    cy.wrap(this.monogatari).invoke('state', 'videos').should('deep.equal', []);
    cy.rollback();
    cy.get('[data-video="kirino"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'videos').should('deep.equal', ['show video kirino displayable with fadeIn loop']);
  });

  it('Restores video element when rolling back', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show video kirino displayable with fadeIn loop',
        'show video dandelion displayable with fadeIn loop',
        'Two',
        'hide video dandelion with fadeOut',
        'hide video kirino with fadeOut',
        'Three',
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

    cy.proceed();
    cy.get('[data-video="kirino"]').should('not.exist');
    cy.get('[data-video="dandelion"]').should('not.exist');
    cy.wrap(this.monogatari).invoke('state', 'videos').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'video').should('deep.equal', ['show video kirino displayable with fadeIn loop', 'show video dandelion displayable with fadeIn loop']);
    cy.get('text-box').contains('Three');

    cy.rollback();
    cy.get('[data-video="kirino"]').should('be.visible');
    cy.get('[data-video="dandelion"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'videos').should('deep.equal', ['show video kirino displayable with fadeIn loop', 'show video dandelion displayable with fadeIn loop']);
    cy.wrap(this.monogatari).invoke('history', 'video').should('deep.equal', ['show video kirino displayable with fadeIn loop', 'show video dandelion displayable with fadeIn loop']);
    cy.get('text-box').contains('Two');

    cy.rollback();

    cy.wrap(this.monogatari).invoke('state', 'videos').should('be.empty');
    cy.wrap(this.monogatari).invoke('history', 'video').should('be.empty');
    cy.get('text-box').contains('One');
  });

  it('Updates state correctly when hiding a video', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino displayable loop',
        'One',
        'hide video kirino',
        'Two',
      ],
    });

    cy.start();
    cy.wrap(this.monogatari).invoke('state', 'videos').should('deep.equal', ['show video kirino displayable loop']);
    cy.get('text-box').contains('One');

    cy.proceed();
    cy.wrap(this.monogatari).invoke('state', 'videos').should('be.empty');
    cy.get('text-box').contains('Two');
  });

  it('Preserves history when hiding a video', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino displayable loop',
        'One',
        'hide video kirino',
        'Two',
      ],
    });

    cy.start();
    cy.wrap(this.monogatari).invoke('history', 'video').should('deep.equal', ['show video kirino displayable loop']);
    cy.get('text-box').contains('One');

    cy.proceed();

    // History should still contain the video even after hiding
    cy.wrap(this.monogatari).invoke('history', 'video').should('deep.equal', ['show video kirino displayable loop']);
    cy.get('text-box').contains('Two');
  });

  it('Hides video with animation class', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino displayable loop',
        'One',
        'hide video kirino with fadeOut',
        'Two',
      ],
    });

    cy.start();
    cy.get('[data-video="kirino"]').should('be.visible');
    cy.get('text-box').contains('One');

    cy.proceed();

    // After animation ends, video should be removed
    cy.get('[data-video="kirino"]').should('not.exist');
    cy.get('text-box').contains('Two');
  });

  it('Hides only the specified video when multiple exist', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino displayable loop',
        'show video dandelion displayable loop',
        'One',
        'hide video kirino',
        'Two',
      ],
    });

    cy.start();
    cy.get('[data-video="kirino"]').should('be.visible');
    cy.get('[data-video="dandelion"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'videos').should('have.length', 2);
    cy.get('text-box').contains('One');

    cy.proceed();
    cy.get('[data-video="kirino"]').should('not.exist');
    cy.get('[data-video="dandelion"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'videos').should('deep.equal', ['show video dandelion displayable loop']);
    cy.get('text-box').contains('Two');
  });

  it('Lets the player move on after hiding a modal video', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino modal',
        'hide video kirino',
        'One',
        'Two',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.get('[data-video="kirino"]').should('not.exist');
    cy.wrap(this.monogatari).invoke('action', 'Video').its('blocking').should('equal', false);

    cy.proceed();
    cy.get('text-box').contains('Two');
  });

  it('Shows nothing on rollback when the video was not showing', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino displayable loop',
        'Zero',
        'hide video kirino',
        'One',
        'hide video kirino',
        'Two',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Zero');
    cy.proceed();
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.get('[data-video="kirino"]').should('not.exist');

    // The second hide found nothing to hide: going back over it shows nothing
    cy.rollback();
    cy.get('text-box').contains('One');
    cy.get('[data-video="kirino"]').should('not.exist');
    cy.wrap(this.monogatari).invoke('state', 'videos').should('be.empty');

    // The first one hid the video: going back over it shows it once
    cy.rollback();
    cy.get('text-box').contains('Zero');
    cy.get('[data-video="kirino"]').should('have.length', 1);
    cy.wrap(this.monogatari).invoke('state', 'videos').should('deep.equal', ['show video kirino displayable loop']);
  });

  it('Shows the video once on rollback while it still fades out', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino displayable loop',
        'One',
        'hide video kirino with fadeOut slower',
        'Two',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('text-box').contains('Two');

    cy.rollback();
    cy.get('[data-video="kirino"]').should('have.length', 1);
    cy.get('[data-video="kirino"]').should('not.have.class', 'fadeOut');
  });

  it('Records nothing for a video the game hides from its own code', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'show video kirino displayable loop',
        'One',
        function() {
          this.run('hide video kirino', false);

          return true;
        },
        'Two',
        'show video dandelion displayable loop',
        'Three',
        'hide video dandelion',
        'Four',
      ],
    });

    cy.start();
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.get('[data-video="kirino"]').should('not.exist');
    cy.wrap(this.monogatari).invoke('history', 'hideVideo').should('be.empty');

    cy.proceed();
    cy.proceed();
    cy.get('text-box').contains('Four');
    cy.wrap(this.monogatari).invoke('history', 'hideVideo').should('deep.equal', ['show video dandelion displayable loop']);

    // Going back over the script's hide brings back the video it hid
    cy.rollback();
    cy.get('text-box').contains('Three');
    cy.get('[data-video="dandelion"]').should('have.length', 1);
    cy.get('[data-video="kirino"]').should('not.exist');
    cy.wrap(this.monogatari).invoke('history', 'hideVideo').should('be.empty');
  });
});
