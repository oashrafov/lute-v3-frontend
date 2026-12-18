import createFetchClient, {
  createFinalURL,
  createQuerySerializer,
  defaultPathSerializer,
  type Middleware,
} from "openapi-typesafe-fetch";
import createClient from "openapi-typesafe-react-query";
import type { paths } from "./schema";
import { API_BASE_PATH } from "./apiVersion.gen";
import { ApiError } from "./errors";

/** The api is same-origin: the Vite dev server and nginx proxy /api to Lute. */
const BASE_URL = API_BASE_PATH;

/** Every non-2xx response becomes an ApiError, so callers never check `error`. */
const throwOnError: Middleware = {
  async onResponse({ response }) {
    if (!response.ok) throw await ApiError.fromResponse(response);
  },
};

export const fetchClient = createFetchClient<paths>({ baseUrl: BASE_URL });
fetchClient.use(throwOnError);

/**
 * Typed mutation hooks. Queries are defined in each feature's `api/queries.ts`,
 * with keys from its query key factory.
 */
export const $api = createClient(fetchClient);

type GetPath = {
  [P in keyof paths]: paths[P]["get"] extends undefined ? never : P;
}[keyof paths];

/**
 * The data of a `fetchClient` request. Error responses have already thrown, so
 * there is no `error` to check.
 */
export async function unwrap<T>(request: Promise<{ data?: T }>) {
  const { data } = await request;
  return data as T;
}

/**
 * `bodySerializer` for the multipart (file upload) endpoints. Arrays become
 * repeated fields, and null or undefined fields are left out.
 */
export function multipart(body: Record<string, unknown>) {
  const formData = new FormData();
  for (const [name, value] of Object.entries(body)) {
    for (const item of Array.isArray(value) ? value : [value]) {
      if (item === undefined || item === null) continue;
      formData.append(name, item instanceof Blob ? item : String(item));
    }
  }
  return formData;
}

type GetParams<P extends GetPath> = Pick<
  NonNullable<paths[P]["get"]>["parameters"],
  "path" | "query"
>;

/** The URL of a GET endpoint, for links, downloads and media elements. */
export function apiUrl<P extends GetPath>(path: P, params?: GetParams<P>) {
  return createFinalURL(path, {
    baseUrl: BASE_URL,
    params: (params ?? {}) as Parameters<typeof createFinalURL>[1]["params"],
    querySerializer: createQuerySerializer(),
    pathSerializer: defaultPathSerializer,
  });
}
