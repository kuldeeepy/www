// WebMCP — publishes the same tool list the ⌘K palette uses, so an agent gets
// a typed interface instead of having to read the rendered DOM.
//
// Chrome 151+ behind chrome://flags#enable-webmcp-testing. Everywhere else
// document.modelContext is undefined and this is a no-op, so it costs nothing
// to ship. The API lives on `document`, not `navigator` — it moved in the
// May 2026 draft, on the reasoning that tools belong to a page.
//
// Two things the docs don't mention, found by probing:
//   - executeTool(tool, args) wants args as a JSON *string*; an object throws
//   - the value returned to the agent comes back serialised
import type { InputSchema, Tool, ToolArgs } from "../tools";

type ModelContextTool = {
  name: string;
  title: string;
  description: string;
  inputSchema: InputSchema;
  execute: (args?: ToolArgs) => Promise<{ content: { type: "text"; text: string }[] }>;
};

declare global {
  interface Document {
    modelContext?: { registerTool: (tool: ModelContextTool) => unknown };
  }
}

// This build has registerTool but no unregisterTool, and StrictMode mounts
// twice in dev, so guard at module scope rather than per-effect.
let registered = false;

export async function registerWebMcpTools(tools: Tool[]) {
  const context = document.modelContext;
  if (!context || registered) return;
  registered = true;

  await Promise.all(
    tools.map(({ name, title, description, inputSchema, run }) =>
      context.registerTool({
        name,
        title,
        description,
        inputSchema,
        execute: async (args = {}) => ({
          content: [{ type: "text", text: await run(args) }],
        }),
      }),
    ),
  );
}
