// AutoSave is read when the game starts, so these tests set it in js/options.js
// before the game loads, and only fake setInterval: one tick of the clock is
// one autosave period.

const AUTOSAVE_MINUTES = 1;
const TICK = AUTOSAVE_MINUTES * 60000;

const openWithAutoSave = () => {
  cy.clock(Date.now(), ['setInterval']);

  cy.openWithOptions((body) => {
    return body
      .replace(/'AutoSave': \d+,/, `'AutoSave': ${AUTOSAVE_MINUTES},`)
      .replace(/'Slots': \d+,/, "'Slots': 2,");
  });

  cy.get('@monogatari').invoke('setting', 'AutoSave').should('equal', AUTOSAVE_MINUTES);
};

const autoSaves = () => {
  return cy.get('@monogatari').then((monogatari) => {
    return monogatari.Storage.keys().then((keys) => {
      const slots = keys.filter((key) => key.indexOf('AutoSave_') === 0).sort();

      return Promise.all(slots.map((key) => monogatari.Storage.get(key))).then((saves) => {
        return Object.fromEntries(slots.map((key, index) => [key, saves[index]]));
      });
    });
  });
};

const autoSave = () => {
  cy.tick(TICK);
  cy.wait(300);
};

const play = () => {
  cy.get('@monogatari').then((monogatari) => {
    monogatari.setting('TypeAnimation', false);
    monogatari.script({
      'Start': [
        'show scene #335577',
        'Before',
        'After',
        'end',
      ],
    });
  });

  cy.start();
  cy.get('text-box').contains('Before');
};

context('Autosave', () => {
  it('Saves only while the player is in a game, and goes round the slots', () => {
    openWithAutoSave();
    cy.clearStorage();

    // On the main menu: nothing is saved, and no slot is used up
    autoSave();
    autoSaves().should('deep.equal', {});

    play();

    autoSave();
    autoSaves().should('have.all.keys', 'AutoSave_1');

    autoSave();
    autoSaves().should('have.all.keys', 'AutoSave_1', 'AutoSave_2');

    // With every slot used, the oldest one is written again
    autoSaves().then((before) => {
      autoSave();

      autoSaves().then((after) => {
        expect(after.AutoSave_1.date).not.to.equal(before.AutoSave_1.date);
        expect(after.AutoSave_2.date).to.equal(before.AutoSave_2.date);
      });
    });
  });

  it('Goes on from the oldest slot after the game is opened again', () => {
    openWithAutoSave();
    cy.clearStorage();
    play();

    // Slots 1, 2, then 1 again: slot 2 is now the oldest
    autoSave();
    autoSave();
    autoSave();

    autoSaves().then((before) => {
      openWithAutoSave();
      play();
      autoSave();

      autoSaves().then((after) => {
        expect(after.AutoSave_1.date).to.equal(before.AutoSave_1.date);
        expect(after.AutoSave_2.date).not.to.equal(before.AutoSave_2.date);
      });
    });
  });

  it('Names an autosave with its date as the player reads it', () => {
    openWithAutoSave();
    cy.clearStorage();
    play();
    autoSave();

    autoSaves().its('AutoSave_1').then((save) => {
      expect(save.name).not.to.equal(save.date);
    });

    cy.get('[data-component="quick-menu"] [data-action="open-screen"][data-open="load"]').click();
    cy.get('[data-component="load-screen"] [data-ui="autoSaveSlots"] [data-component="save-slot"] small').invoke('text').should('not.match', /^\d{4}-\d{2}-\d{2}T/);
  });

  it('Shows the name of an autosave made before 2.9.0 like its date', () => {
    openWithAutoSave();
    cy.clearStorage();

    // 2.8.1 named an autosave with its ISO date
    cy.get('@monogatari').then((monogatari) => {
      return cy.window().then((win) => {
        return monogatari.Storage.set('AutoSave_1', win.JSON.parse(JSON.stringify({
          name: '2026-11-28T13:09:17.233-06:00',
          date: '2026-11-28T13:09:17.233-06:00',
          image: '#335577',
          game: { state: { step: 1, label: 'Start', scene: 'show scene #335577' }, history: {}, storage: { player: { name: '' } } },
        })));
      });
    });

    cy.get('[data-component="main-menu"] [data-action="open-screen"][data-open="load"]').click();
    cy.get('[data-component="load-screen"] [data-ui="autoSaveSlots"] [data-component="save-slot"] small').invoke('text').should('not.match', /^\d{4}-\d{2}-\d{2}T/);

    cy.get('[data-component="load-screen"] [data-ui="autoSaveSlots"] [data-component="save-slot"] small').invoke('text').then((name) => {
      cy.get('[data-component="load-screen"] [data-ui="autoSaveSlots"] [data-component="save-slot"] figcaption').invoke('text').invoke('trim').should('equal', name.trim());
    });
  });
});
