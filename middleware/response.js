module.exports = function responseMiddleware(req, res, next) {
  res.success = function (data, meta) {
    const payload = { success: true, data };
    if (meta && typeof meta === 'object') payload.meta = meta;
    return res.json(payload);
  };

  res.fail = function (status, message, details) {
    const code = typeof status === 'number' ? status : 400;
    const msg = typeof status === 'number' ? message : status;
    const payload = { success: false, error: { message: msg } };
    if (details) payload.error.details = details;
    return res.status(code).json(payload);
  };

  next();
};
