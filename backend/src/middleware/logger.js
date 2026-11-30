import colors from 'colors'

const methodColors = {
  GET: colors.blue,
  POST: colors.green,
  PUT: colors.yellow,
  PATCH: colors.cyan,
  DELETE: colors.red,
}

export default function logger(req, res, next) {
  const color = methodColors[req.method]
  const method = color ? color(req.method) : req.method
  console.log(`${method} ${req.originalUrl}`)
  next()
}
