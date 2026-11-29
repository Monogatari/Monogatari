context('Functions', () => {
  beforeEach(() => {
    cy.open();
  });

  it('Continues if the function returns anything but false', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        () => {
          return undefined;
        },
        'After',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Before');
    cy.proceed();
    cy.get('text-box').contains('After');
  });

  it('Continues if the function returns a promise that resolves to anything but false', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        () => {
          return new Promise((resolve, reject) => {
            setTimeout(() => {
              resolve(true);
            }, 500);
          });
        },
        'After',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Before');
    cy.proceed();
    cy.get('text-box').contains('After');
  });

  it('Stops if the function returns false', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        () => {
          return false;
        },
        'After',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Before');

    cy.proceed();

    cy.wait(100);
    cy.get('text-box').contains('Before');

    cy.proceed();
    cy.get('text-box').contains('After');
  });

  it('Stops if the function returns a promise that resolves to false', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        () => {
          return new Promise((resolve, reject) => {
            setTimeout(() => {
              resolve(false);
            }, 500);
          });
        },
        'After',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Before');

    cy.proceed();

    cy.wait(600);
    cy.get('text-box').contains('Before');

    cy.proceed();
    cy.get('text-box').contains('After');
  });

  it('Does not rollback', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        () => {
          return undefined;
        },
        'After',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Before');
    cy.proceed();
    cy.get('text-box').contains('After');
    cy.rollback();
    cy.wait(100);
    cy.get('text-box').contains('After');
  });

  it('Stays on the first line of a label it jumped to when going back, without running again', function() {
    let runs = 0;

    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        () => {
          runs++;
          this.monogatari.run('jump Second');

          return false;
        },
        'Never',
      ],
      'Second': [
        'First of Second',
        'Second of Second',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Before');
    cy.proceed();
    cy.get('text-box').contains('First of Second');

    cy.wrap(null).should(() => {
      expect(runs).to.equal(1);
    });

    cy.rollback();
    cy.wait(200);
    cy.get('text-box').contains('First of Second');
    cy.wrap(this.monogatari).invoke('state', 'label').should('equal', 'Second');
    cy.wrap(this.monogatari).invoke('state', 'step').should('equal', 0);

    cy.wrap(null).should(() => {
      expect(runs).to.equal(1);
    });

    cy.proceed();
    cy.get('text-box').contains('Second of Second');
  });

  it('Shows an error if anything goes wrong while executing the function', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        () => {
          const x = a + b;

          return new Promise((resolve, reject) => {
            setTimeout(() => {
              resolve(true);
            }, 500);
          });
        },
        'After',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Before');

    cy.proceed();

    cy.get('.fancy-error').should('be.visible');
  });

  it('Shows an error if it returns a rejected promise', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        () => {
          return new Promise((resolve, reject) => {
            setTimeout(() => {
              reject();
            }, 500);
          });
        },
        'After',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Before');

    cy.proceed();
    cy.wait(500);

    cy.get('.fancy-error').should('be.visible');
  });
});
