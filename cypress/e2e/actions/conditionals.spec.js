context('Conditionals', () => {
  beforeEach(() => {
    cy.visit('./dist/index.html');
    cy.get('main-screen').should('be.visible');
    cy.window().its('Monogatari.default').as('monogatari');
  });

  it('Runs the `True` branch when condition returns true.', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        {'Conditional': {
          'Condition': () => {
            return true;
          },
          'SomeString': 'SomeString',
          'True': 'True',
          'False': 'False',
        }},
      ],
    });

    cy.start();
    cy.get('text-box').contains('True');
  });

  it('Runs the `False` branch when condition returns false', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        {'Conditional': {
          'Condition': () => {
            return false;
          },
          'SomeString': 'SomeString',
          'True': 'True',
          'False': 'False',
        }},
      ],
    });

    cy.start();
    cy.get('text-box').contains('False');
  });

  it('Runs the branch whose name was returned by the condition.', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        {'Conditional': {
          'Condition': () => {
            return 'SomeString';
          },
          'SomeString': 'SomeString',
          'True': 'True',
          'False': 'False',
        }},
      ],
    });

    cy.start();
    cy.get('text-box').contains('SomeString');
  });

  it('Displays an error when trying to run a non existent branch.', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        {'Conditional': {
          'Condition': () => {
            return 'SomeStuff';
          },
          'SomeString': 'SomeString',
          'True': 'True',
          'False': 'False',
        }},
      ],
    });

    cy.start();
    cy.get('.fancy-error').should('be.visible');
  });

  it('Displays an error when trying to run a non existent branch.', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        {'Conditional': {
          'Condition': () => {
            return 'SomeStuff';
          },
          'SomeString': 'SomeString',
          'True': 'True',
          'False': 'False',
        }},
      ],
    });

    cy.start();
    cy.get('.fancy-error').should('be.visible');
  });

  it('Displays an error when trying to run a non-integer branch.', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        {'Conditional': {
          'Condition': () => {
            return 2.5;
          },
          0: 'SomeString',
          1: 'One',
          2: 'Two',
        }},
      ],
    });

    cy.start();
    cy.get('.fancy-error').should('be.visible');
  });

  it('Displays an error when trying to run a negative number branch.', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        {'Conditional': {
          'Condition': () => {
            return -1;
          },
          0: 'SomeString',
          1: 'One',
          2: 'Two',
        }},
      ],
    });

    cy.start();
    cy.get('.fancy-error').should('be.visible');
  });

  it('Runs the `False` branch when condition returns non boolean/string/numeric value.', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        {'Conditional': {
          'Condition': () => {
            return null;
          },
          'SomeString': 'SomeString',
          'True': 'True',
          'False': 'False',
        }},
      ],
    });

    cy.start();
    cy.get('text-box').contains('False');
  });

  it('Runs the correct branch when using numeric keys.', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        {'Conditional': {
          'Condition': () => {
            return 2;
          },
          0: 'SomeString',
          1: 'One',
          2: 'Two',
        }},
      ],
    });

    cy.start();
    cy.get('text-box').contains('Two');
  });

  it('Saves the branch taken in the `conditional` history.', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        {'Conditional': {
          'Condition': () => {
            return true;
          },
          'SomeString': 'SomeString',
          'True': 'True',
          'False': 'False',
        }},
      ],
    });

    cy.start();
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['True']);
  });

  it('Reverts the action (without advance) performed when rolling back.', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        {'Conditional': {
          'Condition': () => {
            return true;
          },
          'SomeString': 'SomeString',
          'True': 'True',
          'False': 'False',
        }},
        'After',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Before');
    cy.proceed();

    // cy.wait(500);
    cy.get('text-box').contains('True');
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['True']);

    // cy.wait(500);
    cy.proceed();
    cy.get('text-box').contains('After');

    // cy.wait(500);
    cy.rollback();
    cy.get('text-box').contains('True');
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['True']);
    cy.rollback();
    cy.get('text-box').contains('Before');
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('be.empty');
    cy.proceed();
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['True']);
  });

  it('Reverts the action (with advance) performed when rolling back.', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        {'Conditional': {
          'Condition': () => {
            return true;
          },
          'SomeString': 'SomeString',
          'True': 'show scene black',
          'False': 'False',
        }},
        'After',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Before');
    cy.proceed();

    // cy.wait(500);
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['True']);
    cy.get('text-box').contains('After');
    cy.rollback();
    cy.get('text-box').contains('Before');
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('be.empty');
  });

  it('Runs nested objects without immediate advance.', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        {'Conditional': {
          'Condition': () => {
            return true;
          },
          'SomeString': 'SomeString',
          'True': {'Conditional': {
            'Condition': () => {
              return true;
            },
            'SomeString': 'SomeString',
            'True': {'Conditional': {
              'Condition': () => {
                return true;
              },
              'SomeString': 'SomeString',
              'True': {'Conditional': {
                'Condition': () => {
                  return true;
                },
                'SomeString': 'SomeString',
                'True': 'True',
                'False': 'False',
              }},
              'False': 'False',
            }},
            'False': 'False',
          }},
          'False': 'False',
        }},
        'After',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Before');
    cy.proceed();

    // cy.wait(500);
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['True', 'True', 'True', 'True']);
    cy.get('text-box').contains('True');

    // cy.wait(500);
    cy.rollback();
    cy.get('text-box').contains('Before');
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('be.empty');
  });

  it('Runs nested objects with immediate advance.', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        {'Conditional': {
          'Condition': () => {
            return true;
          },
          'SomeString': 'SomeString',
          'True': {'Conditional': {
            'Condition': () => {
              return true;
            },
            'SomeString': 'SomeString',
            'True': {'Conditional': {
              'Condition': () => {
                return true;
              },
              'SomeString': 'SomeString',
              'True': {'Conditional': {
                'Condition': () => {
                  return true;
                },
                'SomeString': 'SomeString',
                'True': 'show background black',
                'False': 'False',
              }},
              'False': 'False',
            }},
            'False': 'False',
          }},
          'False': 'False',
        }},
        'After',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Before');
    cy.proceed();

    // cy.wait(500);
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['True', 'True', 'True', 'True']);
    cy.get('text-box').contains('After');

    // cy.wait(500);
    cy.rollback();
    cy.get('text-box').contains('Before');
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('be.empty');
  });

  it('Runs nested objects one after each other correctly.', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        {'Conditional': {
          'Condition': () => {
            return true;
          },
          'SomeString': 'SomeString',
          'True': {'Conditional': {
            'Condition': () => {
              return true;
            },
            'SomeString': 'SomeString',
            'True': {'Conditional': {
              'Condition': () => {
                return true;
              },
              'SomeString': 'SomeString',
              'True': {'Conditional': {
                'Condition': () => {
                  return true;
                },
                'SomeString': 'SomeString',
                'True': 'True',
                'False': 'False',
              }},
              'False': 'False',
            }},
            'False': 'False',
          }},
          'False': 'False',
        }},
        {'Conditional': {
          'Condition': () => {
            return true;
          },
          'SomeString': 'SomeString',
          'True': {'Conditional': {
            'Condition': () => {
              return true;
            },
            'SomeString': 'SomeString',
            'True': {'Conditional': {
              'Condition': () => {
                return true;
              },
              'SomeString': 'SomeString',
              'True': {'Conditional': {
                'Condition': () => {
                  return true;
                },
                'SomeString': 'SomeString',
                'True': 'True2',
                'False': 'False',
              }},
              'False': 'False',
            }},
            'False': 'False',
          }},
          'False': 'False',
        }},
        'After',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Before');
    cy.proceed();

    // cy.wait(500);
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['True', 'True', 'True', 'True']);
    cy.get('text-box').contains('True');

    // cy.wait(500);
    cy.proceed();
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['True', 'True', 'True', 'True', 'True', 'True', 'True', 'True']);
    cy.get('text-box').contains('True2');

    // cy.wait(500);
    cy.rollback();
    cy.get('text-box').contains('True');
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['True', 'True', 'True', 'True']);
    cy.proceed();
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['True', 'True', 'True', 'True', 'True', 'True', 'True', 'True']);
    cy.get('text-box').contains('True2');
    cy.proceed();
    cy.get('text-box').contains('After');
    cy.rollback();
    cy.rollback();
    cy.rollback();
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('be.empty');
    cy.get('text-box').contains('Before');
    cy.proceed();

    // cy.wait(500);
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['True', 'True', 'True', 'True']);
    cy.get('text-box').contains('True');

    // cy.wait(500);
    cy.proceed();
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['True', 'True', 'True', 'True', 'True', 'True', 'True', 'True']);
    cy.get('text-box').contains('True2');

    // cy.wait(500);
    cy.rollback();
    cy.get('text-box').contains('True');
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['True', 'True', 'True', 'True']);
    cy.proceed();
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['True', 'True', 'True', 'True', 'True', 'True', 'True', 'True']);
    cy.get('text-box').contains('True2');
    cy.proceed();
    cy.get('text-box').contains('After');
    cy.rollback();
    cy.rollback();
    cy.rollback();
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('be.empty');
  });

  it('Restores the state correctly after a save and load.', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        {'Conditional': {
          'Condition': () => {
            return true;
          },
          'SomeString': 'SomeString',
          'True': {'Conditional': {
            'Condition': () => {
              return true;
            },
            'SomeString': 'SomeString',
            'True': {'Conditional': {
              'Condition': () => {
                return true;
              },
              'SomeString': 'SomeString',
              'True': {'Conditional': {
                'Condition': () => {
                  return true;
                },
                'SomeString': 'SomeString',
                'True': 'True',
                'False': 'False',
              }},
              'False': 'False',
            }},
            'False': 'False',
          }},
          'False': 'False',
        }},
        {'Conditional': {
          'Condition': () => {
            return true;
          },
          'SomeString': 'SomeString',
          'True': {'Conditional': {
            'Condition': () => {
              return true;
            },
            'SomeString': 'SomeString',
            'True': {'Conditional': {
              'Condition': () => {
                return true;
              },
              'SomeString': 'SomeString',
              'True': {'Conditional': {
                'Condition': () => {
                  return true;
                },
                'SomeString': 'SomeString',
                'True': 'True2',
                'False': 'False',
              }},
              'False': 'False',
            }},
            'False': 'False',
          }},
          'False': 'False',
        }},
        'After',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Before');
    cy.proceed();

    // cy.wait(500);
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['True', 'True', 'True', 'True']);
    cy.get('text-box').contains('True');

    // cy.wait(500);
    cy.proceed();
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['True', 'True', 'True', 'True', 'True', 'True', 'True', 'True']);
    cy.get('text-box').contains('True2');

    // cy.wait(500);
    cy.rollback();
    cy.get('text-box').contains('True');
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['True', 'True', 'True', 'True']);
    cy.proceed();
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['True', 'True', 'True', 'True', 'True', 'True', 'True', 'True']);
    cy.get('text-box').contains('True2');
    cy.proceed();
    cy.get('text-box').contains('After');
    cy.rollback();
    cy.rollback();
    cy.rollback();
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('be.empty');
    cy.get('text-box').contains('Before');
    cy.proceed();

    // cy.wait(500);
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['True', 'True', 'True', 'True']);
    cy.get('text-box').contains('True');

    // cy.wait(500);
    cy.proceed();
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['True', 'True', 'True', 'True', 'True', 'True', 'True', 'True']);
    cy.get('text-box').contains('True2');

    cy.save(1).then(() => {
      cy.load(1).then(() => {
        this.monogatari.run(this.monogatari.label()[this.monogatari.state('step')]).then(() => {
          cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['True', 'True', 'True', 'True', 'True', 'True', 'True', 'True']);
          cy.get('text-box').contains('True2');
          cy.wait(500);

          cy.rollback();
          cy.get('text-box').contains('True');
          cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['True', 'True', 'True', 'True']);
          cy.proceed();
          cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['True', 'True', 'True', 'True', 'True', 'True', 'True', 'True']);
          cy.get('text-box').contains('True2');
          cy.proceed();
          cy.get('text-box').contains('After');
          cy.rollback();
          cy.rollback();
          cy.rollback();
          cy.wrap(this.monogatari).invoke('history', 'conditional').should('be.empty');
          cy.get('text-box').contains('Before');
          cy.proceed();

          // cy.wait(500);
          cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['True', 'True', 'True', 'True']);
          cy.get('text-box').contains('True');

          // cy.wait(500);
          cy.proceed();
          cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['True', 'True', 'True', 'True', 'True', 'True', 'True', 'True']);
          cy.get('text-box').contains('True2');

          // cy.wait(500);
          cy.rollback();
          cy.get('text-box').contains('True');
          cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['True', 'True', 'True', 'True']);
          cy.proceed();
          cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['True', 'True', 'True', 'True', 'True', 'True', 'True', 'True']);
          cy.get('text-box').contains('True2');
          cy.proceed();
          cy.get('text-box').contains('After');
          cy.rollback();
          cy.rollback();
          cy.rollback();
          cy.wrap(this.monogatari).invoke('history', 'conditional').should('be.empty');
        });
      });
    });
  });

  it('Goes on to the next statement when the branch it picked isn\'t there', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        {'Conditional': {
          'Condition': () => {
            return false;
          },
          'True': 'True',
        }},
        'Middle',
        {'Conditional': {
          'Condition': () => {
            return true;
          },
          'False': 'False',
        }},
        'After',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Before');
    cy.proceed();
    cy.get('text-box').contains('Middle');
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['False']);

    cy.proceed();
    cy.get('text-box').contains('After');
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['False', 'True']);

    cy.rollback();
    cy.get('text-box').contains('Middle');
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('deep.equal', ['False']);

    cy.rollback();
    cy.get('text-box').contains('Before');
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('be.empty');
  });

  it('Runs only the branch the Condition picked when that branch fails', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        {'Conditional': {
          'Condition': () => {
            return true;
          },
          'True': 'jump Missing',
          'False': 'False',
        }},
        'After',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Before');
    cy.proceed();

    cy.get('.fancy-error').should('be.visible').contains('Missing');
    cy.get('text-box').should('not.contain', 'False');
    cy.wrap(this.monogatari).invoke('history', 'conditional').should('be.empty');
  });
});
