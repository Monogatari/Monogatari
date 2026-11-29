import { ActionApplyResult, ActionRevertResult } from '../lib/types';
import Action from './../lib/Action';
import { FancyError } from './../lib/FancyError';

export class Notify extends Action {
  static override id = 'Notification';
  static override blocking = false;

  static _configuration: { notifications: Record<string, any> } = {
    notifications: {},
  };

  static override async shouldProceed(): Promise<void> {
    if (Notify.blocking) {
      throw new Error('Waiting for user input');
    }
  }

  static override async willRollback(): Promise<void> {
    Notify.blocking = false;
  }

  static override matchString([show, type]: string[]): boolean {
    return show === 'show' && type === 'notification';
  }

  static notifications(object: Record<string, any> | string | null = null): any {
    if (object !== null) {
      if (typeof object === 'string') {
        return Notify._configuration.notifications[object];
      } else {
        Notify._configuration.notifications = Object.assign({}, Notify._configuration.notifications, object);
      }
    } else {
      return Notify._configuration.notifications;
    }
  }

  name: string;
  hasPermission: boolean;
  notification: any;
  time: number | undefined;
  invalidTime: string | undefined;

  constructor([show, type, name, time]: string[]) {
    super();

    this.name = name;
    this.hasPermission = false;

    if (typeof Notify.notifications(name) !== 'undefined') {
      this.notification = Object.assign({}, Notify.notifications(name));
    }

    if (typeof time !== 'undefined') {
      if (isNaN(Number(time))) {
        this.invalidTime = time;
      } else {
        this.time = parseInt(time);
      }
    }
  }

  override async willApply(): Promise<void> {
    // Errors are reported here rather than in the constructor, where the
    // statement isn't known yet, so the dialog names it and going back
    // doesn't show it again.
    if (typeof this.notification === 'undefined') {
      FancyError.show('action:notification:not_found', {
        name: this.name,
        availableNotifications: Object.keys(Notify.notifications()),
        label: this.engine.state('label'),
        step: this.engine.state('step'),
      });

      return;
    }

    if (typeof this.invalidTime !== 'undefined') {
      FancyError.show('action:notification:invalid_time', {
        time: this.invalidTime,
        statement: `<code class='language-javascript'>"${this._statement}"</code>`,
        label: this.engine.state('label'),
        step: this.engine.state('step'),
      });
    }
  }

  override async apply(): Promise<void> {
    if (!this.notification) {
      return;
    }

    for (const key of Object.keys(this.notification)) {
      if (typeof this.notification[key] === 'string') {
        this.notification[key] = this.engine.replaceVariables(this.notification[key]);
      }
    }

    if (!('Notification' in window)) {
      console.warn('Notifications are not supported in this platform.');
      return;
    }

    if (Notification.permission === 'granted') {
      this.hasPermission = true;
      this.showNotification();
      return;
    }

    if (Notification.permission === 'denied') {
      console.warn('The permission to display notifications was denied by the user.');
      return;
    }

    // The game goes on without waiting for an answer: the browser may show
    // its question where the player doesn't see it, or not at all. If the
    // player allows notifications, this one shows then.
    this.requestPermission().then((permission) => {
      if (permission === 'granted') {
        this.hasPermission = true;
        this.showNotification();
      } else {
        console.warn('User denied notifications permission, none will be shown.');
      }
    }).catch((error: unknown) => {
      console.warn('The permission to display notifications could not be requested.', error);
    });
  }

  /**
   * Ask the player for the permission to show notifications. Older browsers
   * answer through a callback and newer ones through a promise, so both are
   * listened to and the first answer wins.
   */
  requestPermission(): Promise<NotificationPermission> {
    return new Promise<NotificationPermission>((resolve, reject) => {
      const result = Notification.requestPermission((permission) => {
        resolve(permission);
      });

      if (result && typeof result.then === 'function') {
        result.then(resolve, reject);
      }
    });
  }

  /**
   * Show the notification, and close it after the statement's time if it
   * had one. Some browsers have the API but refuse to create notifications
   * from a page (Chrome on Android): the game goes on without it.
   */
  showNotification(): void {
    let notification: Notification;

    try {
      notification = new Notification(this.notification.title, this.notification);
    } catch (error) {
      console.warn('The notification could not be shown in this platform.', error);
      return;
    }

    if (typeof this.time !== 'undefined') {
      setTimeout(() => {
        notification.close();
      }, this.time);
    }
  }

  override async didApply(): Promise<ActionApplyResult> {
    // Advance the game instead of waiting for another click
    return { advance: true };
  }

  override async didRevert(): Promise<ActionRevertResult> {
    return { advance: true, step: true };
  }
}

export default Notify;
