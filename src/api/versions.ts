import { API_VERSION } from "./apiVersion.gen";
import { ApiError } from "./errors";

/**
 * `GET /api/versions`: Lute's version and the api majors it serves. It's
 * outside every major, so it isn't in the OpenAPI document; its shape never
 * changes incompatibly (docs/api.md in lute-v3).
 */
export interface ApiVersions {
  lute: string;
  apis: ServedApi[];
}

export interface ServedApi {
  major: number;
  version: string;
  basePath: string;
  openapi: string;
  deprecated: boolean;
  /** When the major will be removed (ISO 8601), if it will be. */
  sunset: string | null;
}

export type ApiCompatibility =
  /** No `/api/versions`: a Lute from before the api, or not Lute at all. */
  | { status: "noApi" }
  | { status: "incompatible"; versions: ApiVersions }
  /** Same major, older minor: some of what the app uses may be missing. */
  | { status: "older"; versions: ApiVersions; served: ServedApi }
  | { status: "ok"; versions: ApiVersions; served: ServedApi };

/** The versions Lute serves, or null if it serves no api. */
export async function fetchVersions(
  signal?: AbortSignal
): Promise<ApiVersions | null> {
  const response = await fetch("/api/versions", { signal });
  if (response.status === 404) return null;
  if (!response.ok) throw await ApiError.fromResponse(response);
  // Something other than Lute (e.g. a proxy that isn't set up) may answer
  // with the app's own index.html.
  const contentType = response.headers.get("Content-Type") ?? "";
  if (!contentType.includes("json")) return null;
  return response.json();
}

function majorMinor(version: string) {
  const [major = NaN, minor = NaN] = version.split(".").map(Number);
  return { major, minor };
}

/**
 * Semver: Lute must serve the app's major, at the app's minor or newer. A
 * newer minor only adds things, which the app ignores.
 */
export function checkCompatibility(
  versions: ApiVersions | null,
  builtFor = API_VERSION
): ApiCompatibility {
  if (!versions) return { status: "noApi" };
  const wanted = majorMinor(builtFor);
  const served = versions.apis.find((api) => api.major === wanted.major);
  if (!served) return { status: "incompatible", versions };
  const { minor } = majorMinor(served.version);
  return minor < wanted.minor
    ? { status: "older", versions, served }
    : { status: "ok", versions, served };
}

/** "1.4.0" -> "1.4" */
export function shortVersion(version: string) {
  return version.split(".").slice(0, 2).join(".");
}

export class IncompatibleApiError extends Error {
  readonly compatibility: Extract<
    ApiCompatibility,
    { status: "noApi" | "incompatible" }
  >;

  constructor(compatibility: IncompatibleApiError["compatibility"]) {
    super(
      `Lute's api isn't compatible with this app (${compatibility.status})`
    );
    this.name = "IncompatibleApiError";
    this.compatibility = compatibility;
  }
}
