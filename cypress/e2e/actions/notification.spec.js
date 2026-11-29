// Replaces the browser's Notification API in the game's window with one the
// test controls: what the permission is, what asking for it answers, and
// whether creating a notification works.
const installNotifications = (win, { permission = 'granted', answer = null, refuse = false } = {}) => {
  win.shownNotifications = [];

  win.Notification = class {
    static permission = permission;

    static requestPermission(callback) {
      return new Promise((resolve) => {
        win.answerPermission = (value) => {
          win.Notification.permission = value;

          if (typeof callback === 'function') {
            callback(value);
          }

          resolve(value);
        };

        if (answer !== null) {
          win.answerPermission(answer);
        }
      });
    }

    constructor(title, options) {
      if (refuse) {
        throw new TypeError('Illegal constructor');
      }

      this.title = title;
      this.options = options;
      this.closed = false;
      win.shownNotifications.push(this);
    }

    close() {
      this.closed = true;
    }
  };
};

context('Notification', () => {
  beforeEach(() => {
    cy.open();
    cy.loadTestAssets();
  });

  beforeEach(function() {
    this.monogatari.action('Notification').notifications({
      'hello': {
        title: 'Hello {{player.name}}',
        body: 'A new message',
      },
    });

    this.monogatari.storage({ player: { name: 'Mio' } });
  });

  it('Shows the notification and goes on when the permission was granted', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show notification hello',
        'Two',
      ],
    });

    cy.window().then((win) => {
      installNotifications(win, { permission: 'granted' });
    });

    cy.start();
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.window().its('shownNotifications').should('have.length', 1);
    cy.window().its('shownNotifications.0.title').should('equal', 'Hello Mio');
    cy.window().its('shownNotifications.0.options.body').should('equal', 'A new message');
  });

  it('Closes the notification after the time given', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show notification hello 500',
        'Two',
      ],
    });

    cy.window().then((win) => {
      installNotifications(win, { permission: 'granted' });
    });

    cy.start();
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.window().its('shownNotifications.0.closed').should('equal', false);
    cy.wait(600);
    cy.window().its('shownNotifications.0.closed').should('equal', true);
  });

  it('Goes on without waiting for the player to answer the permission prompt', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show notification hello',
        'Two',
      ],
    });

    cy.window().then((win) => {
      installNotifications(win, { permission: 'default' });
    });

    cy.start();
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.window().its('shownNotifications').should('have.length', 0);
  });

  it('Shows the notification once the player allows it', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show notification hello',
        'Two',
      ],
    });

    cy.window().then((win) => {
      installNotifications(win, { permission: 'default' });
    });

    cy.start();
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.window().invoke('answerPermission', 'granted');
    cy.window().its('shownNotifications').should('have.length', 1);
    cy.window().its('shownNotifications.0.title').should('equal', 'Hello Mio');
  });

  it('Shows nothing and goes on when the permission was denied', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show notification hello',
        'Two',
      ],
    });

    cy.window().then((win) => {
      installNotifications(win, { permission: 'default', answer: 'denied' });
    });

    cy.start();
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.window().its('shownNotifications').should('have.length', 0);
  });

  it('Goes on in a browser without notifications', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show notification hello',
        'Two',
      ],
    });

    cy.window().then((win) => {
      delete win.Notification;
    });

    cy.start();
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.get('.fancy-error').should('not.exist');
  });

  it('Goes on when the browser refuses to create the notification', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show notification hello',
        'Two',
      ],
    });

    cy.window().then((win) => {
      installNotifications(win, { permission: 'granted', refuse: true });
    });

    cy.start();
    cy.proceed();
    cy.get('text-box').contains('Two');
  });

  it('Shows an error naming the statement when the time is not a number', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show notification hello soon',
        'Two',
      ],
    });

    cy.window().then((win) => {
      installNotifications(win, { permission: 'granted' });
    });

    cy.start();
    cy.proceed();
    cy.get('.fancy-error').should('be.visible');
    cy.get('.fancy-error').contains('show notification hello soon');
    cy.get('.fancy-error').should('not.contain', 'undefined');
  });

  it('Shows an error when the notification does not exist, and goes on', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show notification goodbye',
        'Two',
      ],
    });

    cy.window().then((win) => {
      installNotifications(win, { permission: 'granted' });
    });

    cy.start();
    cy.proceed();
    cy.get('.fancy-error').should('be.visible');
    cy.get('.fancy-error').contains('goodbye');
    cy.get('.fancy-error button').click();
    cy.get('text-box').contains('Two');
  });

  it('Does not show its error again when going back over it', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'show notification goodbye',
        'Two',
      ],
    });

    cy.window().then((win) => {
      installNotifications(win, { permission: 'granted' });
    });

    cy.start();
    cy.proceed();
    cy.get('.fancy-error button').click();
    cy.get('.fancy-error').should('not.exist');
    cy.get('text-box').contains('Two');

    cy.rollback();
    cy.get('text-box').contains('One');
    cy.get('.fancy-error').should('not.exist');
  });
});
