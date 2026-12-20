
declare module "turndown-plugin-gfm" {
  import type TurndownService from "turndown";

  export interface GfmOptions {
    /**
     * Enable GitHub Flavored Markdown tables.
     */
    tables?: boolean;

    /**
     * Enable strikethrough formatting.
     */
    strikethrough?: boolean;

    /**
     * Enable task list support.
     */
    taskListItems?: boolean;
  }

  /**
   * Register GitHub Flavored Markdown plugins.
   */
  export function gfm(
    service: TurndownService
  ): void;

  /**
   * Individual GFM plugin functions.
   */
  export function tables(
    service: TurndownService
  ): void;

  export function strikethrough(
    service: TurndownService
  ): void;

  export function taskListItems(
    service: TurndownService
  ): void;

  const turndownPluginGfm: {
    gfm: typeof gfm;
    tables: typeof tables;
    strikethrough: typeof strikethrough;
    taskListItems: typeof taskListItems;
  };

  export default turndownPluginGfm;
}
