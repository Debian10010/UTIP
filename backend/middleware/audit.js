import AuditLog from '../models/AuditLog.js'

export function auditAction(actionName, moduleName) {
  return async (req, res, next) => {
    // Execute the request first
    const originalSend = res.send
    res.send = function (body) {
      res.send = originalSend
      const response = originalSend.apply(res, arguments)

      // Async audit log
      try {
        const userId = req.user?._id
        const username = req.user?.username || 'sistema.auto'
        const userRole = req.user?.role || 'anónimo'
        const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1'
        const status = res.statusCode < 400 ? 'SUCESSO' : res.statusCode < 500 ? 'AVISO' : 'ERRO'

        AuditLog.create({
          userId,
          username,
          userRole,
          action: actionName,
          module: moduleName,
          targetId: req.params.id || req.body?.code || req.body?.id,
          details: {
            method: req.method,
            path: req.originalUrl,
            statusCode: res.statusCode,
          },
          ipAddress,
          status,
        }).catch((err) => console.warn('Falha silenciosa ao registar auditoria:', err.message))
      } catch (err) {
        // non-blocking
      }

      return response
    }
    next()
  }
}
