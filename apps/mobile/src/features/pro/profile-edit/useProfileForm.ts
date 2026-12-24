import { useState } from 'react';
import type { z } from 'zod';
import { useErrorText } from '@/i18n/useErrorText';
import { errorsOf } from './formErrors';

/** Un formulaire du profil : ses valeurs, et ses erreurs, montrées après le premier envoi. */
export function useProfileForm<Values extends object>(
  schema: z.ZodType<unknown, Values>,
  initial: () => Values,
) {
  const { fieldError } = useErrorText();
  const [values, setValues] = useState(initial);
  const [submitted, setSubmitted] = useState(false);
  const errors = submitted ? errorsOf(schema, values) : {};
  return {
    fields: {
      values,
      set: (patch: Partial<Values>) => setValues((v) => ({ ...v, ...patch })),
      error: (field: keyof Values & string) => fieldError(errors[field]),
    },
    /** Appelle `onValid` si tout est bon ; sinon, montre les erreurs. */
    submit: (onValid: (values: Values) => void) => {
      setSubmitted(true);
      if (schema.safeParse(values).success) onValid(values);
    },
  };
}
