import { Tool } from "../..";
import { BUILT_IN_GROUP_NAME, BuiltInToolNames } from "../builtIn";

const CONTENT_ARG_DESC =
  "The full desired contents of the memory file, as a markdown bullet list. This OVERWRITES the existing file, so first read it (with read_file at ~/.continue/rules/memory.md) if you want to keep existing facts alongside a new one.";

export const updateMemoryTool: Tool = {
  type: "function",
  displayTitle: "Update Memory",
  wouldLikeTo: "update your memory",
  isCurrently: "updating your memory",
  hasAlready: "updated your memory",
  readonly: false,
  isInstant: true,
  group: BUILT_IN_GROUP_NAME,
  function: {
    name: BuiltInToolNames.UpdateMemory,
    description:
      "Saves durable facts and preferences about the user, their environment, or how they like to work, so they are remembered in future conversations across ALL projects (not just this one). Use this when the user states a lasting preference, corrects a mistaken assumption, or shares context that would be useful to recall later - not for one-off task details. The memory is a single markdown file that is always included in your context, so keep it concise.",
    parameters: {
      type: "object",
      required: ["content"],
      properties: {
        content: {
          type: "string",
          description: CONTENT_ARG_DESC,
        },
      },
    },
  },
  defaultToolPolicy: "allowedWithPermission",
  toolCallIcon: "PencilIcon",
};
