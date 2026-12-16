/**
 * A client for AnkiConnect, the Anki add-on that lets other programs use
 * Anki: https://foosoft.net/projects/anki-connect/. The browser calls it
 * directly, because only the user's machine can reach their Anki.
 */

const VERSION = 6;

/** The decks, and the note types with their fields, of the user's Anki. */
export interface AnkiCollection {
  deckNames: string[];
  noteTypes: Record<string, string[]>;
}

export interface AnkiAction {
  action: string;
  params?: Record<string, unknown>;
}

interface ActionResult<T = unknown> {
  result: T;
  error: string | null;
}

export class AnkiConnectError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AnkiConnectError";
  }
}

async function invoke<T>(url: string, { action, params }: AnkiAction) {
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      body: JSON.stringify({ action, version: VERSION, params }),
    });
  } catch {
    throw new AnkiConnectError(
      `Can't reach AnkiConnect at ${url}. Check that Anki is running with ` +
        `the AnkiConnect add-on, and that "${window.location.origin}" is ` +
        `in AnkiConnect's webCorsOriginList.`
    );
  }
  if (!response.ok) {
    throw new AnkiConnectError(
      `AnkiConnect at ${url} answered ${response.status}.`
    );
  }
  const body = (await response.json()) as ActionResult<T>;
  if (body.error) throw new AnkiConnectError(body.error);
  return body.result;
}

/**
 * Runs the actions; each result has its own error. Actions without a version
 * would answer their bare result, or a {result, error} on an error.
 */
function multi(url: string, actions: AnkiAction[]) {
  return invoke<ActionResult[]>(url, {
    action: "multi",
    params: { actions: actions.map((a) => ({ ...a, version: VERSION })) },
  });
}

function resultOf<T>({ result, error }: ActionResult, action: string): T {
  if (error) throw new AnkiConnectError(`${action}: ${error}`);
  return result as T;
}

export async function getCollection(url: string): Promise<AnkiCollection> {
  const [decks, models] = await multi(url, [
    { action: "deckNames" },
    { action: "modelNames" },
  ]);
  const deckNames = resultOf<string[]>(decks, "deckNames");
  const modelNames = resultOf<string[]>(models, "modelNames");
  const fields = await multi(
    url,
    modelNames.map((modelName) => ({
      action: "modelFieldNames",
      params: { modelName },
    }))
  );
  return {
    deckNames,
    noteTypes: Object.fromEntries(
      modelNames.map((name, i) => [
        name,
        resultOf<string[]>(fields[i], "modelFieldNames"),
      ])
    ),
  };
}

/**
 * Runs a "multi" action from Lute, which stores the note's media and then
 * adds the note. Returns why the note wasn't added, or null.
 */
export async function addNote(url: string, action: Record<string, unknown>) {
  const params = action.params as { actions?: AnkiAction[] } | undefined;
  const actions = params?.actions ?? [];
  const results = await multi(url, actions);
  const failed = results.find((r) => r.error);
  return failed?.error ?? null;
}
