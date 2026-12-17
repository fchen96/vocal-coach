// Keep only exception types and code locations. Messages can contain dictated text.
export function scrubEvent(event) {
  const values = event.exception?.values;
  if (!values?.length) return null;
  return {
    event_id: event.event_id,
    timestamp: event.timestamp,
    platform: 'javascript',
    level: 'error',
    exception: {
      values: values.map(({ type, stacktrace }) => ({
        type: /^[a-zA-Z]+Error$/.test(type) ? type : 'Error',
        value: 'Erreur Melody',
        stacktrace: {
          frames: (stacktrace?.frames ?? []).map(({ filename, lineno, colno }) => ({
            filename: filename?.split(/[?#]/)[0].split('/').pop(),
            lineno,
            colno,
          })),
        },
      })),
    },
  };
}

const dsn = import.meta.env?.VITE_SENTRY_DSN;
if (dsn) {
  import('@sentry/browser')
    .then(({ init }) =>
      init({
        dsn,
        sendDefaultPii: false,
        integrations: (defaults) =>
          defaults.filter((item) => !['BrowserSession', 'Breadcrumbs'].includes(item.name)),
        maxBreadcrumbs: 0,
        beforeSend: scrubEvent,
      }),
    )
    .catch(() => console.warn('Suivi des erreurs indisponible.'));
}
