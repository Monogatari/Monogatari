context('Reversible Functions', () => {
  beforeEach(() => {
    cy.open();
  });

  it('Continues if the function returns anything but false', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        {'Function': {
          'Apply': () => {
            return undefined;
          },
          'Reverse': () => {
            return undefined;
          },
        }},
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
        {'Function': {
          'Apply': () => {
            return new Promise((resolve, reject) => {
              setTimeout(() => {
                resolve(true);
              }, 500);
            });
          },
          'Reverse': () => {
            return new Promise((resolve, reject) => {
              setTimeout(() => {
                resolve(true);
              }, 500);
            });
          },
        }},
        'After',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Before');
    cy.proceed();
    cy.get('text-box').contains('After');
  });

  it('Continues after reverting if the function returns a promise that resolves to anything but false', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        {'Function': {
          'Apply': () => {
            return new Promise((resolve, reject) => {
              setTimeout(() => {
                resolve(true);
              }, 500);
            });
          },
          'Reverse': () => {
            return new Promise((resolve, reject) => {
              setTimeout(() => {
                resolve(true);
              }, 500);
            });
          },
        }},
        'After',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Before');
    cy.proceed();
    cy.get('text-box').contains('After');

    cy.rollback();
    cy.wait(500);
    cy.get('text-box').contains('Before');
  });

  it('Stops if the function returns false', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        {'Function': {
          'Apply': () => {
            return false;
          },
          'Reverse': () => {
            return false;
          },
        }},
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

  it('Stops after applying if the function returns a promise that resolves to false', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        {'Function': {
          'Apply': () => {
            return new Promise((resolve, reject) => {
              setTimeout(() => {
                resolve(false);
              }, 500);
            });
          },
          'Reverse': () => {
            return new Promise((resolve, reject) => {
              setTimeout(() => {
                resolve(false);
              }, 500);
            });
          },
        }},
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

  it('Stops after reverting if the function returns a promise that resolves to false', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.storage({
      step: 1,
    });
    this.monogatari.script({
      'Start': [
        'Before',
        {'Function': {
          'Apply': function() {
            return new Promise((resolve, reject) => {
              setTimeout(() => {
                this.storage({
                  step: 2,
                });
                resolve(false);
              }, 500);
            });
          },
          'Reverse': function() {
            return new Promise((resolve, reject) => {
              setTimeout(() => {
                this.storage({
                  step: 3,
                });
                resolve(false);
              }, 500);
            });
          },
        }},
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
    cy.wait(500);
    cy.wrap(this.monogatari).invoke('storage', 'step').should('equal', 2);

    cy.rollback();
    cy.wait(500);
    cy.get('text-box').contains('After');
    cy.wrap(this.monogatari).invoke('storage', 'step').should('equal', 3);
  });

  it('Shows an error if anything goes wrong while executing the function', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        {'Function': {
          'Apply': () => {
            const x = a + b;

            return new Promise((resolve, reject) => {
              setTimeout(() => {
                resolve(true);
              }, 500);
            });
          },
          'Reverse': () => {
            return new Promise((resolve, reject) => {
              setTimeout(() => {
                resolve(true);
              }, 500);
            });
          },
        }},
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
        {'Function': {
          'Apply': () => {
            return new Promise((resolve, reject) => {
              setTimeout(() => {
                reject();
              }, 500);
            });
          },
          'Reverse': () => {
            return new Promise((resolve, reject) => {
              setTimeout(() => {
                reject();
              }, 500);
            });
          },
        }},
        'After',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Before');

    cy.proceed();
    cy.wait(500);

    cy.get('.fancy-error').should('be.visible');
  });

  it('Leaves the script\'s own object as it was written', function() {
    this.monogatari.setting('TypeAnimation', false);

    const statement = {'Function': {
      'Apply': () => {
        return true;
      },
      'Reverse': () => {
        return true;
      },
    }};

    this.monogatari.script({
      'Start': [
        'Before',
        statement,
        'After',
      ],
    });

    cy.start();
    cy.proceed();

    cy.get('text-box').contains('After').then(() => {
      expect(Object.keys(statement.Function)).to.deep.equal(['Apply', 'Reverse']);
    });
  });

  it('Runs a `Reverse` function when going back after a save is loaded', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.storage({ points: 0 });

    const script = () => ({
      'Start': [
        'Before',
        {'Function': {
          'Apply': function() {
            this.storage({ points: this.storage('points') + 1 });
          },
          'Reverse': function() {
            this.storage({ points: this.storage('points') - 1 });
          },
        }},
        'After',
      ],
    });

    this.monogatari.script(script());

    cy.start();
    cy.proceed();
    cy.get('text-box').contains('After');
    cy.wrap(this.monogatari).invoke('storage', 'points').should('equal', 1);

    cy.save(1).then(() => {
      // A new page builds new statement objects: the one that ran is gone.
      this.monogatari.script(script());
    });

    cy.load(1);
    cy.get('text-box').contains('After');
    cy.wrap(this.monogatari).invoke('storage', 'points').should('equal', 1);

    cy.rollback();
    cy.get('text-box').contains('Before');
    cy.wrap(this.monogatari).invoke('storage', 'points').should('equal', 0);
    cy.get('.fancy-error').should('not.exist');
  });
});
