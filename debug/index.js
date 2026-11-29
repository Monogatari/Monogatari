import './vendor/prism.js';

// What a mistake in each of the starter game's files means for the game.
const FILE_CONSEQUENCES = {
  'js/options.js': 'The game uses the engine\'s default settings in place of the ones in this file.',
  'js/storage.js': 'The game starts without the variables this file declares.',
  'js/script.js': 'The game has no script, or only part of it, so it may not start.',
  'js/main.js': 'The game doesn\'t start: this file is the one that starts it.',
};

// What a mistake means for any other file of the game.
const DEFAULT_CONSEQUENCE = 'The browser stopped running this file at the mistake.';

// Shown for the line when the browser keeps the details for its console,
// which it does for a game opened from its file.
const HIDDEN_LINE = 'Not given: opened from its file, the browser only shows it in the console.';

// Errors the browser reported in the game's files while the page loaded.
const PAGE_ERRORS = [];

/**
 * Escape text for the dialog, which shows details as HTML.
 * @param {string} text
 */
const escapeHtml = (text) => {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
};

/**
 * Register all error templates with the FancyError class.
 * This is called after the Monogatari engine is loaded to ensure we use
 * the same FancyError instance that the engine uses.
 * @param FancyError
 */
const registerErrors = (FancyError) => {
  // Canvas Action
  FancyError.register('action:canvas:invalid_mode', {
    title: 'The canvas mode provided ("{{mode}}") is not valid.',
    message: 'Monogatari attempted to show a canvas object but the mode "{{mode}}" was not found in the canvas action configuration as a valid mode.',
    props: {
      'Mode Provided': '{{mode}}',
      'You may have meant one of these': '{{validModes}}',
      'Statement': '{{statement}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Check your statement and make sure there are no typos on the mode you provided.',
      },
    },
  });

  FancyError.register('action:canvas:object_not_found', {
    title: 'The canvas object "{{name}}" was not found or is invalid',
    message: 'Monogatari attempted to retrieve an object named "{{name}}" but it didn\'t exist in the canvas objects.',
    props: {
      'Canvas': '{{name}}',
      'You may have meant': '{{availableObjects}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Check the object\'s name is correct and that you have defined it previously. A canvas object is defined as follows:',
        '_1': `
          <pre>
            <code class='language-javascript'>
              monogatari.action ('canvas').objects ({
                stars: {
                  start: () => {},
                  stop: () => {},
                  restart: () => {},
                  layers: [],
                  state: {},
                  props: {}
                }
              });
            </code>
          </pre>
        `,
        '_2': 'Notice the object defined uses a name or an id, in this case it was set to "stars" and to show it, you must use that exact name:',
        '_3': `
          <pre><code class='language-javascript'>"show canvas stars background"</code></pre>
        `,
      },
    },
  });

  // Dialog Action
  FancyError.register('action:dialog:textbox_hidden', {
    title: 'A dialog is being shown while the textbox is hidden',
    message: 'Monogatari attempted to display a dialog but the textbox is currently hidden. The dialog will still be shown, but the player may not be able to see it.',
    props: {
      'Statement': '{{statement}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'If you intentionally hid the textbox, make sure to show it again before displaying dialog:',
        '_1': `
          <pre><code class='language-javascript'>"show textbox"</code></pre>
        `,
        '_2': 'If you want to show visual elements without dialog while the textbox is hidden, use non-dialog actions like show image or show character.',
      },
    },
  });

  // Message Action
  FancyError.register('action:message:not_found', {
    title: 'The message "{{id}}" was not found',
    message: 'Monogatari attempted to retrieve a message named "{{id}}" but it didn\'t exist in the messages object.',
    props: {
      'Message': '{{id}}',
      'You may have meant': '{{availableMessages}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Check the message name is correct and that you have defined it previously. A Message is defined as follows:',
        '_1': `
          <pre>
            <code class='language-javascript'>
              monogatari.action ('message').messages ({
                'Welcome': {
                  title: 'Welcome!',
                  subtitle: 'This is the Monogatari VN Engine',
                  body: 'This is where the magic gets done!'
                }
              });
            </code>
          </pre>
        `,
        '_2': 'Notice the message defined uses a name or an id, in this case it was set to "Welcome" and to show it, you must use that exact name:',
        '_3': `
          <pre><code class='language-javascript'>"show message Welcome"</code></pre>
        `,
      },
    },
  });

  // HideCharacterLayer Action
  FancyError.register('action:hide_character_layer:character_not_found', {
    title: 'The character "{{asset}}" does not exist',
    message: 'Monogatari attempted to get information about the character "{{asset}}" but it wasn\'t found on the characters object.',
    props: {
      'Missing Character': '{{asset}}',
      'You may have meant one of these': '{{availableCharacters}}',
      'Statement': '{{statement}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Check your characters object and your script to make sure the character exists and that it does not have a typo in it.',
      },
    },
  });

  FancyError.register('action:hide_character_layer:layer_not_shown', {
    title: 'The character layer "{{layer}}" can\'t hide because it\'s not being shown',
    message: 'Monogatari attempted to hide the layer "{{layer}}" of the character "{{asset}}" but it was not being shown.',
    props: {
      'Missing Layer': '{{layer}}',
      'Character': '{{asset}}',
      'You may have meant one of these': '{{availableCharacters}}',
      'Statement': '{{statement}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Check that before this hide action you have a show action that shows the character you want to hide.',
      },
    },
  });

  // HideCharacter Action
  FancyError.register('action:hide_character:character_not_found', {
    title: 'The character "{{asset}}" does not exist',
    message: 'Monogatari attempted to get information about the character "{{asset}}" but it wasn\'t found on the characters object.',
    props: {
      'Missing Character': '{{asset}}',
      'You may have meant one of these': '{{availableCharacters}}',
      'Statement': '{{statement}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Check your characters object and your script to make sure the character exists and that it does not have a typo in it.',
      },
    },
  });

  FancyError.register('action:hide_character:not_shown', {
    title: 'The character "{{asset}}" can\'t hide because it\'s not being shown',
    message: 'Monogatari attempted to hide the character "{{asset}}" but it was not being shown.',
    props: {
      'Missing Character': '{{asset}}',
      'You may have meant one of these': '{{availableCharacters}}',
      'Statement': '{{statement}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Check that before this hide action you have a show action that shows the character you want to hide.',
      },
    },
  });

  // ShowCharacter Action
  FancyError.register('action:show_character:character_not_found', {
    title: 'The character "{{asset}}" does not exist',
    message: 'Monogatari attempted to show the character "{{asset}}" but it wasn\'t found on the characters object.',
    props: {
      'Missing Character': '{{asset}}',
      'You may have meant one of these': '{{availableCharacters}}',
      'Statement': '{{statement}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Check your characters object and your script to make sure the character exists and that it does not have a typo in it.',
      },
    },
  });

  FancyError.register('action:show_character:sprite_not_found', {
    title: 'The sprite "{{sprite}}" for character "{{asset}}" does not exist',
    message: 'Monogatari attempted to show the character "{{asset}}" with sprite "{{sprite}}" but the sprite wasn\'t found.',
    props: {
      'Character': '{{asset}}',
      'Missing Sprite': '{{sprite}}',
      'Available Sprites': '{{availableSprites}}',
      'Statement': '{{statement}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Check that the sprite name is correctly defined in your character\'s sprites object.',
      },
    },
  });

  FancyError.register('engine:characters:action_word', {
    title: 'A character id is also an action: {{characters}}',
    message: 'A line that starts with one of these ids runs the action with that name instead of showing the character\'s dialog. For example, if a character is called "jump", the line "jump Hello" tries to jump to a label called "Hello".',
    props: {
      'Characters': '{{characters}}',
      'Help': {
        '_': 'Give these characters a different id in your characters object, and use the new id in your script. The id only appears in your script: players see the character\'s "name", which can stay the same.',
      },
    },
  });

  // ShowCharacterLayer Action
  FancyError.register('action:show_character_layer:character_not_found', {
    title: 'The character "{{asset}}" does not exist',
    message: 'Monogatari attempted to show a layer for character "{{asset}}" but the character wasn\'t found on the characters object.',
    props: {
      'Missing Character': '{{asset}}',
      'Layer': '{{layer}}',
      'You may have meant one of these': '{{availableCharacters}}',
      'Statement': '{{statement}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Check your characters object and your script to make sure the character exists and that it does not have a typo in it.',
      },
    },
  });

  FancyError.register('action:show_character_layer:sprite_not_found', {
    title: 'The sprite "{{sprite}}" for layer "{{layer}}" of character "{{asset}}" does not exist',
    message: 'Monogatari attempted to show a character layer but the sprite wasn\'t found in the layer assets.',
    props: {
      'Character': '{{asset}}',
      'Layer': '{{layer}}',
      'Missing Sprite': '{{sprite}}',
      'Available Sprites': '{{availableSprites}}',
      'Statement': '{{statement}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Check that the sprite name is correctly defined in your character\'s layer_assets object for this layer.',
      },
    },
  });

  FancyError.register('action:show_character_layer:layer_not_listed', {
    title: 'The layer "{{layer}}" isn\'t in the layers of character "{{asset}}"',
    message: 'The character has pictures for the layer "{{layer}}" in its layer_assets, but its layers list doesn\'t name it, so the sprite never draws it. The game goes on without it.',
    props: {
      'Character': '{{asset}}',
      'Layer': '{{layer}}',
      'Layers of the Character': '{{layers}}',
      'Statement': '{{statement}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Add the layer to the character\'s layers list, in the place it should be drawn: the first layer is drawn at the back, the last one in front.',
      },
    },
  });

  // HideImage Action
  FancyError.register('action:hide_image:not_shown', {
    title: 'The image "{{asset}}" can\'t hide because it\'s not being shown',
    message: 'Monogatari attempted to hide the image "{{asset}}" but it was not being shown.',
    props: {
      'Missing Image': '{{asset}}',
      'Statement': '{{statement}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Check that before this hide action you have a show action that shows the image you want to hide.',
      },
    },
  });

  // HideCanvas Action
  FancyError.register('action:hide_canvas:not_shown', {
    title: 'The canvas "{{name}}" can\'t hide because it\'s not being shown',
    message: 'Monogatari attempted to hide the canvas "{{name}}" but it was not being shown.',
    props: {
      'Canvas': '{{name}}',
      'Statement': '{{statement}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Check that before this hide action you have a show action that shows the canvas you want to hide.',
      },
    },
  });

  // Choice Action
  FancyError.register('action:choice:no_options', {
    title: 'Every option of this choice is hidden',
    message: 'Monogatari showed a choice but the `Condition` function of every option returned something other than true, so there was no option to show. The game went on with the statement after the choice.',
    props: {
      'Options': '{{options}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Check the `Condition` functions of these options: they must return true for an option to show. Make sure at least one option can show every time the game reaches the choice, for example by leaving one option without a `Condition`.',
      },
    },
  });

  FancyError.register('action:choice:invalid_do', {
    title: 'The option "{{option}}" has no statement to run',
    message: 'Every option of a choice needs a `Do` with a statement written as text, such as a line of dialog, "jump Label" or "next". When the player picks this option, the game will go on with the statement after the choice.',
    props: {
      'Option': '{{option}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Give the option a `Do` with a text statement. To run several statements, put them in a label of their own and jump to it:',
        '_1': `
          <pre><code class='language-javascript'>'{{option}}': {
  'Text': 'Go to the library',
  'Do': 'jump Library'
}</code></pre>
        `,
      },
    },
  });

  // Conditional Action
  FancyError.register('action:conditional:negative_value', {
    title: 'Conditional condition returned a negative number "{{value}}".',
    message: 'The `Condition` function returned "{{value}}" and only positive numbers are allowed for numeric values.',
    props: {
      'Problematic Value': '{{value}}',
      'You may have meant one of these': '{{availableBranches}}',
    },
  });

  FancyError.register('action:conditional:non_integer_value', {
    title: 'Conditional condition returned a non-integer value "{{value}}".',
    message: 'The `Condition` function returned "{{value}}" and only integer numbers are allowed for numeric values.',
    props: {
      'Problematic Value': '{{value}}',
      'You may have meant one of these': '{{availableBranches}}',
    },
  });

  FancyError.register('action:conditional:branch_not_found', {
    title: 'Conditional attempted to execute a non-existent branch "{{branch}}"',
    message: 'The `Condition` function returned "{{branch}}" as the branch to execute but it does not exist.',
    props: {
      'Problematic Branch': '{{branch}}',
      'You may have meant one of these': '{{availableBranches}}',
    },
  });

  // Input Action
  FancyError.register('action:input:invalid_validation_result', {
    title: 'The input\'s Validation function returned "{{result}}"',
    message: 'The `Validation` function of an input must return true to accept the value the player entered, or false to refuse it. It returned "{{result}}", so the value was refused, and the player stays on the input.',
    props: {
      'Returned': '{{result}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Make sure every path through your function ends in `return true` or `return false`. A function that ends without a return gives undefined. For example:',
        '_1': `
          <pre><code class='language-javascript'>'Validation': function (input) {
  return input.trim ().length > 0;
}</code></pre>
        `,
      },
    },
  });

  // Notification Action
  FancyError.register('action:notification:invalid_time', {
    title: 'The specified time was not an integer',
    message: 'Monogatari attempted to transform the given time into an integer value but failed.',
    props: {
      'Specified time': '{{time}}',
      'Statement': '{{statement}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Check if the value you provided is actually an integer (whole number). Remember the value used must be given in milliseconds and must not be mixed with characters other than numbers.',
        '_1': 'For example, the following statement would make a notification go away after 5 seconds:',
        '_3': `
          <pre><code class='language-javascript'>"show notification Welcome 5000"</code></pre>
        `,
      },
    },
  });

  FancyError.register('action:notification:not_found', {
    title: 'The notification "{{name}}" was not found',
    message: 'Monogatari attempted to retrieve a notification named "{{name}}" but it didn\'t exist in the notifications object.',
    props: {
      'Notification': '{{name}}',
      'You may have meant': '{{availableNotifications}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Check the notification\'s name is correct and that you have defined it previously. A Notification is defined as follows:',
        '_1': `
          <pre>
            <code class='language-javascript'>
              monogatari.action ('notification').notifications ({
                'Welcome': {
                  title: 'Welcome!',
                  body: 'This is the Monogatari VN Engine',
                  icon: ''
                }
              });
            </code>
          </pre>
        `,
        '_2': 'Notice the notification defined uses a name or an id, in this case it was set to "Welcome" and to show it, you must use that exact name:',
        '_3': `
          <pre><code class='language-javascript'>"show notification Welcome"</code></pre>
        `,
      },
    },
  });

  // Function Action
  FancyError.register('action:function:apply_error', {
    title: 'An error occurred while trying to apply a Reversible Function.',
    message: 'Monogatari attempted to run the `Apply` method of a Reversible Function but an error occurred.',
    props: {
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Check the code for your function, there may be additional information in the console.',
      },
    },
  });

  FancyError.register('action:function:revert_error', {
    title: 'An error occurred while trying to revert a Reversible Function.',
    message: 'Monogatari attempted to run the `Revert` method of a Reversible Function but an error occurred.',
    props: {
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Check the code for your function, there may be additional information in the console.',
      },
    },
  });

  // Play Action
  FancyError.register('action:play:load_failed', {
    title: 'The {{type}} "{{media}}" could not be loaded.',
    message: 'Monogatari tried to load the file {{url}} and failed, so it goes on without it.',
    props: {
      'File': '{{url}}',
      'Reason': '{{reason}}',
      'Statement': '{{statement}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Check that the file is in that folder, that its name and extension match the ones in your assets exactly (capital letters count), and that the browser can play its format. A name you did not declare with monogatari.assets() is used as the file name.',
      },
    },
  });

  FancyError.register('action:play:invalid_type', {
    title: '"{{type}}" is not a kind of audio.',
    message: 'Monogatari tried to play audio, but the word after "play" must be music, sound or voice. It goes on without it.',
    props: {
      'Kind Provided': '{{type}}',
      'You may have meant one of these': '{{validTypes}}',
      'Statement': '{{statement}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Check your statement for a typo in the second word: <code>play music</code>, <code>play sound</code> or <code>play voice</code>.',
      },
    },
  });

  // Video Action
  FancyError.register('action:video:invalid_mode', {
    title: 'The video mode provided ("{{mode}}") is not valid.',
    message: 'Monogatari attempted to play a video but the mode "{{mode}}" was not found in the video action configuration as a valid mode.',
    props: {
      'Mode Provided': '{{mode}}',
      'You may have meant one of these': '{{validModes}}',
      'Statement': '{{statement}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Check your statement and make sure there are no typos on the mode you provided.',
      },
    },
  });

  // Wait Action
  FancyError.register('action:wait:invalid_time', {
    title: 'The specified time was not an integer',
    message: 'Monogatari attempted to transform the given time into an integer value but failed.',
    props: {
      'Specified time': '{{time}}',
      'Statement': '{{statement}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Check if the value you provided is actually an integer (whole number). Remember the value used must be given in milliseconds and must not be mixed with characters other than numbers.',
        '_1': 'For example, the following statement would make the game wait for 5 seconds:',
        '_3': `
          <pre><code class='language-javascript'>"wait 5000"</code></pre>
        `,
      },
    },
  });

  // Vibrate Action
  FancyError.register('action:vibrate:invalid_time', {
    title: 'The specified time was not an integer',
    message: 'Monogatari attempted to transform the given time into an integer value but failed.',
    props: {
      'Specified time': '{{time}}',
      'Statement': '{{statement}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Check if the value you provided is actually an integer (whole number). Remember the value used must be given in milliseconds and must not be mixed with characters other than numbers.',
        '_1': 'For example, the following statement would make the device vibrate for 5 seconds:',
        '_3': `
          <pre><code class='language-javascript'>"vibrate 5000"</code></pre>
        `,
        '_4': 'If you wanted to make the device vibrate on a pattern, this is a correct syntax:',
        '_5': `
          <pre><code class='language-javascript'>"vibrate 5000 100 4000 200 3000"</code></pre>
        `,
      },
    },
  });

  // Jump Action
  FancyError.register('action:jump:label_not_found', {
    title: 'The label "{{targetLabel}}" does not exist',
    message: 'Monogatari attempted to jump to the label named "{{targetLabel}}" but it wasn\'t found on the script.',
    props: {
      'Missing Label': '{{targetLabel}}',
      'You may have meant one of these': '{{availableLabels}}',
      'Statement': '{{statement}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Check if the label in your jump statement is correct and that you have also defined it correctly.',
      },
    },
  });

  FancyError.register('action:jump:endless_loop', {
    title: 'The game jumped {{jumps}} times without stopping',
    message: 'Monogatari jumped from label to label {{jumps}} times in a row without reaching anything that waits for the player, so it stopped here instead of looping forever.',
    props: {
      'Statement': '{{statement}}',
      'Jumping To': '{{targetLabel}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Check the labels this jump goes through. A label that jumps to itself, or two labels that jump to each other, need a line of dialog, a choice or another statement that waits for the player in between.',
        '_1': 'Clicking goes on with the statement after this jump.',
      },
    },
  });

  // Language Selection Screen
  FancyError.register('component:language_selection_screen:metadata_not_found', {
    title: 'Metadata for language "{{language}}" could not be found.',
    message: 'Monogatari attempted to retrieve the metadata for this language but it does not exist.',
    props: {
      'Language Not Found': '{{language}}',
      'You may have meant one of these': '{{availableLanguages}}',
      'Help': {
        '_': 'Please check that you have defined the metadata for this language. Remember the metadata is defined as follows:',
        '_1': `
          <pre>
            <code class='language-javascript'>
            monogatari.languageMetadata ("Español", {
              "code": "es",
              "icon": "🇲🇽"
            });
            </code>
          </pre>
        `,
        'Documentation': '<a href="https://monogatari.io/v2/configuration-options/internationalization" target="_blank" rel="noopener noreferrer">Internationalization</a>',
      },
    },
  });

  // ----------------------------------------------------------------------------
  // Engine Errors
  // ----------------------------------------------------------------------------

  // Translation Errors
  FancyError.register('engine:translation:key_not_found', {
    title: 'Translation for string "{{key}}" could not be found',
    message: 'Monogatari attempted to find a translation for the current language set in the preferences but there was none.',
    props: {
      'String Not Found': '{{key}}',
      'Language': '{{language}}',
      'Found in these elements': '{{elements}}',
      'You may have meant one of these': '{{availableStrings}}',
      'Help': {
        '_': 'Please check that this string has been correctly defined in your translations. A translation is defined as follows:',
        '_1': `
          <pre>
            <code class='language-javascript'>
            monogatari.translation ("YourLanguage", {
              "SomeString": "Your Translation"
            });
            </code>
          </pre>
        `,
        '_2': 'You may also want to check if the [data-string] property of the HTML elements above is correct or if they have a typo.',
        'Documentation': '<a href="https://monogatari.io/v2/configuration-options/internationalization" target="_blank" rel="noopener noreferrer">Internationalization</a>',
      },
    },
  });

  FancyError.register('engine:translation:language_not_found', {
    title: 'Language could not be found',
    message: 'Monogatari attempted to translate the UI using the current language set in the preferences but no translations could be found for it.',
    props: {
      'Problematic Language': '{{language}}',
      'You may have meant one of these': '{{availableLanguages}}',
      'Help': {
        '_': 'Please check if you have defined correctly the translations for this language, translations are defined as follows:',
        '_1': `
          <pre>
            <code class='language-javascript'>
            monogatari.translation ("YourLanguage", {
              "SomeString": "Your Translation"
            });
            </code>
          </pre>
        `,
        '_2': 'You may also want to check if the value of your language selector is right:',
        '_3': '{{languageSelectorValue}}',
        'Documentation': '<a href="https://monogatari.io/v2/configuration-options/internationalization" target="_blank" rel="noopener noreferrer">Internationalization</a>',
      },
    },
  });

  // Component Registration Errors
  FancyError.register('engine:component:already_registered', {
    title: 'Unable to register component "{{tag}}"',
    message: 'Monogatari attempted to register a component but another component had already been registered for the same tag.',
    props: {
      'Component': '{{component}}',
      'Tag': '{{tag}}',
      'Help': {
        '_': 'Once a component for a tag has been registered and the setup has completed, it can not be replaced or removed. Try removing the conflicting component first:',
        '_1': '{{unregisterCode}}',
      },
    },
  });

  FancyError.register('engine:component:unregister_after_setup', {
    title: 'Unable to unregister component "{{component}}"',
    message: 'Monogatari attempted to unregister a component but the setup had already happened.',
    props: {
      'Component': '{{component}}',
      'Help': {
        '_': 'Components can only be unregistered before the setup step is completed.',
        '_1': 'Try performing this action before the <code class="language-javascript">monogatari.init ()</code> function is called.',
      },
    },
  });

  // Screen Errors
  FancyError.register('engine:screen:not_found', {
    title: 'The screen "{{screen}}" is not in the page',
    message: 'Monogatari was asked to show the screen "{{screen}}", but no element in the page has data-screen="{{screen}}". The current screen stays open.',
    props: {
      'Screen': '{{screen}}',
      'Help': {
        '_': 'A screen component gets its name from its tag: <code>&lt;{{screen}}-screen&gt;</code> is the screen "{{screen}}". Check that your <code>index.html</code> has that element inside <code>&lt;visual-novel&gt;</code>, next to the other screens, and that its component is registered:',
        '_1': '<pre><code class=\'language-markup\'>&lt;{{screen}}-screen&gt;&lt;/{{screen}}-screen&gt;</code></pre>',
        '_2': 'If a button opened it, check the button\'s <code>open</code> value too: it must be the screen\'s name.',
      },
    },
  });

  // Script Errors
  FancyError.register('engine:script:language_not_found', {
    title: 'Script Language "{{language}}" Was Not Found',
    message: 'Monogatari attempted to retrieve the script for this language but it does not exist.',
    props: {
      'Language Not Found': '{{language}}',
      'MultiLanguage Setting': '{{multiLanguageSetting}}',
      'You may have meant one of these': '{{availableLanguages}}',
      'Help': {
        '_': 'If your game is not a multilanguage game, change the setting on your options.js file',
        '_1': `
          <pre>
            <code class='language-javascript'>
            "MultiLanguage": false,
            </code>
          </pre>
        `,
        '_2': 'If your game is a multilanguage game, please check that the language label is correctly written on your script. Remember a multilanguage script looks like this:',
        '_3': `
          <pre>
            <code class='language-javascript'>
            monogatari.script ({
              'English': {
                'Start': [
                  'Hi, welcome to your first Visual Novel with Monogatari.'
                ]
              },
              'Español': {
                'Start': [
                  'Hola, bienvenido a tu primer Novela Visual con Monogatari'
                ]
              }
            });
            </code>
          </pre>
        `,
      },
    },
  });

  FancyError.register('engine:script:label_ended', {
    title: 'The label "{{label}}" ran out of statements',
    message: 'Monogatari reached the end of the label "{{label}}" without an end or a jump statement, so there is nothing to go on to.',
    props: {
      'Label': '{{label}}',
      'Last Step': '{{step}}',
      'Help': {
        '_': 'Add \'end\' as the last statement of "{{label}}" to finish the game there, or \'jump AnotherLabel\' to go on with another label.',
      },
    },
  });

  FancyError.register('engine:script:label_not_found', {
    title: '"{{startLabel}}" Label was not found',
    message: 'Monogatari tried to get your start label but it couldn\'t find it in your script.',
    props: {
      'Start Label on your Settings': '{{startLabel}}',
      'Labels Available': '{{availableLabels}}',
      'Help': {
        '_': 'Please check that the label exists in your script.',
      },
    },
  });

  // Storage Errors
  FancyError.register('engine:storage:variable_not_found', {
    title: 'Variable "{{variable}}" does not exist in your storage',
    message: 'Monogatari attempted to interpolate a variable from your storage but it doesn\'t exist.',
    props: {
      'Script Statement': '{{statement}}',
      'Part Not Found': '{{partNotFound}}',
      'Variables Available in Storage': '{{availableVariables}}',
      'Help': {
        '_': 'Please check your storage object and make sure the variable you are using exists.',
        '_1': 'You should also make sure that there is no typo in your script and that the variable names in your script and storage match.',
        'Documentation': '<a href="https://monogatari.io/v2/guides/variables-and-storage" target="_blank" rel="noopener noreferrer">Variables and storage</a>',
      },
    },
  });

  FancyError.register('engine:storage:variable_loop', {
    title: 'A variable\'s value keeps expanding',
    message: 'Monogatari replaced the variables in this text {{passes}} times and found new ones every time, so it stopped and used the text as it was. A value in your storage probably contains its own variable, or two values contain each other.',
    props: {
      'Text': '{{statement}}',
      'After the last pass': '{{result}}',
      'Help': {
        '_': 'Check the values of the variables this text uses. A value like this one never ends, because each pass adds the variable again:',
        '_1': `
          <pre>
            <code class='language-javascript'>
            monogatari.storage ({
              nickname: 'The {{nickname}}'
            });
            </code>
          </pre>
        `,
        '_2': 'Text a player typed is a value too: if they type {{ and }} around a name, it is read as a variable.',
      },
    },
  });

  // Runtime Errors
  FancyError.register('engine:run:statement_failed', {
    title: 'A statement failed',
    message: 'An error happened while Monogatari ran this statement, so it didn\'t finish. The game waits for the player: clicking goes on with the next statement, and going back works as usual.',
    props: {
      'Statement': '{{statement}}',
      'Action': '{{action}}',
      'Failed In': '{{phase}}',
      'Error Message': '{{errorMessage}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Check the statement for typos, and that every name in it (a character, an image, a sound) is declared.',
        '_1': 'If the action is one you wrote, the console shows where the error happened.',
      },
    },
  });

  FancyError.register('engine:run:no_action', {
    title: 'No action can run this statement',
    message: 'Monogatari reached an object statement that none of the registered actions recognizes, so it skipped it. Clicking goes on with the next statement.',
    props: {
      'Statement': '{{statement}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Check the statement for typos. An object statement starts with the name of its action, like Choice, Conditional or Notification.',
        '_1': 'Registered actions: {{availableActions}}',
      },
    },
  });

  FancyError.register('engine:run:function_error', {
    title: 'An error occurred while trying to run a Function.',
    message: 'Monogatari attempted to run a function on the script but an error occurred.',
    props: {
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'More details should be available at the console.',
      },
    },
  });

  // Lifecycle Errors
  FancyError.register('engine:lifecycle:should_proceed_error', {
    title: 'An error occurred while trying to execute a shouldProceed function.',
    message: 'Monogatari attempted to execute the function but an error occurred.',
    props: {
      'Error Message': '{{errorMessage}}',
      'Help': {
        '_': 'More details should be available at the console.',
      },
    },
  });

  FancyError.register('engine:lifecycle:will_proceed_error', {
    title: 'An error occurred while trying to execute a willProceed function.',
    message: 'Monogatari attempted to execute the function but an error occurred.',
    props: {
      'Error Message': '{{errorMessage}}',
      'Help': {
        '_': 'More details should be available at the console.',
      },
    },
  });

  FancyError.register('engine:lifecycle:should_rollback_error', {
    title: 'An error occurred while trying to execute a shouldRollback function.',
    message: 'Monogatari attempted to execute the function but an error occurred.',
    props: {
      'Error Message': '{{errorMessage}}',
      'Help': {
        '_': 'More details should be available at the console.',
      },
    },
  });

  FancyError.register('engine:lifecycle:will_rollback_error', {
    title: 'An error occurred while trying to execute a willRollback function.',
    message: 'Monogatari attempted to execute the function but an error occurred.',
    props: {
      'Error Message': '{{errorMessage}}',
      'Help': {
        '_': 'More details should be available at the console.',
      },
    },
  });

  // A mistake in one of the game's files, found while the page loaded
  FancyError.register('debug:page:file_error', {
    title: 'There is a mistake in {{file}}',
    message: 'The browser found an error in {{file}} while the page was loading, and stopped running that file there.',
    props: {
      'File': '{{file}}',
      'Line': '{{line}}',
      'The browser says': '{{browserMessage}}',
      'What happens now': '{{consequence}}',
      'Help': {
        '_': 'Look at that line and the one before it. The usual mistake is a missing comma, quote, bracket or parenthesis. The browser\'s message rarely names it: read it as "something is wrong around here".',
        '_1': 'The browser\'s console shows the same error, and clicking the file name at its end shows the line. To open the console, press Ctrl + Shift + J in Chrome or Edge, or Ctrl + Shift + K in Firefox (Cmd + Option + J or K on a Mac).',
        'Documentation': '<a href="https://monogatari.io/v2/help/diagnosing-errors#a-typo-in-one-of-your-files" target="_blank" rel="noopener noreferrer">A typo in one of your files</a>',
      },
    },
  });

  // Music Errors
  FancyError.register('engine:music:not_defined', {
    title: 'The music "{{music}}" is not defined.',
    message: 'Monogatari attempted to find a definition of a music asset but there was none.',
    props: {
      'Music Not Found': '{{music}}',
      'You may have meant one of these': '{{availableMusic}}',
      'Help': {
        '_': 'Please check that you have correctly defined this music asset and wrote its name correctly in the `MainScreenMusic` variable',
        '_1': `
          <pre>
            <code class='language-javascript'>
            'MainScreenMusic': 'TheKeyToYourMusicAsset'
            </code>
          </pre>
        `,
      },
    },
  });

  // Preload Errors
  FancyError.register('engine:preload:files_not_loaded', {
    title: 'Some of your game\'s files could not be preloaded',
    message: 'Before the main menu shows, Monogatari downloads the files your game declares with monogatari.assets () and monogatari.characters (). {{count}} of them could not be loaded. The game goes on, and asks for each one again when the script uses it, but it will be missing then too unless the problem is fixed.',
    props: {
      'Help': {
        '_': 'Check that each file is in your game\'s assets folder, in the folder the AssetsPath setting gives for its kind of asset, and that the name in your code matches the file\'s name exactly: upper and lower case letters and the extension count.',
        '_1': 'A character\'s pictures are looked for in assets/characters, plus the character\'s directory if it has one.',
        '_2': 'Your browser\'s console (Ctrl + Shift + i) shows the error for each file.',
      },
    },
  });

  FancyError.register('engine:preload:not_declared', {
    title: 'The preload block "{{block}}" names files your game never declared',
    message: 'A preload block lists the names your game gives its files with monogatari.assets () and monogatari.characters (). Monogatari found no file for these names, so it skipped them. The rest of the block was preloaded.',
    props: {
      'Block': '{{block}}',
      'Names Not Declared': '{{names}}',
      'Help': {
        '_': 'Check the spelling of each name, capitals included, and that it\'s declared under the same kind of asset as in the block: a background under scenes, a sound under sounds.',
        '_1': 'For a character, the block gives the character\'s id and the names of its sprites, as in characters: { y: [\'happy\'] }.',
        'Documentation': '<a href="https://monogatari.io/v2/script-actions/preload" target="_blank">Preload</a>',
      },
    },
  });

  FancyError.register('action:preload:not_declared', {
    title: 'There is no file to preload for "{{name}}"',
    message: 'A preload statement named a file your game never declared with monogatari.assets () or monogatari.characters (), so there was nothing to load. The game goes on.',
    props: {
      'Name Not Declared': '{{name}}',
      'Statement': '{{statement}}',
      'Label': '{{label}}',
      'Step': '{{step}}',
      'Help': {
        '_': 'Check the spelling of the name, capitals included, and that it\'s declared under the same kind of asset: preload scene takes a name declared under scenes, preload sound one under sounds.',
        'Documentation': '<a href="https://monogatari.io/v2/script-actions/preload" target="_blank">Preload</a>',
      },
    },
  });

  // Element Errors
  FancyError.register('engine:element:not_ready', {
    title: 'Main element is not ready yet',
    message: 'Monogatari attempted to execute a function when the main element was not fully loaded yet.',
    props: {
      'Trace': 'You should be able to see an error with the order in which functions were executed in your browser\'s console (Ctrl + Shift + i). The last one should be part of your code and that\'s the one that needs to be changed.',
      'Help': {
        '_': 'Move your code inside the $_ready () function in js/main.js, which runs once the page has loaded, or inside the function monogatari.init () runs once the game is ready:',
        '_1': `
          <pre>
            <code class='language-javascript'>
            $_ready (() => {
              // Code that uses the page goes here

              monogatari.init ('#monogatari').then (() => {
                // Code that needs the game to be ready goes here
              });
            });
            </code>
          </pre>
        `,
      },
    },
  });

  // Component Lifecycle Errors
  FancyError.register('engine:component:lifecycle_error', {
    title: 'Error in component <{{tag}}> during {{lifecycle}}',
    message: 'An error occurred while executing the {{lifecycle}} lifecycle method.',
    props: {
      'Component': '{{tag}}',
      'Lifecycle Method': '{{lifecycle}}',
      'Error Message': '{{errorMessage}}',
      'Stack Trace': '{{stackTrace}}',
      'Help': {
        '_': 'Check the console for more details about this error.',
        '_1': 'Make sure all async operations in lifecycle methods are properly handled.',
      },
    },
  });

  FancyError.register('engine:storage:filesystem_no_bridge', {
    title: 'FileSystem storage requires a desktop environment',
    message: 'The FileSystem storage adapter is only available in Electron or Electrobun. Change your Storage adapter to IndexedDB or LocalStorage for browser-based games.',
    props: {
      'Suggested Fix': 'Set Storage.Adapter to "IndexedDB" in your game settings, or run your game in an Electron or Electrobun wrapper.',
    },
  });

  FancyError.register('engine:storage:filesystem_no_answer', {
    title: 'The desktop app did not answer a storage request',
    message: 'The FileSystem storage adapter asked the desktop app for its data and got no answer in {{seconds}} seconds. The desktop host in the engine/ folder doesn\'t handle storage requests: the hosts from before Monogatari 2.9.0 don\'t. The game keeps its data in the browser storage (IndexedDB) from now on, so it stays playable.',
    props: {
      'Request': '{{channel}}',
      'Suggested Fix': 'Copy the engine/desktop/ folder and the engine/electron/ or engine/electrobun/ files of your Monogatari version into your game, or set Storage.Adapter to "IndexedDB" in your game settings.',
    },
  });

  FancyError.register('engine:storage:open_failed', {
    title: 'The game\'s storage could not be opened',
    message: 'Monogatari could not open the storage where your game keeps its saves and the player\'s preferences, so nothing can be saved or loaded.',
    props: {
      'Storage Adapter': '{{adapter}}',
      'Storage Name': '{{name}}',
      'Version': '{{version}}',
      'Error': '{{error}}',
      'Help': {
        '_': 'Check the Name, Version and Storage settings in your js/options.js file.',
        '_1': 'Browsers in private mode, or with site data turned off, may refuse to keep anything.',
        'Documentation': '<a href="https://monogatari.io/v2/configuration-options/storage-engines" target="_blank">Storage Engines</a>',
      },
    },
  });

  FancyError.register('engine:storage:invalid_version', {
    title: 'The Version "{{version}}" can\'t be used with IndexedDB',
    message: 'IndexedDB needs a version above 0.0.0. Monogatari opened your game\'s database at the lowest version it accepts, so saving works, but your game needs a real Version before you release it.',
    props: {
      'Version on your Settings': '{{version}}',
      'Help': {
        '_': 'Set the Version setting in your js/options.js file to a version like 0.1.0.',
        'Documentation': '<a href="https://monogatari.io/v2/configuration-options/storage-engines" target="_blank">Storage Engines</a>',
      },
    },
  });

  FancyError.register('engine:storage:version_lowered', {
    title: 'The Version {{version}} is lower than the version of the saved data',
    message: 'The player\'s saved data was written by version {{storedVersion}} of your game, and the Version setting is now {{version}}. Monogatari goes on using the data as version {{storedVersion}}, so the player keeps their saves.',
    props: {
      'Version on your Settings': '{{version}}',
      'Version of the Saved Data': '{{storedVersion}}',
      'Help': {
        '_': 'Once your game is released, its Version must only go up. Set it to {{storedVersion}} or higher in your js/options.js file.',
        'Documentation': '<a href="https://monogatari.io/v2/configuration-options/storage-engines" target="_blank">Storage Engines</a>',
      },
    },
  });

  FancyError.register('engine:storage:store_not_found', {
    title: 'The store "{{store}}" is not in the game\'s database',
    message: 'The Storage setting names the store "{{store}}", but the IndexedDB database that holds the player\'s data only has other stores. A store can\'t be added to a database that already exists.',
    props: {
      'Store on your Settings': '{{store}}',
      'Stores in the Database': '{{storedStores}}',
      'Store Used': '{{storeUsed}}',
      'Help': {
        '_': 'Set Storage.Store in your js/options.js file back to the name it had when you released your game.',
        'Documentation': '<a href="https://monogatari.io/v2/configuration-options/storage-engines" target="_blank">Storage Engines</a>',
      },
    },
  });

  FancyError.register('engine:storage:upgrade_failed', {
    title: 'The upgrade of the saved data to version {{version}} failed',
    message: 'A function you registered with monogatari.upgrade () threw an error while it converted the player\'s saved data. Nothing was changed: the data and its version are as they were, and the game can\'t save until the upgrade works.',
    props: {
      'Version on your Settings': '{{version}}',
      'Error': '{{error}}',
      'Help': {
        '_': 'Check the storage function of your upgrade. It receives every saved key and must return an object with the keys to keep.',
        'Documentation': '<a href="https://monogatari.io/v2/configuration-options/storage-engines" target="_blank">Storage Engines</a>',
      },
    },
  });

  FancyError.register('engine:storage:upgrade_too_late', {
    title: 'The upgrade from {{oldVersion}} to {{newVersion}} was registered too late',
    message: 'monogatari.upgrade () was called after the game opened its storage, so this upgrade will never run.',
    props: {
      'Upgrade': '{{oldVersion}} to {{newVersion}}',
      'Help': {
        '_': 'Call monogatari.upgrade () in one of your game\'s files (js/options.js, js/script.js or js/main.js), outside of the function you give to monogatari.init ().',
        'Documentation': '<a href="https://monogatari.io/v2/configuration-options/storage-engines" target="_blank">Storage Engines</a>',
      },
    },
  });

  FancyError.register('engine:storage:slot_not_found', {
    title: 'The slot "{{slot}}" has no saved game',
    message: 'Monogatari tried to load a saved game from the slot "{{slot}}", but there is no saved game there. The game goes on as it was.',
    props: {
      'Slot': '{{slot}}',
      'Error': '{{error}}',
      'Help': {
        '_': 'monogatari.loadFromSlot () takes the full name of the slot, like Save_1 or AutoSave_2.',
        'Documentation': '<a href="https://monogatari.io/v2/configuration-options/saving" target="_blank">Saving</a>',
      },
    },
  });

  FancyError.register('engine:storage:slot_label_not_found', {
    title: 'The save in "{{slot}}" is at a label your script no longer has',
    message: 'This game was saved at the label "{{label}}", which is not in your script. Monogatari did not load it, so the game goes on as it was.',
    props: {
      'Label in the Save': '{{label}}',
      'Labels Available': '{{availableLabels}}',
      'Help': {
        '_': 'Once your game is released, keep the names of its labels, so old saves can find where they were.',
        '_1': 'Give the label its old name back, or add a label with the old name that jumps to the new one.',
        'Documentation': '<a href="https://monogatari.io/v2/configuration-options/saving" target="_blank">Saving</a>',
      },
    },
  });
};

// This global object signals to FancyError that we're in debug mode and
// fancy errors should be displayed. Without this, FancyError.show() will
// not display any errors. FancyError calls registerErrors when it needs the
// catalog before this module filled it, and the engine reads pageErrors.
if (typeof window === 'object') {
  window.MonogatariDebug = {
    enabled: true,
    version: '1.0.0',
    registerErrors: (FancyError) => registerErrors(FancyError),
    pageErrors: PAGE_ERRORS,
  };
}

// Wait for Monogatari to be available, then register all errors with its
// FancyError instance. This ensures we use the same instance the engine uses.
if (typeof window === 'object') {
  // Poll for Monogatari to be available (it loads after this script)
  const waitForMonogatari = () => {
    if (window.Monogatari && window.Monogatari.FancyError) {
      registerErrors(window.Monogatari.FancyError);
    } else {
      // Check again on next frame
      requestAnimationFrame(waitForMonogatari);
    }
  };

  // Start checking
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', waitForMonogatari);
  } else {
    waitForMonogatari();
  }
}

/**
 * The path of a file of the game, relative to its index.html when it's
 * inside the game's folder ("js/script.js").
 * @param {string} address
 */
const gameFilePath = (address) => {
  if (typeof address !== 'string' || address === '') {
    return '';
  }

  try {
    const url = new URL(address, document.baseURI);
    const folder = new URL('./', document.baseURI).href;

    if (url.href.indexOf(folder) === 0) {
      return decodeURIComponent(url.href.slice(folder.length));
    }

    return url.href;
  } catch {
    return address;
  }
};

/**
 * Run show with the engine's FancyError, when the engine has loaded.
 * @param {(FancyError: object) => void} show
 */
const whenFancyErrorExists = (show) => {
  if (window.Monogatari?.FancyError) {
    show(window.Monogatari.FancyError);
  }
};

if (typeof window === 'object') {
  window.addEventListener('error', (event) => {
    const { message, lineno, filename } = event;

    // Chrome reports this when a page resizes things too often in one frame.
    // It isn't a mistake in the game.
    if (typeof message === 'string' && message.indexOf('ResizeObserver loop') === 0) {
      return;
    }

    // Opened from its file, the browser hides an error's details from the
    // page: "Script error." and line 0. The console still has them.
    const hidden = message === 'Script error.' || lineno === 0;
    const line = hidden ? HIDDEN_LINE : lineno;

    // While a <script> of the page runs, and for its syntax errors too,
    // document.currentScript is that script, even when the details are hidden.
    const script = document.currentScript;
    const file = gameFilePath(script?.getAttribute('src') || filename);

    if (document.readyState === 'loading' && file !== '') {
      PAGE_ERRORS.push({ file, line: lineno, message });

      // Wait for the page: by then js/main.js has set the debug level, and a
      // level of 0 keeps the dialog away.
      window.addEventListener('DOMContentLoaded', () => {
        whenFancyErrorExists((FancyError) => {
          FancyError.show('debug:page:file_error', {
            file: escapeHtml(file),
            line,
            browserMessage: escapeHtml(message),
            consequence: FILE_CONSEQUENCES[file] || DEFAULT_CONSEQUENCE,
          });
        });
      });

      return;
    }

    const report = () => {
      whenFancyErrorExists((FancyError) => {
        FancyError.show(
          'An Unknown Error Occurred',
          message,
          {
            'File': file === '' ? 'Not given' : escapeHtml(file),
            'Line': line,
            'Help': {
              '_': 'This is most likely a mistake in your script or in your own JavaScript code.',
              '_1': 'Your browser\'s console has more about it. To open it, press Ctrl + Shift + J in Chrome or Edge, or Ctrl + Shift + K in Firefox (Cmd + Option + J or K on a Mac).',
            },
          },
        );
      });
    };

    // An error before the page finished loading waits for it, so the dialog
    // has a page to go in. After that, it shows right away.
    if (document.readyState === 'loading') {
      window.addEventListener('DOMContentLoaded', report);
    } else {
      report();
    }
  });
}
