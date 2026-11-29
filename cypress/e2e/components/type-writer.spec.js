// A letter is hidden from the player when it's invisible or fully transparent.
const isHidden = (element) => {
  const style = getComputedStyle(element);

  return style.visibility === 'hidden' || style.opacity === '0';
};

context('Type Writer', () => {
  beforeEach(() => {
    cy.open();
    cy.loadTestAssets();
  });

  it('Hides letters with an effect until they are typed', function() {
    this.monogatari.setting('TypeAnimation', true);
    this.monogatari.preference('TextSpeed', 50);
    this.monogatari.script({
      'Start': [
        'Some words typed first. {fade}fade{/fade} {glitch-hard}glitch{/glitch-hard} {static}static{/static} {impact}impact{/impact} {redacted}redacted{/redacted} {flicker}flicker{/flicker}',
      ],
    });

    cy.start();
    cy.get('text-box type-character[data-effect-fade]').should('have.length', 4);

    for (const effect of ['fade', 'glitch-hard', 'static', 'impact', 'redacted', 'flicker']) {
      cy.get(`text-box type-character[data-effect-${effect}]`).each(($character) => {
        expect(isHidden($character[0]), `an untyped ${effect} letter is hidden`).to.equal(true);
      });
    }

    // An entrance effect hasn't played yet: it starts when its letter is typed.
    cy.get('text-box type-character[data-effect-fade]').last().should(($character) => {
      expect($character[0].getAnimations()).to.have.length(0);
    });

    // The whole line takes about four seconds to type at this speed.
    cy.wrap(this.monogatari).invoke({ timeout: 15000 }, 'global', 'finished_typing').should('equal', true);
    cy.get('text-box type-character[data-untyped]').should('not.exist');

    cy.get('text-box type-character[data-effect-flicker]').last().should(($character) => {
      expect(isHidden($character[0])).to.equal(false);
    });
  });

  it('Shows an element with nothing to type when the typing reaches it', function() {
    this.monogatari.setting('TypeAnimation', true);
    this.monogatari.preference('TextSpeed', 40);
    this.monogatari.script({
      'Start': [
        'Before the icon <span class="test-icon">*</span><i class="test-empty-icon"></i> and the words after it.',
      ],
    });

    cy.start();
    cy.get('text-box .test-empty-icon').should('have.length', 1);
    cy.get('text-box .test-empty-icon').parent('type-character').should('have.attr', 'data-untyped');
    cy.wrap(this.monogatari).invoke('global', 'finished_typing').should('equal', true);
    cy.get('text-box .test-empty-icon').parent('type-character').should('not.have.attr', 'data-untyped');
    cy.get('text-box').contains('and the words after it.');
  });

  it('Keeps an icon when a click shows the rest of the line at once', function() {
    this.monogatari.setting('TypeAnimation', true);
    this.monogatari.setting('InstantText', true);
    this.monogatari.preference('TextSpeed', 50);
    this.monogatari.script({
      'Start': [
        'A line long enough to click while it types, with an icon <i class="test-empty-icon"></i> at its end.',
      ],
    });

    cy.start();
    cy.proceed();
    cy.wrap(this.monogatari).invoke('global', 'finished_typing').should('equal', true);
    cy.get('text-box .test-empty-icon').should('have.length', 1);
    cy.get('text-box type-character[data-untyped]').should('not.exist');
  });

  it('Runs a marker that follows an HTML tag where it is in the line', function() {
    this.monogatari.setting('TypeAnimation', true);
    this.monogatari.preference('TextSpeed', 1);
    this.monogatari.script({
      'Start': [
        'Hello <b>big</b>{pause:3000} world',
      ],
    });

    cy.start();
    cy.wait(800);
    cy.get('text-box type-character[letter="g"]').should('not.have.attr', 'data-untyped');
    cy.get('text-box type-character[letter="w"]').should('have.attr', 'data-untyped');
  });

  it('Makes the wave letters rise', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        '{wave}Waves{/wave}',
      ],
    });

    cy.start();

    cy.get('text-box type-character[data-effect-wave]').first().should(($character) => {
      const [animation] = $character[0].getAnimations();

      animation.pause();
      animation.currentTime = 400;

      const transform = new DOMMatrix(getComputedStyle($character[0]).transform);
      expect(transform.f).to.be.lessThan(0);
    });
  });

  it('Scales the reveal effects with --effect-reveal-duration', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        '{fade}ab{/fade} {fade-slow}cd{/fade-slow}',
      ],
    });

    cy.start();
    cy.get('text-box type-character[data-effect-fade]').first().should('have.css', 'animation-duration', '0.3s');
    cy.get('text-box type-character[data-effect-fade-slow]').first().should('have.css', 'animation-duration', '0.8s');

    cy.get('text-box type-character[data-effect-fade]').first().then(($character) => {
      $character[0].style.setProperty('--effect-reveal-duration', '1s');
    });

    cy.get('text-box type-character[data-effect-fade]').first().should('have.css', 'animation-duration', '0.75s');
  });

  it('Shows the typing cursor with the TypingCursor setting', function() {
    this.monogatari.setting('TypeAnimation', true);
    this.monogatari.setting('TypingCursor', true);
    this.monogatari.preference('TextSpeed', 1);
    this.monogatari.script({
      'Start': [
        'Hello.',
      ],
    });

    cy.start();
    cy.wrap(this.monogatari).invoke('global', 'finished_typing').should('equal', true);
    cy.get('text-box type-character.cursor').should('have.length', 1).and('have.attr', 'letter', '.');

    cy.get('text-box type-character.cursor').should(($character) => {
      expect(getComputedStyle($character[0], '::after').content).to.equal('"|"');
    });
  });

  it('Shows no typing cursor by default', function() {
    this.monogatari.setting('TypeAnimation', true);
    this.monogatari.preference('TextSpeed', 1);
    this.monogatari.script({
      'Start': [
        'Hello.',
      ],
    });

    cy.start();
    cy.wrap(this.monogatari).invoke('global', 'finished_typing').should('equal', true);
    cy.get('text-box type-character.cursor').should('not.exist');
  });

  it('Draws the cursor in the text color unless --cursor-color is set', function() {
    this.monogatari.setting('TypeAnimation', true);
    this.monogatari.setting('TypingCursor', true);
    this.monogatari.preference('TextSpeed', 1);
    this.monogatari.script({
      'Start': [
        'Hello.',
      ],
    });

    cy.start();

    cy.get('text-box type-character.cursor').should(($character) => {
      expect(getComputedStyle($character[0], '::after').color).to.equal(getComputedStyle($character[0]).color);
    });

    cy.get('text-box type-writer').then(($writer) => {
      $writer[0].style.setProperty('--cursor-color', 'rgb(255, 0, 0)');
    });

    cy.get('text-box type-character.cursor').should(($character) => {
      expect(getComputedStyle($character[0], '::after').color).to.equal('rgb(255, 0, 0)');
    });
  });

  it('Runs markers written side by side once each, in order', function() {
    const runs = [];

    for (const name of ['one', 'two', 'three']) {
      this.monogatari.component('type-writer').action({
        name,
        type: 'instance',
        action: () => {
          runs.push(name);
        },
      });
    }

    this.monogatari.setting('TypeAnimation', true);
    this.monogatari.preference('TextSpeed', 1);
    this.monogatari.script({
      'Start': [
        'ab{one/}{two/}cd{three/}efgh',
      ],
    });

    cy.start();
    cy.get('text-box type-character[letter="h"]').should('not.have.attr', 'data-untyped');
    cy.wrap(runs).should('deep.equal', ['one', 'two', 'three']);
  });
});
