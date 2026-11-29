// The storage space is set up from the Name, Version and Storage settings while
// the game starts, so these tests change js/options.js before the game loads
// (cy.openWithOptions). Each test uses its own Name, so its database never
// touches the one the other specs use.

const setOption = (body, option, value) => {
  const pattern = new RegExp(`'${option}': [^\\n]*,`);

  return body.replace(pattern, `'${option}': ${JSON.stringify(value)},`);
};

const withOptions = (options, after = '') => {
  return (body) => {
    let changed = body;

    for (const [option, value] of Object.entries(options)) {
      changed = setOption(changed, option, value);
    }

    return `${changed}\n${after}\n`;
  };
};

const withAdapter = (body, adapter) => {
  return body.replace("'Adapter': 'IndexedDB'", `'Adapter': '${adapter}'`);
};

const withStore = (body, store) => {
  return body.replace("'Store': 'GameData'", `'Store': '${store}'`);
};

const deleteDatabase = (name) => {
  return new Promise((resolve) => {
    const request = indexedDB.deleteDatabase(name);

    request.onsuccess = () => resolve();
    request.onerror = () => resolve();
    request.onblocked = () => resolve();
  });
};

const forgetGame = (database) => {
  cy.then(() => deleteDatabase(database));
  cy.then(() => deleteDatabase(`${database}_Screenshots`));

  cy.then(() => {
    for (const key of Object.keys(localStorage)) {
      if (key.indexOf(database) === 0) {
        localStorage.removeItem(key);
      }
    }
  });
};

const playAndSave = (name) => {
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

  cy.get('@monogatari').then((monogatari) => {
    return monogatari.saveTo('SaveLabel', 1, name);
  });
};

const savedName = () => {
  return cy.get('@monogatari').then((monogatari) => {
    return monogatari.Storage.get('Save_1').then((save) => save.name);
  });
};

const dismissErrors = () => {
  cy.get('body').then(($body) => {
    if ($body.find('.fancy-error').length > 0) {
      cy.get('.fancy-error button').first().click();
      dismissErrors();
    }
  });
};

context('Storage', () => {
  it('Runs an upgrade with IndexedDB', () => {
    forgetGame('storage-upgrade');
    cy.openWithOptions(withOptions({ Name: 'Storage Upgrade', Version: '0.1.0' }));
    playAndSave('Before the festival');

    const upgrade = `
      monogatari.upgrade ('0.1.0', '0.2.0', {
        storage: (data) => {
          const upgraded = {};

          for (const [key, value] of Object.entries (data)) {
            upgraded[key] = key.indexOf ('Save_') === 0 ? { ...value, name: value.name + ' (from 0.1.0)' } : value;
          }

          return upgraded;
        }
      });
    `;

    cy.openWithOptions(withOptions({ Name: 'Storage Upgrade', Version: '0.2.0' }, upgrade));
    cy.get('[data-component="main-menu"]').should('be.visible');
    savedName().should('equal', 'Before the festival (from 0.1.0)');
    cy.get('.fancy-error').should('not.exist');
  });

  it('Runs an upgrade registered after the preferences', () => {
    forgetGame('storage-late-upgrade');
    cy.openWithOptions(withOptions({ Name: 'Storage Late Upgrade', Version: '0.1.0' }));
    playAndSave('On the rooftop');

    // js/options.js calls monogatari.preferences () before this runs, which
    // is where the starter game sets its storage up.
    cy.intercept('GET', '**/js/main.js', (request) => {
      request.continue((response) => {
        response.headers['cache-control'] = 'no-store';
        response.body = `
          monogatari.upgrade ('0.1.0', '0.2.0', {
            storage: (data) => {
              data.Save_1 = { ...data.Save_1, name: 'Renamed by main.js' };
              return data;
            }
          });
        ${response.body}`;
      });
    });

    cy.openWithOptions(withOptions({ Name: 'Storage Late Upgrade', Version: '0.2.0' }));
    cy.get('[data-component="main-menu"]').should('be.visible');
    savedName().should('equal', 'Renamed by main.js');
  });

  it('Runs an upgrade with LocalStorage', () => {
    forgetGame('storage-local-upgrade');

    const local = (version, after = '') => (body) => withOptions({ Name: 'Storage Local Upgrade', Version: version }, after)(withAdapter(body, 'LocalStorage'));

    cy.openWithOptions(local('0.1.0'));
    playAndSave('Before the festival');

    const upgrade = `
      monogatari.upgrade ('0.1.0', '0.2.0', {
        storage: (data) => {
          data.Save_1 = { ...data.Save_1, name: data.Save_1.name + ' (from 0.1.0)' };
          return data;
        }
      });
    `;

    cy.openWithOptions(local('0.2.0', upgrade));
    cy.get('[data-component="main-menu"]').should('be.visible');
    savedName().should('equal', 'Before the festival (from 0.1.0)');
  });

  it('Keeps the data as it was when an upgrade fails', () => {
    forgetGame('storage-failed-upgrade');
    cy.openWithOptions(withOptions({ Name: 'Storage Failed Upgrade', Version: '0.1.0' }));
    playAndSave('Before the festival');

    const upgrade = `
      monogatari.upgrade ('0.1.0', '0.2.0', {
        storage: () => {
          throw new Error ('Not this time');
        }
      });
    `;

    cy.openWithOptions(withOptions({ Name: 'Storage Failed Upgrade', Version: '0.2.0' }, upgrade));
    cy.get('.fancy-error').should('be.visible').contains('Not this time');
    dismissErrors();
    cy.get('[data-component="main-menu"]').should('be.visible');

    // The version and the data stayed: the game at 0.1.0 finds its save
    cy.openWithOptions(withOptions({ Name: 'Storage Failed Upgrade', Version: '0.1.0' }));
    cy.get('.fancy-error').should('not.exist');
    savedName().should('equal', 'Before the festival');
  });

  it('Shows one dialog, and lists no saves, when the storage can\'t open', () => {
    forgetGame('storage-one-dialog');
    cy.openWithOptions(withOptions({ Name: 'Storage One Dialog', Version: '0.1.0' }));
    playAndSave('Before the festival');

    const upgrade = `
      monogatari.upgrade ('0.1.0', '0.2.0', {
        storage: () => {
          throw new Error ('Not this time');
        }
      });
    `;

    cy.openWithOptions(withOptions({ Name: 'Storage One Dialog', Version: '0.2.0' }, upgrade));
    cy.get('.fancy-error').should('be.visible').contains('Not this time');
    cy.get('.fancy-error button').first().click();

    // The save and load screens can't read the saves: they list none, quietly.
    cy.wait(500);
    cy.get('.fancy-error').should('not.exist');
    cy.get('[data-component="main-menu"] [data-action="open-screen"][data-open="load"]').click();
    cy.get('[data-component="load-screen"]').should('be.visible');
    cy.get('[data-component="load-screen"] [data-component="save-slot"]').should('not.exist');
    cy.get('.fancy-error').should('not.exist');
  });

  it('Keeps the saves when the Version goes down with IndexedDB', () => {
    forgetGame('storage-lower-version');
    cy.openWithOptions(withOptions({ Name: 'Storage Lower Version', Version: '1.0.0' }));
    playAndSave('Made with 1.0.0');

    cy.openWithOptions(withOptions({ Name: 'Storage Lower Version', Version: '0.9.0' }));
    cy.get('.fancy-error').should('be.visible').contains('1.0.0');
    dismissErrors();

    cy.get('[data-component="main-menu"] [data-action="open-screen"][data-open="load"]').click();
    cy.get('[data-component="load-screen"] [data-component="save-slot"]').should('have.length', 1);
    savedName().should('equal', 'Made with 1.0.0');
  });

  it('Keeps the saves when the Version goes down with LocalStorage', () => {
    forgetGame('storage-local-lower-version');

    const local = (version) => (body) => withOptions({ Name: 'Storage Local Lower Version', Version: version })(withAdapter(body, 'LocalStorage'));

    cy.openWithOptions(local('1.0.0'));
    playAndSave('Made with 1.0.0');

    cy.openWithOptions(local('0.9.0'));
    cy.get('.fancy-error').should('be.visible').contains('1.0.0');
    dismissErrors();
    savedName().should('equal', 'Made with 1.0.0');
  });

  it('Saves with IndexedDB when the Version is 0.0.0', () => {
    forgetGame('storage-zero-version');
    cy.openWithOptions(withOptions({ Name: 'Storage Zero Version', Version: '0.0.0' }));
    cy.get('.fancy-error').should('be.visible').contains('0.0.0');
    dismissErrors();

    playAndSave('Made with 0.0.0');
    savedName().should('equal', 'Made with 0.0.0');
  });

  it('Keeps the saves when the Store changes with IndexedDB', () => {
    forgetGame('storage-changed-store');
    cy.openWithOptions(withOptions({ Name: 'Storage Changed Store' }));
    playAndSave('In GameData');

    cy.openWithOptions((body) => withOptions({ Name: 'Storage Changed Store' })(withStore(body, 'OtherData')));
    cy.get('.fancy-error').should('be.visible').contains('OtherData');
    dismissErrors();
    savedName().should('equal', 'In GameData');
  });

  it('Saves with IndexedDB when the Name has no Latin letters', () => {
    forgetGame('物語');
    cy.openWithOptions(withOptions({ Name: '物語' }));
    cy.get('@monogatari').its('Storage').invoke('configuration').its('name').should('equal', '物語');

    playAndSave('Saved');
    savedName().should('equal', 'Saved');

    cy.openWithOptions(withOptions({ Name: '物語' }));
    savedName().should('equal', 'Saved');
  });

  it('Keeps the unprefixed LocalStorage saves of a Name without Latin letters', () => {
    forgetGame('物語');

    cy.then(() => {
      for (const key of ['Settings', 'Save_1']) {
        localStorage.removeItem(key);
      }
    });

    // Before 2.9.0 such a game kept its LocalStorage keys with no prefix
    cy.then(() => {
      localStorage.setItem('Settings', JSON.stringify({ Language: 'English', Volume: { Music: 0.5, Voice: 1, Sound: 1, Video: 1 }, Resolution: '800x600', TextSpeed: 20, AutoPlaySpeed: 5 }));
      localStorage.setItem('Save_1', JSON.stringify({ name: 'From 2.8.1', date: '2026-11-28T12:43:47.822-06:00', image: '#335577', game: { state: { step: 1, label: 'Start', scene: 'show scene #335577' }, history: {}, storage: { player: { name: '' } } } }));
    });

    cy.openWithOptions((body) => withOptions({ Name: '物語' })(withAdapter(body, 'LocalStorage')));
    savedName().should('equal', 'From 2.8.1');
    cy.get('@monogatari').invoke('preference', 'Volume').its('Music').should('equal', 0.5);

    cy.then(() => {
      for (const key of ['Settings', 'Save_1']) {
        localStorage.removeItem(key);
      }
    });
  });

  it('Shows that the FileSystem adapter needs a desktop app', () => {
    forgetGame('storage-file-system');
    cy.openWithOptions((body) => withOptions({ Name: 'Storage File System' })(withAdapter(body, 'FileSystem')));
    cy.get('.fancy-error').should('be.visible').contains('desktop');
    dismissErrors();
    cy.get('[data-component="main-menu"]').should('be.visible');
  });

  it('Closes its database and asks the player to reload when a newer version opens it in another tab', () => {
    forgetGame('storage-newer-tab');
    cy.openWithOptions(withOptions({ Name: 'Storage Newer Tab', Version: '0.1.0' }));
    cy.get('[data-component="main-menu"]').should('be.visible');

    // Another tab with a newer Version upgrades the database: it can only
    // open once this game's connection is closed.
    cy.then(() => new Promise((resolve, reject) => {
      const request = indexedDB.open('storage-newer-tab', 200000000);

      request.onsuccess = () => {
        request.result.close();
        resolve();
      };

      request.onerror = () => reject(request.error);
    }));

    cy.get('[data-ui="broadcast"][data-content="storage-updated"]').should('be.visible').contains('Reload this page');
  });

  it('Says why it waits while an older version keeps the database open in another tab', () => {
    let olderTab = null;

    forgetGame('storage-older-tab');

    // An older version of the game, open in another tab, that doesn't close
    // its connection when a newer one needs to upgrade the database
    cy.then(() => new Promise((resolve, reject) => {
      const request = indexedDB.open('storage-older-tab', 1);

      request.onupgradeneeded = () => {
        request.result.createObjectStore('GameData');
      };

      request.onsuccess = () => {
        olderTab = request.result;
        resolve();
      };

      request.onerror = () => reject(request.error);
    }));

    cy.openWithOptions(withOptions({ Name: 'Storage Older Tab', Version: '0.1.0' }));
    cy.get('[data-ui="broadcast"][data-content="storage-blocked"]').should('be.visible').contains('Close it to go on');
    cy.get('@monogatari').invoke('global', '_didInit').should('not.equal', true);

    cy.then(() => {
      olderTab.close();
    });

    cy.get('[data-component="main-menu"]').should('be.visible');
    cy.get('[data-ui="broadcast"][data-content="storage-blocked"]').should('not.exist');
  });
});
