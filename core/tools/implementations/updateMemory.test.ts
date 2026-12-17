import { parseMarkdownRule } from "@continuedev/config-yaml";
import { jest } from "@jest/globals";
import { updateMemoryImpl } from "./updateMemory";

const mockIde = {
  writeFile: jest
    .fn<(path: string, content: string) => Promise<void>>()
    .mockResolvedValue(undefined),
};

const mockExtras = {
  ide: mockIde,
};

beforeEach(() => {
  jest.clearAllMocks();
});

test("updateMemoryImpl should write the global memory file with alwaysApply frontmatter", async () => {
  const args = {
    content: "- The user prefers tabs over spaces",
  };

  await updateMemoryImpl(args, mockExtras as any);

  const [fileUri, fileContent] = mockIde.writeFile.mock.calls[0] as [
    string,
    string,
  ];

  expect(fileUri.replace(/\\/g, "/")).toMatch(/rules\/memory\.md$/);

  const { frontmatter, markdown } = parseMarkdownRule(fileContent);

  expect(frontmatter).toEqual({ alwaysApply: true });
  expect(markdown).toContain("The user prefers tabs over spaces");
});

test("updateMemoryImpl should overwrite previous contents rather than append", async () => {
  await updateMemoryImpl({ content: "- First fact" }, mockExtras as any);
  await updateMemoryImpl(
    { content: "- First fact\n- Second fact" },
    mockExtras as any,
  );

  expect(mockIde.writeFile.mock.calls.length).toBe(2);

  const secondCallContent = mockIde.writeFile.mock.calls[1][1] as string;
  const { markdown } = parseMarkdownRule(secondCallContent);

  expect(markdown).toContain("First fact");
  expect(markdown).toContain("Second fact");
});
