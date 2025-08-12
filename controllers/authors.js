const router = require('express').Router()
const { sequelize } = require('../util/db')

// GET /api/authors - 获取作者统计信息（任务 13.16）
router.get('/', async (req, res, next) => {
  try {
    const [results] = await sequelize.query(`
      SELECT 
        author,
        COUNT(*)::text as articles,
        SUM(likes)::text as likes
      FROM blogs 
      WHERE author IS NOT NULL 
      GROUP BY author 
      ORDER BY SUM(likes) DESC
    `)
    
    res.json(results)
  } catch (error) {
    console.error('Authors route error:', error.message)
    next(error)
  }
})

module.exports = router
