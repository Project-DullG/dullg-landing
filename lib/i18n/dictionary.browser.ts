// Starts empty. <EnglishDictionary> fills it before any English client component hydrates.
export const messages: Record<string, string> = {};

let loading: Promise<void> | undefined;
export function loadMessages(): Promise<void> {
  loading ??= import("./dictionary.ts").then(
    (full) => void Object.assign(messages, full.messages),
    // Keep the server-rendered page usable when this one file cannot be fetched.
    () => undefined,
  );
  return loading;
}
