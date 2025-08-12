const router = require('express').Router()
const { Blog, User } = require('../models')
const { tokenExtractor, userExtractor } = require('../util/middleware')
const { Op } = require('sequelize')

// 中间件：查找博客
const blogFinder = async (req, res, next) => {
  try {
    req.blog = await Blog.findByPk(req.params.id, {
      include: {
        model: User,
        attributes: ['name', 'username']
      }
    })
    next()
  } catch (error) {
    next(error)
  }
}

// GET /api/blogs - 获取所有博客（不需要认证）
router.get('/', async (req, res, next) => {
  try {
    const { search } = req.query
    
    let whereCondition = {}
    
    // 搜索功能（标题或作者）
    if (search) {
      whereCondition = {
        [Op.or]: [
          {
            title: {
              [Op.iLike]: `%${search}%`
            }
          },
          {
            author: {
              [Op.iLike]: `%${search}%`
            }
          }
        ]
      }
    }

    const blogs = await Blog.findAll({
      where: whereCondition,
      include: {
        model: User,
        attributes: ['name', 'username']
      },
      order: [['likes', 'DESC']]
    })
    
    res.json(blogs)
  } catch (error) {
    next(error)
  }
})

// GET /api/blogs/:id - 获取单个博客（不需要认证）
router.get('/:id', blogFinder, async (req, res, next) => {
  try {
    if (req.blog) {
      res.json(req.blog)
    } else {
      res.status(404).end()
    }
  } catch (error) {
    next(error)
  }
})

// POST /api/blogs - 添加新博客（需要认证）
router.post('/', tokenExtractor, userExtractor, async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'token missing or invalid' })
    }

    const blog = await Blog.create({
      ...req.body,
      userId: req.user.id
    })
    
    const blogWithUser = await Blog.findByPk(blog.id, {
      include: {
        model: User,
        attributes: ['name', 'username']
      }
    })
    
    res.status(201).json(blogWithUser)
  } catch (error) {
    next(error)
  }
})

// PUT /api/blogs/:id - 更新博客点赞数（不需要认证）
router.put('/:id', blogFinder, async (req, res, next) => {
  try {
    if (req.blog) {
      req.blog.likes = req.body.likes
      await req.blog.save()
      res.json(req.blog)
    } else {
      res.status(404).end()
    }
  } catch (error) {
    next(error)
  }
})

// DELETE /api/blogs/:id - 删除博客（需要认证，只有创建者可以删除）
router.delete('/:id', tokenExtractor, userExtractor, blogFinder, async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'token missing or invalid' })
    }

    if (!req.blog) {
      return res.status(404).json({ error: 'blog not found' })
    }

    if (req.blog.userId !== req.user.id) {
      return res.status(403).json({ error: 'only the creator can delete this blog' })
    }

    await req.blog.destroy()
    res.status(204).end()
  } catch (error) {
    next(error)
  }
})

module.exports = router
