// A statement that fails shows why (with the debug module), and the game stays
// playable: the next click goes on with the statement after it, and going back
// works, also past the statement that failed.

const dismissError = () => {
  cy.get('.fancy-error').should('be.visible');
  cy.get('.fancy-error button').contains('Ok').click();
  cy.get('.fancy-error').should('not.exist');
};

// An action for the tests: `broken <phase>` throws in that phase, `broken quiet`
// has a didApply () that returns nothing, and `probe <word>` records the
// statement and cycle its constructor sees.
const defineTestActions = (win) => {
  class Broken extends win.Monogatari.Action {
    static id = 'Broken';

    static matchString([action]) {
      return action === 'broken';
    }

    constructor([action, phase]) {
      super();
      this.phase = phase;
    }

    async willApply() {
      if (this.phase === 'willApply') {
        throw new Error('Broken on purpose in willApply');
      }
    }

    async apply() {
      if (this.phase === 'apply') {
        throw new Error('Broken on purpose in apply');
      }
    }

    async didApply() {
      if (this.phase === 'didApply') {
        throw new Error('Broken on purpose in didApply');
      }

      if (this.phase === 'quiet') {
        return;
      }

      return { advance: true };
    }

    async didRevert() {
      return { advance: true, step: true };
    }
  }

  class Probe extends win.Monogatari.Action {
    static id = 'Probe';

    static matchString([action]) {
      return action === 'probe';
    }

    constructor() {
      super();
      win.probeConstructions.push({ statement: this._statement, cycle: this._cycle });
    }

    async didApply() {
      return { advance: true };
    }

    async didRevert() {
      return { advance: true, step: true };
    }
  }

  win.probeConstructions = [];

  return { Broken, Probe };
};

context('Failed Statements', () => {
  beforeEach(() => {
    cy.open();

    // The built-in actions get their engine in setup (), and the tests register their own after it
    cy.get('@monogatari').invoke('global', '_didInit').should('equal', true);

    cy.window().then((win) => {
      const { Broken, Probe } = defineTestActions(win);

      win.Monogatari.default.registerAction(Broken);
      win.Monogatari.default.registerAction(Probe);
    });
  });

  it('Goes on after a jump to a label that does not exist', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'jump Nowhere',
        'Two',
        'end',
      ],
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('.fancy-error').contains('The label "Nowhere" does not exist');
    dismissError();

    cy.wrap(this.monogatari).invoke('global', '_engine_block').should('equal', false);
    cy.proceed();
    cy.get('text-box').contains('Two');
  });

  it('Goes back past a statement that failed', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'jump Nowhere',
        'Two',
        'end',
      ],
    });

    cy.start();
    cy.proceed();
    dismissError();
    cy.proceed();
    cy.get('text-box').contains('Two');

    cy.rollback();
    cy.get('text-box').contains('One');
    cy.wrap(this.monogatari).invoke('state', 'step').should('equal', 0);
    cy.wrap(this.monogatari).invoke('state', 'label').should('equal', 'Start');
    cy.get('.fancy-error').should('not.exist');
  });

  it('Stays put when the statement before is a failed first statement of the game', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'jump Nowhere',
        'One',
        'end',
      ],
    });

    cy.start();
    dismissError();
    cy.proceed();
    cy.get('text-box').contains('One');

    cy.rollback();
    cy.wait(300);
    cy.get('.fancy-error').should('not.exist');
    cy.get('text-box').contains('One');
    cy.wrap(this.monogatari).invoke('state', 'step').should('equal', 1);
  });

  it('Goes back from the statement that failed', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Zero',
        'One',
        'jump Nowhere',
        'Two',
        'end',
      ],
    });

    cy.start();
    cy.proceed();
    cy.get('text-box').contains('One');
    cy.proceed();
    dismissError();

    cy.rollback();
    cy.get('text-box').contains('One');
    cy.wrap(this.monogatari).invoke('state', 'step').should('equal', 1);
    cy.rollback();
    cy.get('text-box').contains('Zero');
  });

  it('Shows an error at the end of a label with no end or jump, and stays on its last statement', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'Two',
      ],
    });

    cy.window().then((win) => {
      win.unhandledRejections = [];

      win.addEventListener('unhandledrejection', (event) => {
        win.unhandledRejections.push(String(event.reason));
      });
    });

    cy.start();
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.proceed();
    cy.get('.fancy-error').contains('The label "Start" ran out of statements');
    dismissError();

    cy.wrap(this.monogatari).invoke('state', 'step').should('equal', 1);
    cy.get('text-box').contains('Two');
    cy.wrap(this.monogatari).invoke('global', '_engine_block').should('equal', false);

    cy.rollback();
    cy.get('text-box').contains('One');
    cy.window().its('unhandledRejections').should('be.empty');
  });

  it('Goes on after a character that does not exist', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show character nobody normal',
        'Two',
        'end',
      ],
    });

    cy.start();
    cy.proceed();
    dismissError();
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.rollback();
    cy.get('text-box').contains('One');
  });

  it('Goes on after a sprite that does not exist', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show character y nonexistent',
        'Two',
        'end',
      ],
    });

    cy.start();
    cy.proceed();
    dismissError();
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.rollback();
    cy.get('text-box').contains('One');
  });

  it('Goes on after hiding a character that is not shown, and doesn\'t show the error again on rollback', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'hide character y',
        'Two',
        'end',
      ],
    });

    cy.start();
    cy.proceed();
    cy.get('.fancy-error').should('have.length', 1);
    dismissError();
    cy.proceed();
    cy.get('text-box').contains('Two');

    cy.rollback();
    cy.get('text-box').contains('One');
    cy.wait(300);
    cy.get('.fancy-error').should('not.exist');
  });

  it('Names an object statement no action takes, and goes on after it', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        { 'Choise': { 'Yes': { 'Text': 'Yes', 'Do': 'next' } } },
        'Two',
        'end',
      ],
    });

    cy.start();
    cy.proceed();
    cy.get('.fancy-error h2').should('contain', 'No action can run this statement');
    cy.get('.fancy-error').should('contain', 'Choise');
    dismissError();
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.rollback();
    cy.get('text-box').contains('One');
  });

  ['willApply', 'apply', 'didApply'].forEach((phase) => {
    it(`Shows the error of an action that throws in ${phase} (), and goes on after it`, function() {
      this.monogatari.setting('TypeAnimation', false);
      this.monogatari.script({
        'Start': [
          'One',
          `broken ${phase}`,
          'Two',
          'end',
        ],
      });

      cy.start();
      cy.proceed();
      cy.get('.fancy-error h2').should('contain', 'A statement failed');
      cy.get('.fancy-error').should('contain', `Broken on purpose in ${phase}`);
      cy.get('.fancy-error').should('contain', 'Broken');
      cy.get('.fancy-error').should('contain', `${phase} ()`);
      dismissError();

      cy.proceed();
      cy.get('text-box').contains('Two');
      cy.rollback();
      cy.get('text-box').contains('One');
    });
  });

  it('Shows one dialog when the action already showed its own', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'jump Nowhere',
        'Two',
        'end',
      ],
    });

    cy.start();
    cy.proceed();
    cy.get('.fancy-error').should('have.length', 1);
    cy.get('.fancy-error button').contains('Ok').click();

    // A second dialog would open from the queue here
    cy.wait(300);
    cy.get('.fancy-error').should('not.exist');
  });

  it('Waits for the player after a didApply () that returns nothing', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'broken quiet',
        'Two',
        'end',
      ],
    });

    cy.start();
    cy.proceed();
    cy.wrap(this.monogatari).invoke('state', 'step').should('equal', 1);
    cy.get('.fancy-error').should('not.exist');
    cy.proceed();
    cy.get('text-box').contains('Two');
  });

  it('Lets the player go on once a function statement that throws is dismissed', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'Before.',
        () => {
          throw new Error('Broken on purpose');
        },
        'After.',
        'end',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Before.');
    cy.proceed();

    cy.get('.fancy-error').contains('An error occurred while trying to run a Function.');
    dismissError();

    cy.wrap(this.monogatari).invoke('global', 'block').should('equal', false);
    cy.proceed();
    cy.get('text-box').contains('After.');
  });

  it('Releases the game when a willProceed () fails', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'Two',
        'Three',
        'end',
      ],
    });

    cy.window().then((win) => {
      class Grumpy extends win.Monogatari.Action {
        static id = 'Grumpy';
        static failures = 1;

        static async willProceed() {
          if (Grumpy.failures > 0) {
            Grumpy.failures -= 1;
            throw new Error('Grumpy on purpose');
          }
        }
      }

      this.monogatari.registerAction(Grumpy);
    });

    cy.start();
    cy.get('text-box').contains('One');
    cy.proceed();
    cy.get('.fancy-error').contains('Grumpy on purpose');
    dismissError();
    cy.get('text-box').contains('One');
    cy.wrap(this.monogatari).invoke('global', '_engine_block').should('equal', false);

    cy.proceed();
    cy.get('text-box').contains('Two');
  });

  it('Gives an action constructor the statement and the cycle', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'probe here',
        'Two',
        'end',
      ],
    });

    cy.start();
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.window().its('probeConstructions').should('deep.equal', [
      { statement: 'probe here', cycle: 'Application' },
    ]);

    cy.rollback();
    cy.get('text-box').contains('One');
    cy.window().its('probeConstructions').should('deep.equal', [
      { statement: 'probe here', cycle: 'Application' },
      { statement: 'probe here', cycle: 'Revert' },
    ]);
  });
});
