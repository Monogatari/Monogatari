import type { ErrorContext, ErrorTemplate, FancyErrorProps, QueuedError } from './types';
/**
 * FancyError provides a visual error display for development environments.
 * It shows detailed error information in a modal overlay with syntax highlighting.
 */
export declare class FancyError {
    static queue: QueuedError[];
    static registry: Map<string, ErrorTemplate>;
    private static waitingForPage;
    /**
     * Escape HTML entities to prevent XSS
     */
    private static escapeHtml;
    /**
     * Turn text that may already have its HTML escaped (&lt;b&gt;) back into
     * the text itself (<b>), so escaping it again shows it once.
     */
    private static unescapeHtml;
    /**
     * Text from an error's context, as HTML that shows it as written. A code
     * block keeps its element, so the dialog can highlight it, and its text is
     * escaped. Callers may pass text already escaped or not: both show the same.
     */
    private static safeText;
    /**
     * A value from an error's context, as the HTML a template shows it with:
     * text as written (a statement with a player's name in it can't add
     * markup to the dialog), and anything else as formatValue () shows it.
     */
    private static contextHtml;
    /**
     * Whether a value is, or holds, elements of the page. Those are shown as
     * their markup instead of as text.
     */
    private static containsElements;
    /**
     * Turn a value into the HTML the dialog shows: elements as their markup,
     * lists separated by commas, functions and classes by their name, and
     * undefined or null as "(none)". Text is inserted as it is: the templates'
     * own text is markup (a link, a code example). Values from an error's
     * context go through contextHtml () first.
     */
    private static formatValue;
    /**
     * Generate the modal HTML for an error
     */
    private static generateModalHtml;
    /**
     * Attach click handler to dismiss an error modal
     */
    private static attachDismissHandler;
    /**
     * Register an error template by ID.
     * IDs follow the convention: type:identifier:error_id (snake_case)
     * Examples:
     *   - action:jump:label_not_found
     *   - component:language_selection_screen:metadata_not_found
     *   - engine:translation:key_not_found
     */
    static register(id: string, template: ErrorTemplate): void;
    /**
     * Interpolate placeholders in a string with context values.
     * Placeholders use the format: {{key}}
     */
    private static interpolate;
    /**
     * Deep interpolate an object, replacing all string placeholders with context values.
     */
    private static interpolateProps;
    /**
     * Whether the browser reported an error in one of the game's files while
     * the page loaded. The debug module keeps those errors and shows them.
     */
    static pageHadErrors(): boolean;
    /**
     * Show the oldest error waiting in the queue, if there is one. show () only
     * queues errors that should be seen (the debug module is loaded and the
     * level is above 0), so nothing else is checked here.
     */
    static pop(): void;
    /**
     * Show an error by registered ID with context, or with explicit title/message/props.
     *
     * Usage with registered error ID:
     *   FancyError.show('action:jump:label_not_found', { label: 'my_label', step: 5 });
     *
     * Usage with explicit parameters (legacy):
     *   FancyError.show('Error Title', 'Error message', { prop: 'value' });
     */
    static show(idOrTitle: string, contextOrMessage?: ErrorContext | string, propsArg?: FancyErrorProps): void;
    /**
     * Whether a prop is a section of its own (like Help), shown under a heading
     * after the details.
     */
    private static isSection;
    /**
     * Render one detail: its name in bold, then its value.
     */
    private static renderDetail;
    static render(props?: FancyErrorProps): string;
}
//# sourceMappingURL=FancyError.d.ts.map