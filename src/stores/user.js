import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  const userInfo = ref(null)
  const isLoggedIn = ref(false)

  const login = (userData) => {
    userInfo.value = userData
    isLoggedIn.value = true
    localStorage.setItem('userInfo', JSON.stringify(userData))
  }

  const register = (userData) => {
    const users = JSON.parse(localStorage.getItem('users') || '[]')
    const existingUser = users.find(u => u.username === userData.username)
    if (existingUser) {
      return { success: false, message: '用户名已存在' }
    }
    if (userData.phone) {
      const existingPhone = users.find(u => u.phone === userData.phone)
      if (existingPhone) {
        return { success: false, message: '手机号已被注册' }
      }
    }
    users.push(userData)
    localStorage.setItem('users', JSON.stringify(users))
    return { success: true, message: '注册成功' }
  }

  const validateLogin = (username, password) => {
    const users = JSON.parse(localStorage.getItem('users') || '[]')
    const user = users.find(u => 
      (u.username === username || u.phone === username) && u.password === password
    )
    if (user) {
      login({ username: user.username, email: user.email, phone: user.phone })
      return { success: true, message: '登录成功' }
    }
    return { success: false, message: '用户名或密码错误' }
  }

  const findUserByPhone = (phone) => {
    const users = JSON.parse(localStorage.getItem('users') || '[]')
    return users.find(u => u.phone === phone)
  }

  const updatePassword = (phone, newPassword) => {
    const users = JSON.parse(localStorage.getItem('users') || '[]')
    const userIndex = users.findIndex(u => u.phone === phone)
    if (userIndex !== -1) {
      users[userIndex].password = newPassword
      localStorage.setItem('users', JSON.stringify(users))
      return { success: true, message: '密码修改成功' }
    }
    return { success: false, message: '用户不存在' }
  }

  const logout = () => {
    userInfo.value = null
    isLoggedIn.value = false
    localStorage.removeItem('userInfo')
  }

  const checkLoginStatus = () => {
    const savedUserInfo = localStorage.getItem('userInfo')
    if (savedUserInfo) {
      userInfo.value = JSON.parse(savedUserInfo)
      isLoggedIn.value = true
    }
  }

  return {
    userInfo,
    isLoggedIn,
    login,
    register,
    validateLogin,
    findUserByPhone,
    updatePassword,
    logout,
    checkLoginStatus
  }
})