// The settings screen in a desktop app, with a stand-in for the Electrobun
// host's bridge (window.electrobun) that answers like the starter game's
// hosts on a 1920x1080 screen. Electrobun's own preload defines
// window.__electrobun, which is how the engine knows it's in a desktop app.

const desktopBridge = () => {
  const listeners = {};

  const reply = (channel, data) => {
    setTimeout(() => {
      for (const callback of listeners[channel] || []) {
        callback(data);
      }
    }, 0);
  };

  const bridge = {
    requests: [],
    send(channel, data) {
      bridge.requests.push({ channel, data });

      if (channel === 'window-info-request') {
        reply('window-info-reply', { resizable: data.resizable, minWidth: 640, minHeight: 360, maxWidth: 1920, maxHeight: 1080 });
      } else if (channel === 'resize-request') {
        reply('resize-reply', { fullscreen: data.fullscreen === true, width: data.width, height: data.height });
      }
    },
    on(channel, callback) {
      listeners[channel] = (listeners[channel] || []).concat(callback);
    },
  };

  return bridge;
};

// Open the starter game as a desktop app whose options.js locks the window's
// shape and sets the given Resolution preference. Each game gets a name of
// its own, so no preference saved by an earlier test is read back.
const openDesktopGame = (resolution, name) => {
  cy.intercept('GET', '**/js/options.js', (request) => {
    request.continue((response) => {
      response.body = response.body
        .replace("'Name': 'My Visual Novel'", `'Name': '${name}'`)
        .replace("'ForceAspectRatio': 'None'", "'ForceAspectRatio': 'Global'")
        .replace(/'Resolution': '[^']*'/, `'Resolution': '${resolution}'`);

      // Never let the browser reuse this copy for the next test.
      response.headers['cache-control'] = 'no-store';
    });
  });

  cy.visit('./dist/index.html', {
    onBeforeLoad(window) {
      window.electrobun = desktopBridge();
      window.__electrobun = {};
    },
  });

  cy.window().its('Monogatari.default').as('monogatari');
  cy.window().its('Monogatari.default.debug').invoke('level', 5);
};

const lastResize = (window) => {
  return window.electrobun.requests.filter(({ channel }) => channel === 'resize-request').pop();
};

context('Settings Screen in a desktop app', () => {
  it('Opens the window at a listed size in the game\'s shape when the Resolution preference isn\'t one', () => {
    openDesktopGame('800x600', `Desktop Test ${Date.now()}`);

    cy.get('[data-component="settings-screen"] [data-action="set-resolution"]').should('have.value', '768x432');

    cy.window().then((window) => {
      expect(lastResize(window).data).to.deep.equal({ width: 768, height: 432, fullscreen: false });
    });

    cy.get('@monogatari').invoke('preference', 'Resolution').should('equal', '768x432');
  });

  it('Opens the window at the Resolution preference when the list offers it', () => {
    openDesktopGame('1280x720', `Desktop Test ${Date.now()}`);

    cy.get('[data-component="settings-screen"] [data-action="set-resolution"]').should('have.value', '1280x720');

    cy.window().then((window) => {
      expect(lastResize(window).data).to.deep.equal({ width: 1280, height: 720, fullscreen: false });
    });
  });

  it('Asks for the game\'s name as the window title', () => {
    const name = `Desktop Test ${Date.now()}`;

    openDesktopGame('1280x720', name);

    cy.get('[data-component="settings-screen"] [data-action="set-resolution"]').should('have.value', '1280x720');

    cy.window().then((window) => {
      const info = window.electrobun.requests.find(({ channel }) => channel === 'window-info-request');

      expect(info.data).to.deep.equal({ title: name, resizable: false });
    });
  });
});
