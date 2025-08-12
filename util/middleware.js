const jwt = require('jsonwebtoken')
const { SECRET } = require('./config')
const { User } = require('../models')

const tokenExtractor = (request, response, next) => {
  const authorization = request.get('authorization')
  if (authorization && authorization.startsWith('Bearer ')) {
    try {
      request.decodedToken = jwt.verify(authorization.replace('Bearer ', ''), SECRET)
    } catch {
      return response.status(401).json({ error: 'token invalid' })
    }
  } else {
    return response.status(401).json({ error: 'token missing' })
  }
  next()
}

const userExtractor = async (request, response, next) => {
  try {
    if (request.decodedToken) {
      request.user = await User.findByPk(request.decodedToken.id)
    }
    next()
  } catch (error) {
    next(error)
  }
}

const isAdmin = async (req, res, next) => {
  const user = await User.findByPk(req.decodedToken.id)
  if (!user || !user.admin) {
    return res.status(401).json({ error: 'operation not allowed' })
  }
  next()
}

module.exports = {
  tokenExtractor,
  userExtractor,
  isAdmin
}
