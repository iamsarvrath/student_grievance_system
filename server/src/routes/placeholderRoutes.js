import { Router } from 'express'

export function createPlaceholderRouter(resourceName) {
  const router = Router()

  router.use((request, response) => {
    response.status(501).json({
      success: false,
      message: `${resourceName} endpoints are reserved for a later project level.`,
    })
  })

  return router
}
