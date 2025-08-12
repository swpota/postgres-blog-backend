const jwt = require('jsonwebtoken')
const router = require('express').Router()
const { User } = require('../models')
const { SECRET } = require('../util/config')

router.post('/', async (request, response, next) => {
  try {
    const { username, password } = request.body

    const user = await User.findOne({
      where: {
        username: username
      }
    })

    // 简化版：所有用户使用相同密码 'secret'
    const passwordCorrect = user && password === 'secret'

    if (!(user && passwordCorrect)) {
      return response.status(401).json({
        error: 'invalid username or password'
      })
    }

    // 检查用户是否被禁用
    if (user.disabled) {
      return response.status(401).json({
        error: 'account disabled, please contact admin'
      })
    }

    const userForToken = {
      username: user.username,
      id: user.id,
    }

    const token = jwt.sign(userForToken, SECRET)

    response.status(200).send({ 
      token, 
      username: user.username, 
      name: user.name,
      admin: user.admin
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router
