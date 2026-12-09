import { describe, expect, it, vi } from "vitest";
import { parseCommandLine, runCommand } from "./commands";
import type { CommandContext } from "./types";

function makeContext(overrides: Partial<CommandContext> = {}): CommandContext {
  return {
    mutedRef: { current: false },
    toggleTheme: vi.fn((): "dark" | "light" => "light"),
    setSound: vi.fn(),
    playSketch: vi.fn(),
    openPhotoPicker: vi.fn(),
    leaveTerminal: vi.fn(),
    enterJourney: vi.fn(),
    resumeAvailable: true,
    downloadResume: vi.fn(),
    history: [],
    ...overrides,
  };
}

describe("parseCommandLine", () => {
  it("returns null for empty input", () => {
    expect(parseCommandLine("")).toBeNull();
    expect(parseCommandLine("   ")).toBeNull();
  });

  it("splits a command from its arguments", () => {
    expect(parseCommandLine("echo hello world")).toEqual({
      name: "echo",
      args: ["hello", "world"],
    });
  });

  it("resolves aliases to their canonical command name", () => {
    expect(parseCommandLine("about")?.name).toBe("whoami");
    expect(parseCommandLine("ABOUT")?.name).toBe("whoami");
    expect(parseCommandLine("neo")?.name).toBe("neofetch");
    expect(parseCommandLine("?")?.name).toBe("help");
  });
});

describe("runCommand", () => {
  it("returns help-table output for help", () => {
    const outcome = runCommand("help", makeContext());
    expect(outcome?.notFound).toBe(false);
    expect(Array.isArray(outcome?.nodes)).toBe(true);
    const nodes = outcome!.nodes as unknown[];
    expect(nodes.some((n) => (n as { kind: string }).kind === "help-table")).toBe(true);
  });

  it("flags unknown commands instead of throwing", () => {
    const outcome = runCommand("definitely-not-a-command", makeContext());
    expect(outcome?.notFound).toBe(true);
    expect(outcome?.commandName).toBe("definitely-not-a-command");
  });

  it("returns the clear sentinel for clear", () => {
    const outcome = runCommand("clear", makeContext());
    expect(outcome?.nodes).toBe("clear");
  });

  it("maps cat <file> to the matching section command", () => {
    const outcome = runCommand("cat projects.txt", makeContext());
    const nodes = outcome!.nodes as { kind: string; title?: string }[];
    expect(nodes[0]?.kind).toBe("section");
  });

  it("errors for an unknown file in cat", () => {
    const outcome = runCommand("cat nope.txt", makeContext());
    const nodes = outcome!.nodes as { kind: string; tone?: string }[];
    expect(nodes[0]?.kind).toBe("text");
    expect(nodes[0]?.tone).toBe("err");
  });

  it("calls ctx.toggleTheme for the theme command", () => {
    const ctx = makeContext();
    runCommand("theme", ctx);
    expect(ctx.toggleTheme).toHaveBeenCalledOnce();
  });

  it("toggles sound based on the current muted state when no argument is given", () => {
    const ctx = makeContext({ mutedRef: { current: true } });
    runCommand("sound", ctx);
    expect(ctx.setSound).toHaveBeenCalledWith(true);
  });

  it("recognises the hire-nitin easter egg in sudo", () => {
    const outcome = runCommand("sudo hire nitin", makeContext());
    const nodes = outcome!.nodes as { text: string }[];
    expect(nodes.some((n) => n.text.includes("permission granted"))).toBe(true);
  });

  it("denies sudo for anything else", () => {
    const outcome = runCommand("sudo rm -rf /", makeContext());
    const nodes = outcome!.nodes as { tone?: string }[];
    expect(nodes[0]?.tone).toBe("err");
  });

  it("downloads the resume when it exists", () => {
    const ctx = makeContext({ resumeAvailable: true });
    const outcome = runCommand("resume", ctx);
    expect(ctx.downloadResume).toHaveBeenCalledOnce();
    expect(outcome?.notFound).toBe(false);
  });

  it("explains that the resume is missing instead of linking to a 404", () => {
    const ctx = makeContext({ resumeAvailable: false });
    const outcome = runCommand("resume", ctx);
    expect(ctx.downloadResume).not.toHaveBeenCalled();
    const nodes = outcome!.nodes as { text: string; tone?: string }[];
    expect(nodes[0]?.tone).toBe("err");
    expect(nodes[0]?.text).toMatch(/not available yet/);
  });

  it("shows the phone number in contact output", () => {
    const outcome = runCommand("contact", makeContext());
    const nodes = outcome!.nodes as { text?: string }[];
    expect(nodes.some((n) => n.text?.includes("+91 9971457889"))).toBe(true);
  });
});
