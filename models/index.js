const Blog = require('./blog')
const User = require('./user')

// 定义关联关系
User.hasMany(Blog)
Blog.belongsTo(User)

//User.sync()
//Blog.sync()

module.exports = {
  Blog,
  User
}
