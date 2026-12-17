import { createRuleMarkdown } from "@continuedev/config-yaml";
import { ToolImpl } from ".";
import { localPathToUri } from "../../util/pathToUri";
import { getMemoryFilePath } from "../../util/paths";
import { getStringArg } from "../parseArgs";

export const updateMemoryImpl: ToolImpl = async (args, extras) => {
  const content = getStringArg(args, "content");

  const fileContent = createRuleMarkdown("Memory", content, {
    alwaysApply: true,
  });

  const memoryFileUri = localPathToUri(getMemoryFilePath());

  await extras.ide.writeFile(memoryFileUri, fileContent);

  return [
    {
      name: "Memory",
      description: "Saved to memory",
      uri: {
        type: "file",
        value: memoryFileUri,
      },
      content: "Memory updated successfully",
    },
  ];
};
