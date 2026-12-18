import { notifications } from "@mantine/notifications";
import type { FieldValues, Path, UseFormReturn } from "react-hook-form";
import { getErrorMessage, isApiError } from "#api/errors";
import { errorMessage } from "#resources/notifications";

const BODY_FIELD_LOCATIONS = ["json", "form"];

/**
 * Show an error from saving a form: the api's errors for body fields go on
 * the form's fields, anything else in a notification. For mutations with
 * `errorNotification: false`.
 */
export function showFormError<T extends FieldValues>(
  error: unknown,
  form: Pick<UseFormReturn<T>, "setError" | "getValues">
) {
  const values = form.getValues();
  const apiErrors = isApiError(error) ? error.errors : [];
  const fieldErrors = apiErrors.filter(
    ({ field, location }) =>
      BODY_FIELD_LOCATIONS.includes(location) &&
      field &&
      field.split(".")[0] in values
  );
  if (fieldErrors.length === 0 || fieldErrors.length < apiErrors.length) {
    notifications.show(errorMessage(getErrorMessage(error)));
  }
  fieldErrors.forEach(({ field, message }, i) =>
    form.setError(
      field as Path<T>,
      { type: "server", message },
      { shouldFocus: i === 0 }
    )
  );
}
