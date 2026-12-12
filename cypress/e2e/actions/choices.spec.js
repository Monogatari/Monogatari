context('Choices', () => {
  beforeEach(() => {
    cy.open().then(function() {
      this.monogatari.$('choice', {'Choice': {
        'Dialog': 'This is a choice',
        'One': {
          'Text': 'One',
          'Do': 'One',
        },
        'Two': {
          'Text': 'Two',
          'Do': 'Two',
        },
        'Three': {
          'Text': 'Three',
          'Do': 'Three',
        },
        'Disabled': {
          'Text': 'Disabled',
          'Do': 'Disabled',
          'Clickable': () => {
            return false;
          },
        },
        'Hidden': {
          'Text': 'Hidden',
          'Do': 'Hidden',
          'Condition': () => {
            return false;
          },
        },
        'OnClick': {
          'Text': 'On Click',
          'Do': 'On Click',
          'onClick': function() {
            this.storage('clicked', true);
          },
        },
        'OnChosen': {
          'Text': 'On Chosen',
          'Do': 'On Chosen',
          'onChosen': function() {
            this.storage({ clicked: true });
          },
        },
      }});

      this.monogatari.$('nvlChoice', {'Choice': {
        'Dialog': 'nvl This is a choice',
        'One': {
          'Text': 'One',
          'Do': 'One',
        },
        'Two': {
          'Text': 'Two',
          'Do': 'Two',
        },
        'Three': {
          'Text': 'Three',
          'Do': 'Three',
        },
        'Disabled': {
          'Text': 'Disabled',
          'Do': 'Disabled',
          'Clickable': () => {
            return false;
          },
        },
        'Hidden': {
          'Text': 'Hidden',
          'Do': 'Hidden',
          'Condition': () => {
            return false;
          },
        },
        'OnClick': {
          'Text': 'On Click',
          'Do': 'On Click',
          'onClick': function() {
            this.storage('clicked', true);
          },
        },
        'OnChosen': {
          'Text': 'On Chosen',
          'Do': 'On Chosen',
          'onChosen': function() {
            this.storage({ clicked: true });
          },
        },
      }});
    });
  });

  it('Displays dialog when one is provided', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        '$ choice',
        'After',
      ],
    });

    cy.start();
    cy.proceed();

    cy.get('text-box').contains('This is a choice');
  });

  it('Doesn\'t display choices whose `Condition` function returned false.', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        '$ choice',
        'After',
      ],
    });

    cy.start();
    cy.proceed();

    cy.get('[data-choice="Hidden"]').should('not.exist');
  });

  it('Shows choices whose `Clickable` function returned false as disabled.', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        '$ choice',
        'After',
      ],
    });

    cy.start();
    cy.proceed();

    cy.get('[data-choice="Disabled"]').should('be.disabled');
  });

  it('Disappears after a choice is chosen.', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        '$ choice',
        'After',
      ],
    });

    cy.start();
    cy.proceed();

    cy.get('[data-choice="Two"]').click();
    cy.get('choice-container').should('not.exist');
  });

  it('Runs the `Do` action on a choice when it\'s clicked.', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        '$ choice',
        'After',
      ],
    });

    cy.start();
    cy.proceed();

    cy.get('[data-choice="Two"]').click();
    cy.get('text-box').contains('Two');
  });

  it('Runs the onChosen function on a choice when it is clicked.', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        '$ choice',
        'After',
      ],
    });

    cy.start();
    cy.proceed();

    cy.get('[data-choice="OnChosen"]').click();
    cy.wrap(this.monogatari).invoke('storage', 'clicked').should('equal', true);
  });

  it('Saves the selected choice on the `choice` history.', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        '$ choice',
        'After',
      ],
    });

    cy.start();

    cy.get('text-box').contains('Before');

    cy.proceed();

    cy.get('choice-container').should('be.visible');
    cy.get('text-box').contains('This is a choice');
    cy.wait(150);
    cy.get('[data-choice="One"]').click();
    cy.get('text-box').contains('One');
    cy.wait(150);

    cy.proceed();

    cy.wrap(this.monogatari).invoke('history', 'choice').should('deep.equal', ['One']);
    cy.get('text-box').contains('After');

    cy.rollback();

    cy.get('choice-container').should('be.visible');
    cy.wrap(this.monogatari).invoke('history', 'choice').should('be.empty');

    cy.rollback();

    cy.get('choice-container').should('not.exist');
    cy.get('text-box').contains('Before');
  });

  it('Handles consecutive statements correctly', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        '$ choice',
        '$ choice',
        '$ choice',
        'After',
      ],
    });

    cy.start();

    cy.get('text-box').contains('Before');

    cy.proceed();

    cy.get('choice-container').should('be.visible');
    cy.get('text-box').contains('This is a choice');
    cy.wait(150);
    cy.get('[data-choice="One"]').click();
    cy.get('text-box').contains('One');
    cy.wait(150);

    cy.proceed();

    cy.get('choice-container').should('be.visible');
    cy.get('text-box').contains('This is a choice');
    cy.wait(150);
    cy.get('[data-choice="Two"]').click();
    cy.get('text-box').contains('Two');
    cy.wait(150);

    cy.proceed();

    cy.get('choice-container').should('be.visible');
    cy.get('text-box').contains('This is a choice');
    cy.wait(150);
    cy.get('[data-choice="Three"]').click();
    cy.get('text-box').contains('Three');
    cy.wait(150);

    cy.proceed();

    cy.wrap(this.monogatari).invoke('history', 'choice').should('deep.equal', ['One', 'Two', 'Three']);
    cy.get('text-box').contains('After');

    cy.rollback();

    cy.get('choice-container').should('be.visible');
    cy.wrap(this.monogatari).invoke('history', 'choice').should('deep.equal', ['One', 'Two']);

    cy.rollback();

    cy.get('choice-container').should('be.visible');
    cy.wrap(this.monogatari).invoke('history', 'choice').should('deep.equal', ['One']);

    cy.rollback();

    cy.get('choice-container').should('be.visible');
    cy.wrap(this.monogatari).invoke('history', 'choice').should('deep.equal', []);

    cy.rollback();

    cy.get('choice-container').should('not.exist');
    cy.get('text-box').contains('Before');
  });

  it('Displays timer when one is provided', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        {'Choice': {
          'Dialog': 'This is a choice',
          'One': {
            'Text': 'One',
            'Do': 'One',
          },
          'Timer': {
            // Time in milliseconds
            time: 5000,

            // The function to run when the time is over
            callback: () => {
              // Get all choices being shown and that are not disabled
              // const choices = window.monogatari.element ().find ('[data-choice]:not([disabled])');

              // // Pick one of those options randomly
              // const random = choices.get (window.monogatari.random (0, choices.length - 1));

              // // Fake a click on it
              // random.click ();

              // Promise friendly!
              return Promise.resolve();
            },
          },
        }},
        'After',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Before');
    cy.wrap(this.monogatari).invoke('global', '_ChoiceTimer').should('have.length', 0);
    cy.proceed();
    cy.get('text-box').contains('This is a choice');
    cy.get('timer-display').should('be.visible');
    cy.wrap(this.monogatari).invoke('global', '_ChoiceTimer').should('have.length', 1);
    cy.wrap(this.monogatari).invoke('global', '_choice_pending_rollback').should('have.length', 1);
    cy.wrap(this.monogatari).invoke('global', '_choice_just_rolled_back').should('have.length', 0);

    cy.get('[data-choice="One"]').click();

    cy.wait(150);
    cy.wrap(this.monogatari).invoke('global', '_choice_pending_rollback').should('be.empty');
    cy.wrap(this.monogatari).invoke('global', '_choice_just_rolled_back').should('have.length', 0);
    cy.get('timer-display').should('not.exist');
    cy.wrap(this.monogatari).invoke('global', '_ChoiceTimer').should('have.length', 0);
    cy.get('text-box').contains('One');
    cy.proceed();

    cy.get('text-box').contains('After');

    cy.rollback();
    cy.get('text-box').contains('This is a choice');
    cy.get('timer-display').should('be.visible');
    cy.wrap(this.monogatari).invoke('global', '_choice_pending_rollback').should('have.length', 1);
    cy.wrap(this.monogatari).invoke('global', '_choice_just_rolled_back').should('have.length', 0);
    cy.wrap(this.monogatari).invoke('global', '_ChoiceTimer').should('have.length', 1);

    cy.get('text-box').contains('This is a choice');
    cy.get('timer-display').should('be.visible');
    cy.wrap(this.monogatari).invoke('global', '_ChoiceTimer').should('have.length', 1);
    cy.wrap(this.monogatari).invoke('global', '_choice_pending_rollback').should('have.length', 1);
    cy.wrap(this.monogatari).invoke('global', '_choice_just_rolled_back').should('have.length', 0);

    cy.get('[data-choice="One"]').click();

    cy.wait(150);
    cy.wrap(this.monogatari).invoke('global', '_choice_pending_rollback').should('be.empty');
    cy.wrap(this.monogatari).invoke('global', '_choice_just_rolled_back').should('have.length', 0);
    cy.get('timer-display').should('not.exist');
    cy.wrap(this.monogatari).invoke('global', '_ChoiceTimer').should('have.length', 0);
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('text-box').contains('After');

    cy.rollback();
    cy.get('text-box').contains('This is a choice');
    cy.get('timer-display').should('be.visible');
    cy.wrap(this.monogatari).invoke('global', '_choice_pending_rollback').should('have.length', 1);
    cy.wrap(this.monogatari).invoke('global', '_choice_just_rolled_back').should('have.length', 0);
    cy.wrap(this.monogatari).invoke('global', '_ChoiceTimer').should('have.length', 1);

    cy.rollback();
    cy.wrap(this.monogatari).invoke('global', '_choice_pending_rollback').should('be.empty');
    cy.wrap(this.monogatari).invoke('global', '_choice_just_rolled_back').should('have.length', 0);
    cy.get('text-box').contains('Before');
    cy.wrap(this.monogatari).invoke('global', '_ChoiceTimer').should('have.length', 0);
  });

  // it ('Supports nested statements.', function () {
  //   this.monogatari.setting ('TypeAnimation', false);
  //   this.monogatari.script ({
  //     'Start': [
  //       'Before',
  //       {'Choice':{
  //         'Dialog': 'This is a choice',
  //         'One': {
  //           'Text': 'One',
  //           'Do': {'Choice':{
  //             'Dialog': 'This is a choice 2',
  //             'One': {
  //               'Text': 'One',
  //               'Do': {'Choice':{
  //                 'Dialog': 'This is a choice 3',
  //                 'One': {
  //                   'Text': 'One',
  //                   'Do': {'Choice':{
  //                     'Dialog': 'This is a choice 4',
  //                     'One': {
  //                       'Text': 'One',
  //                       'Do': 'One'
  //                     },
  //                     'Two': {
  //                       'Text': 'Two',
  //                       'Do': 'Two'
  //                     },
  //                     'Disabled': {
  //                       'Text': 'Disabled',
  //                       'Do': 'Disabled',
  //                       'Clickable': function () {
  //                         return false;
  //                       }
  //                     },
  //                     'Hidden': {
  //                       'Text': 'Hidden',
  //                       'Do': 'Hidden',
  //                       'Condition': function () {
  //                         return false;
  //                       }
  //                     },
  //                     'OnChosen': {
  //                       'Text': 'On Click',
  //                       'Do': 'On Click',
  //                       'onChosen': function () {
  //                         this.storage ({ clicked: true });
  //                       }
  //                     }
  //                   }}
  //                 },
  //                 'Two': {
  //                   'Text': 'Two',
  //                   'Do': 'Two'
  //                 },
  //                 'Disabled': {
  //                   'Text': 'Disabled',
  //                   'Do': 'Disabled',
  //                   'Clickable': function () {
  //                     return false;
  //                   }
  //                 },
  //                 'Hidden': {
  //                   'Text': 'Hidden',
  //                   'Do': 'Hidden',
  //                   'Condition': function () {
  //                     return false;
  //                   }
  //                 },
  //                 'OnChosen': {
  //                   'Text': 'On Click',
  //                   'Do': 'On Click',
  //                   'onChosen': function () {
  //                     this.storage ({ clicked: true });
  //                   }
  //                 }
  //               }}
  //             },
  //             'Two': {
  //               'Text': 'Two',
  //               'Do': 'Two'
  //             },
  //             'Disabled': {
  //               'Text': 'Disabled',
  //               'Do': 'Disabled',
  //               'Clickable': function () {
  //                 return false;
  //               }
  //             },
  //             'Hidden': {
  //               'Text': 'Hidden',
  //               'Do': 'Hidden',
  //               'Condition': function () {
  //                 return false;
  //               }
  //             },
  //             'OnChosen': {
  //               'Text': 'On Click',
  //               'Do': 'On Click',
  //               'onChosen': function () {
  //                 this.storage ({ clicked: true });
  //               }
  //             }
  //           }}
  //         },
  //         'Two': {
  //           'Text': 'Two',
  //           'Do': 'Two'
  //         },
  //         'Disabled': {
  //           'Text': 'Disabled',
  //           'Do': 'Disabled',
  //           'Clickable': function () {
  //             return false;
  //           }
  //         },
  //         'Hidden': {
  //           'Text': 'Hidden',
  //           'Do': 'Hidden',
  //           'Condition': function () {
  //             return false;
  //           }
  //         },
  //         'OnChosen': {
  //           'Text': 'On Click',
  //           'Do': 'On Click',
  //           'onChosen': function () {
  //             this.storage ({ clicked: true });
  //           }
  //         }
  //       }},
  //       'After'
  //     ]
  //   });

  //   cy.start ();
  //   cy.proceed ();

  //   cy.get ('text-box').contains ('This is a choice');

  //   cy.get ('[data-choice="One"]').click ();
  //   cy.get ('text-box').contains ('This is a choice 2');

  //   cy.get ('[data-choice="One"]').click ();
  //   cy.get ('text-box').contains ('This is a choice 3');

  //   cy.get ('[data-choice="One"]').click ();
  //   cy.get ('text-box').contains ('This is a choice 4');

  //   cy.get ('[data-choice="One"]').click ();
  //   cy.get ('text-box').contains ('One');

  //   cy.wrap (this.monogatari).invoke ('history', 'choice').should ('deep.equal', ['One', 'One', 'One', 'One']);

  //   cy.rollback ();
  //   cy.get ('text-box').contains ('This is a choice 4');

  //   cy.rollback ();
  //   cy.get ('text-box').contains ('This is a choice 3');

  //   cy.rollback ();
  //   cy.get ('text-box').contains ('This is a choice 2');

  //   cy.rollback ();
  //   cy.get ('text-box').contains ('This is a choice');

  //   cy.rollback ();
  //   cy.get ('text-box').contains ('Before');
  //   cy.wrap (this.monogatari).invoke ('history', 'choice').should ('be.empty');

  // });

  it('Works with NVL mode', function() {
    cy.loadTestAssets({ nvl: true });
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'nvl Before',
        '$ nvlChoice',
        'nvl After',
      ],
    });

    cy.start();
    cy.proceed();

    cy.get('text-box').contains('Before');

    cy.proceed();

    cy.get('text-box').contains('This is a choice');

    cy.get('[data-choice="One"]').click();

    cy.get('text-box').contains('One');

    cy.rollback();
    cy.get('choice-container').should('be.visible');
    cy.get('text-box [data-spoke]').should('have.length', 2);
    cy.get('text-box').contains('Before');
    cy.get('text-box').contains('This is a choice');
    cy.wrap(this.monogatari).invoke('history', 'choice').should('be.empty');

    cy.rollback();
    cy.get('choice-container').should('not.exist');
    cy.get('text-box [data-spoke]').should('have.length', 1);
    cy.get('text-box').contains('Before');

    cy.rollback();
    cy.get('text-box').contains('Before');
  });

  it('Shows the NVL page with the menu again when going back from the line after it', function() {
    cy.loadTestAssets({ nvl: true });
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'nvl Before',
        '$ nvlChoice',
        'nvl After',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Before');
    cy.proceed();
    cy.get('[data-choice="One"]').click();
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('text-box').contains('After');

    cy.rollback();
    cy.get('choice-container').should('be.visible');
    cy.get('text-box [data-spoke]').should('have.length', 2);
    cy.get('text-box').contains('Before');
    cy.get('text-box').contains('This is a choice');

    cy.rollback();
    cy.get('choice-container').should('not.exist');
    cy.get('text-box [data-spoke]').should('have.length', 1);
    cy.get('text-box').contains('Before');
  });

  it('Lets the game go on after a choice whose options each have a `Condition`', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        {'Choice': {
          'Dialog': 'Pick one',
          'Shown': {
            'Text': 'Shown',
            'Do': 'next',
            'Condition': () => {
              return true;
            },
          },
          'Hidden': {
            'Text': 'Hidden',
            'Do': 'next',
            'Condition': () => {
              return false;
            },
          },
        }},
        'After',
        'Last',
      ],
    });

    cy.start();
    cy.proceed();
    cy.get('[data-choice="Shown"]').click();
    cy.get('text-box').contains('After');
    cy.wrap(this.monogatari).invoke('global', 'block').should('equal', false);

    cy.proceed();
    cy.get('text-box').contains('Last');

    cy.rollback();
    cy.get('text-box').contains('After');
  });

  it('Gives disabled options a look of their own', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        '$ choice',
        'After',
      ],
    });

    cy.start();
    cy.proceed();

    cy.get('[data-choice="Disabled"]').should('have.css', 'opacity', '0.5');
    cy.get('[data-choice="Disabled"]').should('have.css', 'cursor', 'not-allowed');
    cy.get('[data-choice="One"]').should('have.css', 'opacity', '1');
  });

  it('Shows an error and goes on with the next statement when every option is hidden', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        {'Choice': {
          'Dialog': 'Pick one',
          'Left': {
            'Text': 'Left',
            'Do': 'Went left',
            'Condition': () => {
              return false;
            },
          },
          'Right': {
            'Text': 'Right',
            'Do': 'Went right',
            'Condition': () => {
              return false;
            },
          },
        }},
        'After',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Before');
    cy.proceed();

    cy.get('.fancy-error').should('be.visible').contains('Every option of this choice is hidden');
    cy.get('.fancy-error button').click();

    cy.get('choice-container').should('not.exist');
    cy.get('text-box').contains('After');
    cy.wrap(this.monogatari).invoke('history', 'choice').should('be.empty');

    cy.rollback();
    cy.get('text-box').contains('Before');
    cy.wrap(this.monogatari).invoke('history', 'choiceOutcome').should('be.empty');
  });

  it('Goes on with the next statement when the option picked has no `Do`', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        {'Choice': {
          'Dialog': 'Pick one',
          'Empty': {
            'Text': 'Empty',
          },
          'Object': {
            'Text': 'Object',
            'Do': { 'Function': { 'Apply': () => {} } },
          },
        }},
        'After',
      ],
    });

    cy.start();
    cy.proceed();

    cy.get('.fancy-error').should('have.length', 1).contains('The option "Empty" has no statement to run');
    cy.get('.fancy-error button').click();
    cy.get('.fancy-error').should('have.length', 1).contains('The option "Object" has no statement to run');
    cy.get('.fancy-error button').click();

    cy.get('[data-choice="Empty"]').click();
    cy.get('choice-container').should('not.exist');
    cy.get('text-box').contains('After');
    cy.wrap(this.monogatari).invoke('history', 'choice').should('deep.equal', ['Empty']);

    cy.rollback();
    cy.get('.fancy-error button').click();
    cy.get('.fancy-error button').click();
    cy.get('.fancy-error').should('not.exist');
    cy.get('[data-choice="Object"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('history', 'choice').should('be.empty');

    cy.get('[data-choice="Object"]').click();
    cy.get('text-box').contains('After');
    cy.wrap(this.monogatari).invoke('history', 'choice').should('deep.equal', ['Object']);
  });

  it('Shows the menu again when going back from the line an option\'s `Do` showed', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.storage({ points: 0 });
    this.monogatari.script({
      'Start': [
        'Before',
        {'Choice': {
          'Dialog': 'Want some lunch?',
          'Yes': {
            'Text': 'Yes',
            'Do': 'Thank you',
            'onChosen': function() {
              this.storage({ points: this.storage('points') + 1 });
            },
            'onRevert': function() {
              this.storage({ points: this.storage('points') - 1 });
            },
          },
          'No': {
            'Text': 'No',
            'Do': 'Maybe later',
          },
        }},
        'After',
      ],
    });

    cy.start();
    cy.proceed();

    cy.get('[data-choice="Yes"]').click();
    cy.get('text-box').contains('Thank you');
    cy.wrap(this.monogatari).invoke('storage', 'points').should('equal', 1);
    cy.wrap(this.monogatari).invoke('history', 'choice').should('deep.equal', ['Yes']);

    cy.rollback();
    cy.get('choice-container').should('be.visible');
    cy.get('text-box').contains('Want some lunch?');
    cy.wrap(this.monogatari).invoke('storage', 'points').should('equal', 0);
    cy.wrap(this.monogatari).invoke('history', 'choice').should('be.empty');
    cy.wrap(this.monogatari).invoke('state', 'step').should('equal', 1);

    cy.get('[data-choice="Yes"]').click();
    cy.get('text-box').contains('Thank you');
    cy.wrap(this.monogatari).invoke('storage', 'points').should('equal', 1);
    cy.wrap(this.monogatari).invoke('history', 'choice').should('deep.equal', ['Yes']);

    cy.proceed();
    cy.get('text-box').contains('After');

    cy.rollback();
    cy.get('choice-container').should('be.visible');
    cy.wrap(this.monogatari).invoke('storage', 'points').should('equal', 0);

    cy.rollback();
    cy.get('choice-container').should('not.exist');
    cy.get('text-box').contains('Before');
  });

  it('Shows the menu again when going back from an option whose `Do` failed', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.storage({ points: 0 });
    this.monogatari.script({
      'Start': [
        'Before',
        {'Choice': {
          'Dialog': 'Where to?',
          'Go': {
            'Text': 'Go',
            'Do': 'jump Nowhere',
            'onChosen': function() {
              this.storage({ points: this.storage('points') + 1 });
            },
            'onRevert': function() {
              this.storage({ points: this.storage('points') - 1 });
            },
          },
        }},
        'After',
      ],
    });

    cy.start();
    cy.proceed();

    cy.get('[data-choice="Go"]').click();
    cy.get('[data-error]').should('exist');
    cy.get('choice-container').should('not.exist');
    cy.wrap(this.monogatari).invoke('storage', 'points').should('equal', 1);
    cy.wrap(this.monogatari).invoke('history', 'choice').should('deep.equal', ['Go']);

    cy.rollback();
    cy.get('choice-container').should('have.length', 1);
    cy.get('[data-choice="Go"]').should('have.length', 1);
    cy.wrap(this.monogatari).invoke('storage', 'points').should('equal', 0);
    cy.wrap(this.monogatari).invoke('history', 'choice').should('be.empty');
    cy.wrap(this.monogatari).invoke('state', 'step').should('equal', 1);
  });

  it('Doesn\'t go back past a pick whose `onChosen` has no `onRevert`', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.storage({ points: 0 });
    this.monogatari.script({
      'Start': [
        'Before',
        {'Choice': {
          'Dialog': 'Where to?',
          'Library': {
            'Text': 'Library',
            'Do': 'jump Library',
            'onChosen': function() {
              this.storage({ points: this.storage('points') + 1 });
            },
          },
          'Stay': {
            'Text': 'Stay',
            'Do': 'You stay',
            'onChosen': function() {
              this.storage({ points: this.storage('points') + 1 });
            },
          },
        }},
        'After',
      ],
      'Library': [
        'In the library',
        'end',
      ],
    });

    cy.start();
    cy.proceed();

    cy.get('[data-choice="Library"]').click();
    cy.get('text-box').contains('In the library');

    cy.rollback();
    cy.get('choice-container').should('not.exist');
    cy.get('text-box').contains('In the library');
    cy.wrap(this.monogatari).invoke('state', 'label').should('equal', 'Library');
    cy.wrap(this.monogatari).invoke('state', 'step').should('equal', 0);
    cy.wrap(this.monogatari).invoke('storage', 'points').should('equal', 1);
    cy.wrap(this.monogatari).invoke('history', 'choice').should('deep.equal', ['Library']);
  });

  it('Stays on the line an option\'s `Do` showed when its `onChosen` has no `onRevert`', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.storage({ points: 0 });
    this.monogatari.script({
      'Start': [
        'Before',
        {'Choice': {
          'Dialog': 'Where to?',
          'Stay': {
            'Text': 'Stay',
            'Do': 'You stay',
            'onChosen': function() {
              this.storage({ points: this.storage('points') + 1 });
            },
          },
        }},
        'After',
      ],
    });

    cy.start();
    cy.proceed();
    cy.get('[data-choice="Stay"]').click();
    cy.get('text-box').contains('You stay');

    cy.rollback();
    cy.get('choice-container').should('not.exist');
    cy.get('text-box').contains('You stay');
    cy.wrap(this.monogatari).invoke('storage', 'points').should('equal', 1);
    cy.wrap(this.monogatari).invoke('history', 'choice').should('deep.equal', ['Stay']);

    cy.proceed();
    cy.get('text-box').contains('After');

    cy.rollback();
    cy.get('choice-container').should('not.exist');
    cy.get('text-box').contains('After');
    cy.wrap(this.monogatari).invoke('storage', 'points').should('equal', 1);
  });

  it('Shows the line an option\'s `Do` showed when a save made on it is loaded', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.storage({ points: 0 });
    this.monogatari.script({
      'Start': [
        'Before',
        {'Choice': {
          'Dialog': 'Want some lunch?',
          'Yes': {
            'Text': 'Yes',
            'Do': 'Thank you',
            'onChosen': function() {
              this.storage({ points: this.storage('points') + 1 });
            },
            'onRevert': function() {
              this.storage({ points: this.storage('points') - 1 });
            },
          },
          'No': {
            'Text': 'No',
            'Do': 'Maybe later',
          },
        }},
        'After',
      ],
    });

    cy.start();
    cy.proceed();
    cy.get('[data-choice="Yes"]').click();
    cy.get('text-box').contains('Thank you');

    cy.save(1);
    cy.load(1);

    cy.get('text-box').contains('Thank you');
    cy.get('choice-container').should('not.exist');
    cy.wrap(this.monogatari).invoke('storage', 'points').should('equal', 1);
    cy.wrap(this.monogatari).invoke('history', 'choice').should('deep.equal', ['Yes']);

    cy.rollback();
    cy.get('choice-container').should('be.visible');
    cy.wrap(this.monogatari).invoke('storage', 'points').should('equal', 0);
    cy.wrap(this.monogatari).invoke('history', 'choice').should('be.empty');

    cy.get('[data-choice="No"]').click();
    cy.get('text-box').contains('Maybe later');
    cy.wrap(this.monogatari).invoke('history', 'choice').should('deep.equal', ['No']);
  });

  it('Shows the menu again each time the game comes back to it', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        {'Choice': {
          'Dialog': 'Where to?',
          'Talk': {
            'Text': 'Talk',
            'Do': 'Hello',
          },
          'Leave': {
            'Text': 'Leave',
            'Do': 'jump Outside',
          },
        }},
        'jump Start',
      ],
      'Outside': [
        'Outside',
        'end',
      ],
    });

    cy.start();
    cy.get('[data-choice="Talk"]').click();
    cy.get('text-box').contains('Hello');
    cy.proceed();

    cy.get('choice-container').should('be.visible');
    cy.get('text-box').contains('Where to?');

    cy.save(1);
    cy.load(1);

    cy.get('choice-container').should('be.visible');
    cy.get('[data-choice="Leave"]').click();
    cy.get('text-box').contains('Outside');
    cy.wrap(this.monogatari).invoke('history', 'choice').should('deep.equal', ['Talk', 'Leave']);
  });

  it('Goes back over a pick that only the `choice` history recorded, as saves from 2.8 do', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before',
        '$ choice',
        'After',
      ],
    });

    cy.start();
    cy.proceed();
    cy.get('[data-choice="Two"]').click();
    cy.get('text-box').contains('Two');
    cy.proceed();

    cy.get('text-box').contains('After').then(() => {
      // A save from 2.8 has the choice history and no outcomes.
      this.monogatari.history({ choiceOutcome: [] });
    });

    cy.rollback();
    cy.get('choice-container').should('be.visible');
    cy.wrap(this.monogatari).invoke('history', 'choice').should('be.empty');

    cy.rollback();
    cy.get('text-box').contains('Before');
  });

  it('Leaves the script\'s own option objects as they were written', function() {
    this.monogatari.setting('TypeAnimation', false);

    const choice = {'Choice': {
      'Dialog': 'Pick one',
      'One': {
        'Text': 'One',
        'Do': 'One',
      },
    }};

    this.monogatari.script({
      'Start': [
        choice,
        'After',
      ],
    });

    cy.start();

    cy.get('[data-choice="One"]').should('be.visible').then(() => {
      expect(Object.keys(choice.Choice.One)).to.deep.equal(['Text', 'Do']);
    });
  });

  // A second tap in the first instant after a pick (a double tap, two
  // fingers, a click and a key together) must not move the game past the menu
  // the option leads to. A person rarely taps this fast; automated tests and
  // auto-clickers always do.
  for (const delay of [0, 20, 50]) {
    it(`Keeps the menu an option's jump leads to when the player taps ${delay} ms after the pick`, function() {
      this.monogatari.setting('TypeAnimation', false);
      this.monogatari.script({
        'Start': [
          {'Choice': {
            'Go': {
              'Text': 'Go',
              'Do': 'jump Room',
            },
          }},
        ],
        'Room': [
          'show scene #223344',
          'show scene #334455',
          {'Choice': {
            'Pick': {
              'Text': 'Pick',
              'Do': 'jump End',
            },
          }},
        ],
        'End': [
          'The end',
        ],
      });

      cy.start();

      cy.get('[data-choice="Go"]').then(([button]) => {
        button.click();

        setTimeout(() => {
          this.monogatari.proceed({ userInitiated: true, skip: false, autoPlay: false }).catch(() => {});
        }, delay);
      });

      cy.get('[data-choice="Pick"]').should('be.visible');
      cy.wait(500);
      cy.get('[data-choice="Pick"]').should('be.visible');
      cy.get('.fancy-error').should('not.exist');
      cy.wrap(this.monogatari).invoke('state', 'label').should('equal', 'Room');
      cy.wrap(this.monogatari).invoke('state', 'step').should('equal', 2);

      cy.get('[data-choice="Pick"]').click();
      cy.get('text-box').contains('The end');
    });
  }

  it('Keeps a menu that an option\'s `Do` went on to waiting for a pick', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        {'Choice': {
          'Go': {
            'Text': 'Go',
            'Do': 'next',
          },
        }},
        'show scene #223344',
        {'Choice': {
          'Pick': {
            'Text': 'Pick',
            'Do': 'jump End',
          },
        }},
      ],
      'End': [
        'The end',
      ],
    });

    cy.start();
    cy.get('[data-choice="Go"]').click();
    cy.get('[data-choice="Pick"]').should('be.visible');

    // A tap on the stage while the menu shows waits for a pick
    cy.proceed();
    cy.wait(300);
    cy.get('[data-choice="Pick"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('state', 'step').should('equal', 2);
    cy.get('.fancy-error').should('not.exist');
  });

  it('Takes away centered text the player taps past right after a pick', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        {'Choice': {
          'Go': {
            'Text': 'Go',
            'Do': 'jump Chapter',
          },
        }},
      ],
      'Chapter': [
        'show scene #223344',
        'centered Chapter One',
        'The chapter begins',
      ],
    });

    cy.start();

    cy.get('[data-choice="Go"]').then(([button]) => {
      button.click();

      setTimeout(() => {
        this.monogatari.proceed({ userInitiated: true, skip: false, autoPlay: false }).catch(() => {});
      }, 0);
    });

    // The tap came before the title showed, so the title waits for the next one
    cy.get('centered-dialog').contains('Chapter One');
    cy.wait(300);
    cy.get('centered-dialog').should('exist');
    cy.wrap(this.monogatari).invoke('state', 'step').should('equal', 1);

    cy.proceed();
    cy.get('text-box').contains('The chapter begins');
    cy.get('centered-dialog').should('not.exist');
  });

  for (const delay of [0, 20, 50]) {
    it(`Keeps the first menu when the player taps ${delay} ms after starting the game`, function() {
      this.monogatari.setting('TypeAnimation', false);
      this.monogatari.script({
        'Start': [
          'show scene #223344',
          'show scene #334455',
          {'Choice': {
            'Pick': {
              'Text': 'Pick',
              'Do': 'jump End',
            },
          }},
        ],
        'End': [
          'The end',
        ],
      });

      cy.get('[data-action="start"]').then(([button]) => {
        button.click();

        setTimeout(() => {
          this.monogatari.proceed({ userInitiated: true, skip: false, autoPlay: false }).catch(() => {});
        }, delay);
      });

      cy.get('[data-choice="Pick"]').should('be.visible');
      cy.wait(500);
      cy.get('[data-choice="Pick"]').should('be.visible');
      cy.get('.fancy-error').should('not.exist');
      cy.wrap(this.monogatari).invoke('state', 'step').should('equal', 2);
    });
  }
});
