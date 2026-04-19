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
    users.push(userData)
    localStorage.setItem('users', JSON.stringify(users))
    return { success: true, message: '注册成功' }
  }

  const validateLogin = (username, password) => {
    const users = JSON.parse(localStorage.getItem('users') || '[]')
    const user = users.find(u => u.username === username && u.password === password)
    if (user) {
      login({ username: user.username, email: user.email })
      return { success: true, message: '登录成功' }
    }
    return { success: false, message: '用户名或密码错误' }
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
    logout,
    checkLoginStatus
  }
})