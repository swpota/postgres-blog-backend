const router = require('express').Router()
const { User, Blog } = require('../models')
const { tokenExtractor, isAdmin } = require('../util/middleware')

// 中间件：通过用户名查找用户
const userFinder = async (req, res, next) => {
  try {
    req.user = await User.findOne({ 
      where: { username: req.params.username },
      include: {
        model: Blog,
        attributes: ['id', 'title', 'author', 'url', 'likes', 'year']
      }
    })
    next()
  } catch (error) {
    next(error)
  }
}

// GET /api/users - 获取所有用户及其博客
router.get('/', async (req, res, next) => {
  try {
    const users = await User.findAll({
      include: {
        model: Blog,
        attributes: ['id', 'title', 'author', 'url', 'likes', 'year']
      }
    })
    res.json(users)
  } catch (error) {
    next(error)
  }
})

// POST /api/users - 创建新用户
router.post('/', async (req, res, next) => {
  try {
    const user = await User.create(req.body)
    res.status(201).json(user)
  } catch (error) {
    next(error)
  }
})

// PUT /api/users/:username - 管理员禁用/启用用户
router.put('/:username', tokenExtractor, isAdmin, userFinder, async (req, res, next) => {
  try {
    if (req.user) {
      req.user.disabled = req.body.disabled
      await req.user.save()
      res.json(req.user)
    } else {
      res.status(404).json({ error: 'User not found' })
    }
  } catch (error) {
    next(error)
  }
})

module.exports = router
