// Constructor de respuestas de error estandarizadas según RFC 9457 (Problem Details)
export function buildProblemDetails({
  status,
  title,
  detail,
  typeSlug = 'error-dominio',
  instance = '/',
  correlationId,
  extra = {}
}) {
  return {
    type: `https://coupage.local/problemas/${typeSlug}`,
    title,
    status,
    detail,
    instance,
    error: title,
    message: detail,
    correlationId,
    ...extra
  };
}

// Envía una respuesta HTTP con Content-Type application/problem+json
export function sendProblemResponse(res, problem) {
  return res
    .status(problem.status)
    .type('application/problem+json')
    .json(buildProblemDetails(problem));
}

