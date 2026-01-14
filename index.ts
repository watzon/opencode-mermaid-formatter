import type { Plugin, Hooks } from "@opencode-ai/plugin";
import { render } from "mermaid2term";

export const FormatMermaid: Plugin = async () => {
  return {
    "experimental.text.complete": async (
      input: { sessionID: string; messageID: string; partID: string },
      output: { text: string }
    ) => {
      try {
        output.text = formatMermaidDiagrams(output.text);
      } catch (error) {
        output.text =
          output.text +
          "\n\n<!-- mermaid formatting failed: " +
          (error as Error).message +
          " -->";
      }
    },
  } as Hooks;
};

const MERMAID_BLOCK_REGEX = /```mermaid\s*\n([\s\S]*?)```/g;

function formatMermaidDiagrams(text: string): string {
  MERMAID_BLOCK_REGEX.lastIndex = 0;

  let result = text;
  let match: RegExpExecArray | null;
  const matches: Array<{ start: number; end: number; content: string }> = [];

  while ((match = MERMAID_BLOCK_REGEX.exec(text)) !== null) {
    matches.push({
      start: match.index,
      end: match.index + match[0].length,
      content: match[1].trim(),
    });
  }

  for (let i = matches.length - 1; i >= 0; i--) {
    const m = matches[i];
    try {
      const rendered = renderMermaidToAscii(m.content);
      const replacement = "```\n" + rendered + "\n```";
      result =
        result.substring(0, m.start) + replacement + result.substring(m.end);
    } catch (error) {
      const errorComment =
        "\n<!-- mermaid rendering failed: " +
        (error as Error).message +
        " -->\n";
      result =
        result.substring(0, m.end) + errorComment + result.substring(m.end);
    }
  }

  return result;
}

function renderMermaidToAscii(mermaidCode: string): string {
  return render(mermaidCode, {
    charset: "unicode",
  });
}

export default FormatMermaid;
