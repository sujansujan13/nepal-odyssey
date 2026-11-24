import { Node, mergeAttributes } from "@tiptap/core";

export type CalloutType = "note" | "tip" | "warning" | "info";

export interface CalloutOptions {
  HTMLAttributes: Record<string, any>;
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    callout: {
      /**
       * Set a callout block
       */
      setCallout: (attributes?: { type?: CalloutType }) => ReturnType;
      /**
       * Toggle a callout block
       */
      toggleCallout: (attributes?: { type?: CalloutType }) => ReturnType;
      /**
       * Unset a callout block
       */
      unsetCallout: () => ReturnType;
    };
  }
}

export const Callout = Node.create<CalloutOptions>({
  name: "callout",

  group: "block",

  content: "block+",

  defining: true,

  addOptions() {
    return {
      HTMLAttributes: {},
    };
  },

  addAttributes() {
    return {
      type: {
        default: "note",
        parseHTML: (element) => element.getAttribute("data-callout-type") || "note",
        renderHTML: (attributes) => ({
          "data-callout-type": attributes.type,
        }),
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: "aside[data-callout-type]",
        getAttrs: (dom) => {
          if (typeof dom === "string") return false;
          return {
            type: (dom as HTMLElement).getAttribute("data-callout-type") || "note",
          };
        },
      },
      {
        tag: "aside.callout-note",
        getAttrs: (dom) => {
          if (typeof dom === "string") return false;
          return {
            type: (dom as HTMLElement).getAttribute("data-callout-type") || "note",
          };
        },
      },
      {
        tag: "div.callout-note",
        getAttrs: (dom) => {
          if (typeof dom === "string") return false;
          return {
            type: (dom as HTMLElement).getAttribute("data-callout-type") || "note",
          };
        },
      },
    ];
  },

  renderHTML({ node, HTMLAttributes }) {
    const type = (node?.attrs?.type as CalloutType) || "note";

    const colorConfig: Record<CalloutType, { border: string; bg: string; classes: string }> = {
      note: {
        border: "#f59e0b",
        bg: "rgba(245, 158, 11, 0.08)",
        classes:
          "callout-note callout-amber border-amber-500/40 border-l-amber-500 bg-amber-500/10 dark:bg-amber-500/15",
      },
      tip: {
        border: "#10b981",
        bg: "rgba(16, 185, 129, 0.08)",
        classes:
          "callout-note callout-emerald border-emerald-500/40 border-l-emerald-500 bg-emerald-500/10 dark:bg-emerald-500/15",
      },
      warning: {
        border: "#f43f5e",
        bg: "rgba(244, 63, 94, 0.08)",
        classes:
          "callout-note callout-rose border-rose-500/40 border-l-rose-500 bg-rose-500/10 dark:bg-rose-500/15",
      },
      info: {
        border: "#0284c7",
        bg: "rgba(2, 132, 199, 0.08)",
        classes:
          "callout-note callout-sky border-sky-500/40 border-l-sky-500 bg-sky-500/10 dark:bg-sky-500/15",
      },
    };

    const config = colorConfig[type] || colorConfig.note;

    return [
      "aside",
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
        class: `callout-note relative my-4 rounded-xl border border-l-4 p-4 shadow-xs text-zinc-900 dark:text-zinc-100 ${config.classes}`,
        style: `border-left: 4px solid ${config.border}; background-color: ${config.bg}; border-radius: 0.75rem; padding: 1rem 1.25rem; margin: 1.25rem 0; display: block; border-style: solid; border-width: 1px 1px 1px 4px;`,
        "data-callout-type": type,
      }),
      0,
    ];
  },

  addCommands() {
    return {
      setCallout:
        (attributes) =>
        ({ commands }) => {
          return commands.wrapIn(this.name, attributes);
        },
      toggleCallout:
        (attributes) =>
        ({ commands }) => {
          return commands.toggleWrap(this.name, attributes);
        },
      unsetCallout:
        () =>
        ({ commands }) => {
          return commands.lift(this.name);
        },
    };
  },

  addKeyboardShortcuts() {
    return {
      "Mod-Shift-c": () => this.editor.commands.toggleCallout(),
    };
  },
});
