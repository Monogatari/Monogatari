const MULTI_LANGUAGE_SCRIPT = {
  'English': {
    'Start': ['One.', 'Two.', 'end'],
  },
  'Español': {
    'Start': ['Uno.', 'Dos.', 'end'],
  },
};

// Waits until init() has finished: the components are defined and the
// settings screen has built its language list by then.
const waitForInit = () => {
  cy.window().its('monogatari').invoke('global', '_didInit').should('equal', true);
};

// Boots the starter game as a game in English and Spanish, with or without
// the language selection screen. The settings and the script change once the
// game's files have run and before init() starts, because the language parts
// are read while init() runs.
const openMultiLanguageGame = ({ selectionScreen = false } = {}) => {
  cy.visit('./dist/index.html', {
    onBeforeLoad(win) {
      win.document.addEventListener('DOMContentLoaded', () => {
        win.monogatari.settings(win.JSON.parse(JSON.stringify({
          'MultiLanguage': true,
          'LanguageSelectionScreen': selectionScreen,
        })));
        win.monogatari._script = win.JSON.parse(JSON.stringify(MULTI_LANGUAGE_SCRIPT));
      });
    },
  });

  cy.window().its('Monogatari.default').as('monogatari');
  cy.window().its('Monogatari.default.debug').invoke('level', 5);
  waitForInit();
};

// The text of the line on the text box, without the space the type-writer
// can leave after it.
const dialogText = () => {
  return cy.get('text-box [data-content="dialog"]').invoke('text').invoke('trim');
};

context('Translations and Variables', () => {
  beforeEach(() => {
    cy.open();
    waitForInit();

    // A language an earlier test picked can still be stored
    cy.window().its('monogatari').then((monogatari) => {
      if (monogatari.preference('Language') !== 'English') {
        monogatari.preference('Language', 'English');
        monogatari.localize();
      }
    });
  });

  afterEach(function() {
    this.monogatari.preference('Language', 'English');
  });

  context('Variables in text', () => {
    it('shows the rest of a line when a variable is missing', function() {
      this.monogatari.setting('TypeAnimation', false);
      this.monogatari.script({
        'Start': [
          'Hello {{nobody}}, welcome.',
          'end',
        ],
      });

      cy.start();
      dialogText().should('equal', 'Hello {{nobody}}, welcome.');
      cy.get('[data-error]').should('contain', '{{nobody}}');
    });

    it('shows a value as written, not as markup', function() {
      this.monogatari.setting('TypeAnimation', false);
      this.monogatari.storage({ player: { name: '<b>Kim</b> & Co' } });
      this.monogatari.characters({
        'p': {
          name: '{{player.name}}',
          color: '#ffffff',
        },
      });
      this.monogatari.script({
        'Start': [
          'Hi {{player.name}}.',
          'p Hello.',
          {
            'Choice': {
              'Go': {
                'Text': 'Go with {{player.name}}',
                'Do': 'end',
              },
            },
          },
        ],
      });

      cy.start();
      dialogText().should('equal', 'Hi <b>Kim</b> & Co.');
      cy.get('text-box [data-content="dialog"] b').should('not.exist');

      cy.proceed();
      cy.get('text-box [data-ui="who"]').should('have.text', '<b>Kim</b> & Co');

      cy.proceed();
      cy.get('choice-container button').should('have.text', 'Go with <b>Kim</b> & Co');
    });

    it('keeps the markup the script itself writes', function() {
      this.monogatari.setting('TypeAnimation', false);
      this.monogatari.storage({ player: { name: 'Kim' } });
      this.monogatari.script({
        'Start': [
          'Hi <b>{{player.name}}</b>.',
          'end',
        ],
      });

      cy.start();
      cy.get('text-box [data-content="dialog"] b').should('have.text', 'Kim');
    });

    it('inserts values as markup everywhere with AllowHTMLInVariables', function() {
      this.monogatari.setting('TypeAnimation', false);
      this.monogatari.setting('AllowHTMLInVariables', true);
      this.monogatari.storage({ player: { name: '<b>Kim</b>' } });
      this.monogatari.characters({
        'p': {
          name: '{{player.name}}',
          color: '#ffffff',
        },
      });
      this.monogatari.script({
        'Start': [
          'Hi {{player.name}}.',
          'p Hello.',
          {
            'Choice': {
              'Go': {
                'Text': 'Go with {{player.name}}',
                'Do': 'end',
              },
            },
          },
        ],
      });

      cy.start();
      cy.get('text-box [data-content="dialog"] b').should('have.text', 'Kim');
      dialogText().should('equal', 'Hi Kim.');

      cy.proceed();
      cy.get('text-box [data-ui="who"] b').should('have.text', 'Kim');

      cy.proceed();
      cy.get('choice-container button b').should('have.text', 'Kim');
    });

    it('never runs what a player typed', function() {
      this.monogatari.setting('TypeAnimation', false);
      this.monogatari.script({
        'Start': [
          {
            'Input': {
              'Text': 'Your name?',
              'Validation': (input) => {
                return input.trim().length > 0;
              },
              'Save': function(input) {
                this.storage({ player: { name: input } });
                return true;
              },
              'Revert': function() {
                this.storage({ player: { name: '' } });
              },
              'Warning': 'You must enter a name!',
            },
          },
          'Hi {{player.name}}.',
          'end',
        ],
      });

      cy.start();
      cy.get('text-input [data-content="field"]').type('<img src="missing.png" onerror="window.typedCode = true">');
      cy.get('text-input [type="submit"]').click();
      dialogText().should('equal', 'Hi <img src="missing.png" onerror="window.typedCode = true">.');
      cy.get('text-box [data-content="dialog"] img').should('not.exist');
      cy.window().its('typedCode').should('be.undefined');
    });

    it('inserts a value with dollar signs as written', function() {
      this.monogatari.setting('TypeAnimation', false);
      this.monogatari.storage({ player: { name: '$& $1 $$' } });
      this.monogatari.script({
        'Start': [
          'Hi {{player.name}}.',
          'end',
        ],
      });

      cy.start();
      dialogText().should('equal', 'Hi $& $1 $$.');
    });

    it('stops a variable whose value names itself, and the game goes on', function() {
      this.monogatari.setting('TypeAnimation', false);
      this.monogatari.storage({ loop: 'again {{loop}}' });
      this.monogatari.script({
        'Start': [
          'It says {{loop}}',
          'After.',
          'end',
        ],
      });

      cy.start();
      cy.get('[data-error]').should('contain', 'keeps expanding');
      dialogText().should('contain', 'It says again again');
      cy.get('[data-error] button').click({ multiple: true });
      cy.proceed();
      dialogText().should('equal', 'After.');
    });

    it('still replaces variables inside a value', function() {
      this.monogatari.setting('TypeAnimation', false);
      this.monogatari.storage({ player: { name: 'Kim' }, greeting: 'Good morning, {{player.name}}' });
      this.monogatari.script({
        'Start': [
          '{{greeting}}.',
          'end',
        ],
      });

      cy.start();
      dialogText().should('equal', 'Good morning, Kim.');
    });
  });

  context('Translation markers', () => {
    it('translates every marker, wherever it sits', function() {
      this.monogatari.translation('English', {
        'Day': 'Monday',
        'Night': 'night',
        'Price': 'costs $5',
      });

      expect(this.monogatari.translate('_(Day), _(Night).')).to.equal('Monday, night.');
      expect(this.monogatari.translate('(_(Day))')).to.equal('(Monday)');
      expect(this.monogatari.translate('_(Day)/_(Night)')).to.equal('Monday/night');
      expect(this.monogatari.translate('It _(Price)')).to.equal('It costs $5');
      expect(this.monogatari.translate('_(Missing) stays')).to.equal('_(Missing) stays');
      expect(this.monogatari.translate('_(Start.anything) stays')).to.equal('_(Start.anything) stays');
    });

    it('translates them in a line of dialog', function() {
      this.monogatari.setting('TypeAnimation', false);
      this.monogatari.translation('English', {
        'Day': 'Monday',
        'Night': 'night',
      });
      this.monogatari.script({
        'Start': ['It is _(Day) (_(Night)).', 'end'],
      });

      cy.start();
      dialogText().should('equal', 'It is Monday (night).');
    });
  });

  context('Interface strings', () => {
    it('reports a language with no strings once, and shows English', function() {
      cy.window().then((win) => {
        cy.spy(win.Monogatari.FancyError, 'show').as('show');
      });

      cy.then(() => {
        this.monogatari.preference('Language', 'Klingon');
        this.monogatari.localize();
        this.monogatari.localize();
      });

      cy.get('@show').should((show) => {
        const reports = show.getCalls().filter((call) => call.args[0] === 'engine:translation:language_not_found');
        expect(reports).to.have.length(1);
      });

      cy.get('main-menu [data-action="start"] [data-string]').should('have.text', 'Start');
      cy.wrap(this.monogatari).invoke('string', 'Load').should('equal', 'Load');
    });

    it('shows English for a string a language lacks', function() {
      this.monogatari.translation('English', { 'Continue': 'Continue the story' });
      this.monogatari.preference('Language', 'Español');

      cy.wrap(this.monogatari).invoke('string', 'Continue').should('equal', 'Continue the story');
      cy.wrap(this.monogatari).invoke('string', 'Start').should('equal', 'Comenzar');
      cy.wrap(this.monogatari).invoke('string', 'NoSuchString').should('be.undefined');
    });

    it('adds to a language with translations()', function() {
      this.monogatari.translations({
        'Español': { 'Start': 'Vamos' },
        'Klingon': { 'Start': 'Qapla' },
      });

      cy.wrap(this.monogatari).invoke('translation', 'Español').its('Start').should('equal', 'Vamos');
      cy.wrap(this.monogatari).invoke('translation', 'Español').its('Load').should('equal', 'Cargar');
      cy.wrap(this.monogatari).invoke('translation', 'Klingon').should('deep.equal', { 'Start': 'Qapla' });
    });

    it('translates the save name field', function() {
      cy.get('[data-screen="save"] [data-content="slot-name"]').should('have.attr', 'placeholder', 'Save Slot Name');

      cy.then(() => {
        this.monogatari.preference('Language', 'Español');
        this.monogatari.localize();
      });

      cy.get('[data-screen="save"] [data-content="slot-name"]').should('have.attr', 'placeholder', 'Nombre de la ranura');
    });

    it('keeps the swapped quick menu labels through a language change', function() {
      this.monogatari.setting('TypeAnimation', false);
      this.monogatari.script({
        'Start': ['One.', 'Two.', 'end'],
      });

      cy.start();
      dialogText().should('equal', 'One.');

      cy.then(() => {
        this.monogatari.autoPlay(true);
        this.monogatari.distractionFree();
      });

      cy.get('quick-menu [data-action="auto-play"] [data-string]').should('have.text', 'Stop');
      cy.get('quick-menu [data-action="distraction-free"] [data-string]').should('have.text', 'Show');

      cy.then(() => {
        this.monogatari.localize();
      });

      cy.get('quick-menu [data-action="auto-play"] [data-string]').should('have.text', 'Stop');
      cy.get('quick-menu [data-action="distraction-free"] [data-string]').should('have.text', 'Show');

      cy.then(() => {
        this.monogatari.autoPlay(false);
        this.monogatari.distractionFree();
        this.monogatari.localize();
      });

      cy.get('quick-menu [data-action="auto-play"] [data-string]').should('have.text', 'Auto');
      cy.get('quick-menu [data-action="distraction-free"] [data-string]').should('have.text', 'Hide');
    });
  });

  context('Labels', () => {
    it('shows an alert written as text, and translates one written as keys', function() {
      cy.then(() => {
        this.monogatari.alert('plain', {
          message: 'The bridge is out.',
          actions: [
            { label: 'Turn back', listener: 'dismiss-alert' },
          ],
        });
      });

      cy.get('alert-modal[data-alert-id="plain"] [data-content="message"]').should('have.text', 'The bridge is out.');
      cy.get('alert-modal[data-alert-id="plain"] button').should('have.text', 'Turn back');

      cy.then(() => {
        this.monogatari.dismissAlert('plain');
        this.monogatari.preference('Language', 'Español');
        this.monogatari.alert('keys', {
          message: 'SlotDeletion',
          actions: [
            { label: 'Delete', listener: 'dismiss-alert' },
          ],
        });
      });

      cy.get('alert-modal[data-alert-id="keys"] [data-content="message"]').should('have.text', '¿Está seguro de querer eliminar este juego?');
      cy.get('alert-modal[data-alert-id="keys"] button').should('have.text', 'Eliminar');
    });

    it('shows an input button written as text, and translates one written as a key', function() {
      this.monogatari.setting('TypeAnimation', false);
      this.monogatari.script({
        'Start': [
          {
            'Input': {
              'Text': 'Your name?',
              'Validation': () => true,
              'Save': () => true,
              'Revert': () => true,
              'Warning': '',
              'actionString': 'Send it',
            },
          },
          {
            'Input': {
              'Text': 'Your age?',
              'Validation': () => true,
              'Save': () => true,
              'Revert': () => true,
              'Warning': '',
            },
          },
          'end',
        ],
      });

      cy.start();
      cy.get('text-input [type="submit"]').should('have.text', 'Send it');
      cy.get('text-input [data-content="field"]').type('Kim');
      cy.get('text-input [type="submit"]').click();

      cy.get('text-input [data-content="message"]').should('have.text', 'Your age?');
      cy.get('text-input [type="submit"]').should('have.text', 'OK');

      cy.then(() => {
        this.monogatari.preference('Language', 'Español');
        this.monogatari.localize();
      });

      cy.get('text-input [type="submit"]').should('have.text', 'Aceptar');
    });
  });

  context('The page\'s language', () => {
    it('follows the player\'s language, with its writing direction', function() {
      cy.get('html').should('have.attr', 'lang', 'en');
      cy.get('html').should('have.attr', 'dir', 'ltr');

      cy.then(() => {
        this.monogatari.preference('Language', 'Español');
        this.monogatari.localize();
      });

      cy.get('html').should('have.attr', 'lang', 'es');
      cy.get('html').should('have.attr', 'dir', 'ltr');

      cy.then(() => {
        this.monogatari.preference('Language', 'اللغه العربية');
        this.monogatari.localize();
      });

      cy.get('html').should('have.attr', 'lang', 'ar');
      cy.get('html').should('have.attr', 'dir', 'rtl');

      cy.then(() => {
        this.monogatari.preference('Language', 'English');
        this.monogatari.localize();
      });

      cy.get('html').should('have.attr', 'lang', 'en');
      cy.get('html').should('have.attr', 'dir', 'ltr');
    });
  });
});

context('Changing the Language', () => {
  afterEach(() => {
    cy.window().then((win) => {
      win.monogatari.preference('Language', 'English');
    });
  });

  it('lists the languages in the settings as options only', () => {
    openMultiLanguageGame();

    cy.get('[data-content="language-selector"]').should((select) => {
      const nodes = Array.from(select[0].childNodes).filter((node) => node.nodeType !== Node.TEXT_NODE || node.textContent.trim() !== '');
      expect(nodes.map((node) => node.nodeName)).to.deep.equal(['OPTION', 'OPTION']);
    });
  });

  it('shows the language picked on the language selection screen in the settings', () => {
    openMultiLanguageGame({ selectionScreen: true });

    cy.get('[data-content="language-selector"]').should('have.value', 'English');

    cy.window().then((win) => {
      win.monogatari.showScreen('language-selection');
    });

    cy.get('[data-screen="language-selection"] [data-language="Español"]').click();
    cy.get('[data-content="language-selector"]').should('have.value', 'Español');
  });

  it('starts in the game\'s language when the player\'s language was removed', () => {
    openMultiLanguageGame();

    // The player picked a language a later version of the game removed
    cy.window().then((win) => {
      win.monogatari.preference('Language', 'Français');
    });

    cy.wait(300);
    openMultiLanguageGame();
    cy.get('[data-screen="main"]').should('be.visible');

    cy.window().its('monogatari').invoke('preference', 'Language').should('equal', 'English');
    cy.get('main-menu [data-action="start"]').click();
    dialogText().should('equal', 'One.');
  });
});
