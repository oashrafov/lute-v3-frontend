import type { components } from "./schema";

export type Problem = components["schemas"]["Problem"];
export type ProblemError = components["schemas"]["ProblemError"];

/**
 * A non-2xx response from the api, which answers errors with RFC 9457 problem
 * details. openapi-typesafe-react-query types query and mutation errors as
 * `Problem` (or an `Error`), so ApiError has all of its fields. They have defaults when something else
 * answered, such as the dev proxy when Lute isn't running.
 */
export class ApiError extends Error implements Problem {
  readonly type: string;
  readonly title: string;
  readonly status: number;
  readonly detail: string | null;
  /** Invalid request fields, from a 400 or 422. */
  readonly errors: ProblemError[];

  constructor(status: number, problem: Problem | null, statusText = "") {
    super(
      problem ? problemMessage(problem) : statusMessage(status, statusText)
    );
    this.name = "ApiError";
    this.type = problem?.type ?? "about:blank";
    this.title = problem?.title ?? statusText;
    this.status = status;
    this.detail = problem?.detail ?? null;
    this.errors = problem?.errors ?? [];
  }

  static async fromResponse(response: Response) {
    return new ApiError(
      response.status,
      await readProblem(response),
      response.statusText
    );
  }
}

export function isApiError(error: unknown, status?: number): error is ApiError {
  return (
    error instanceof ApiError &&
    (status === undefined || error.status === status)
  );
}

/** A message for an error of any kind that is fit to show to the user. */
export function getErrorMessage(error: unknown) {
  if (error instanceof ApiError) return error.message;
  // fetch() rejects with a TypeError when the request can't be sent at all.
  if (error instanceof TypeError) return "Can't reach the Lute server.";
  if (error instanceof Error && error.message) return error.message;
  return "Something went wrong.";
}

async function readProblem(response: Response): Promise<Problem | null> {
  const contentType = response.headers.get("Content-Type") ?? "";
  if (!contentType.includes("json")) return null;

  try {
    const body: unknown = await response.json();
    return isProblem(body) ? body : null;
  } catch {
    return null;
  }
}

function isProblem(body: unknown): body is Problem {
  return (
    typeof body === "object" &&
    body !== null &&
    typeof (body as Problem).status === "number" &&
    typeof (body as Problem).title === "string" &&
    Array.isArray((body as Problem).errors)
  );
}

function problemMessage(problem: Problem) {
  if (problem.detail) return problem.detail;
  if (problem.errors.length > 0) {
    return problem.errors
      .map(({ field, message }) => (field ? `${field}: ${message}` : message))
      .join("\n");
  }
  return problem.title;
}

function statusMessage(status: number, statusText: string) {
  if ([502, 503, 504].includes(status)) return "Can't reach the Lute server.";
  return `Request failed (${[status, statusText].join(" ").trim()}).`;
}
