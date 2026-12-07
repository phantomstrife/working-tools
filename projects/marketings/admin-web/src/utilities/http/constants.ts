export const CORS_HEADERS: Record<string, string> = {
   'Access-Control-Allow-Origin': '*',
   'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
   'Access-Control-Allow-Headers': 'Authorization, Content-Type',
};

export const ERROR_STATUS: Record<string, number> = {
   'services.account.unauthenticated': 401,
   'services.account.access_denied': 403,
   'services.account.deactivated': 403,
   'services.account.not_found': 404,
   'services.task_attachment.task_not_found': 404,
   'services.task_attachment.not_found': 404,
   'services.task_attachment.access_denied': 403,
   'services.task_attachment.file_too_large': 413,
   'services.task_attachment.unsupported_file_type': 415,
};
