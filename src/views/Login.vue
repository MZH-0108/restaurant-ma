<template>
  <div class="login-container">
    <div class="bg-decoration">
      <div class="decoration-item item-1"></div>
      <div class="decoration-item item-2"></div>
      <div class="decoration-item item-3"></div>
      <div class="decoration-item item-4"></div>
      <div class="floating-icon icon-1">🍜</div>
      <div class="floating-icon icon-2">🍔</div>
      <div class="floating-icon icon-3">🍱</div>
      <div class="floating-icon icon-4">🥗</div>
    </div>
    
    <div class="login-card">
      <div class="login-header">
        <div class="logo-wrapper">
          <span class="logo-icon">🍽️</span>
        </div>
        <h1 class="title">美味订餐</h1>
        <p class="subtitle">发现美食，享受生活</p>
      </div>
      
      <div class="login-tabs">
        <div 
          class="tab-item" 
          :class="{ active: loginType === 'password' }"
          @click="loginType = 'password'"
        >
          账号登录
        </div>
        <div 
          class="tab-item" 
          :class="{ active: loginType === 'code' }"
          @click="handleCodeLogin"
        >
          验证码登录
        </div>
      </div>
      
      <el-form
        ref="loginFormRef"
        :model="loginForm"
        :rules="currentRules"
        class="login-form"
      >
        <el-form-item prop="phone">
          <el-input
            v-model="loginForm.phone"
            placeholder="请输入手机号"
            size="large"
            prefix-icon="User"
            class="custom-input"
            maxlength="11"
          />
        </el-form-item>
        
        <el-form-item prop="password" v-if="loginType === 'password'">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="请输入密码"
            size="large"
            prefix-icon="Lock"
            show-password
            class="custom-input"
            @keyup.enter="handleLogin"
          />
        </el-form-item>
        
        <el-form-item prop="code" v-else>
          <div class="code-input-wrapper">
            <el-input
              v-model="loginForm.code"
              placeholder="请输入验证码"
              size="large"
              prefix-icon="Key"
              class="custom-input code-input"
              maxlength="6"
            />
            <el-button 
              type="primary" 
              size="large" 
              class="send-code-btn"
              :disabled="countdown > 0"
              @click="sendCode"
            >
              {{ countdown > 0 ? `${countdown}s后重试` : '获取验证码' }}
            </el-button>
          </div>
        </el-form-item>
        
        <div class="form-options" v-if="loginType === 'password'">
          <el-checkbox v-model="rememberMe" size="small">记住密码</el-checkbox>
          <span class="forgot-link" @click="handleForgotPassword">忘记密码？</span>
        </div>
        
        <el-form-item>
          <el-button
            type="primary"
            size="large"
            :loading="loading"
            class="login-btn"
            @click="handleLogin"
          >
            登 录
          </el-button>
        </el-form-item>
      </el-form>
      
      <div class="other-login">
        <div class="divider">
          <span class="line"></span>
          <span class="text">其他登录方式</span>
          <span class="line"></span>
        </div>
        <div class="login-methods">
          <div class="method-item" @click="handleOtherLogin('wechat')">
            <div class="method-icon wechat">
              <el-icon><ChatDotRound /></el-icon>
            </div>
            <span>微信</span>
          </div>
          <div class="method-item" @click="handleOtherLogin('alipay')">
            <div class="method-icon alipay">
              <el-icon><Wallet /></el-icon>
            </div>
            <span>支付宝</span>
          </div>
          <div class="method-item" @click="handleOtherLogin('qq')">
            <div class="method-icon qq">
              <el-icon><Service /></el-icon>
            </div>
            <span>QQ</span>
          </div>
        </div>
      </div>
      
      <div class="login-footer">
        <span>还没有账户？</span>
        <router-link to="/register" class="register-link">立即注册</router-link>
      </div>
    </div>

    <!-- 忘记密码弹窗 -->
    <div v-if="showForgotDialog" class="forgot-overlay" @click="closeForgotDialog">
      <div class="forgot-modal" @click.stop>
        <div class="forgot-header">
          <h3 class="forgot-title">忘记密码</h3>
          <el-button type="text" @click="closeForgotDialog" class="close-btn">
            <el-icon><Close /></el-icon>
          </el-button>
        </div>
        
        <div class="forgot-content">
          <el-form
            ref="forgotFormRef"
            :model="forgotForm"
            :rules="forgotRules"
            class="forgot-form"
            label-position="top"
          >
            <el-form-item label="请输入手机号" prop="phone">
              <el-input
                v-model="forgotForm.phone"
                placeholder="请输入手机号"
                size="large"
                prefix-icon="User"
                maxlength="11"
              />
            </el-form-item>
            
            <el-form-item label="请输入验证码" prop="code">
              <div class="code-input-wrapper">
                <el-input
                  v-model="forgotForm.code"
                  placeholder="请输入验证码"
                  size="large"
                  prefix-icon="Key"
                  maxlength="6"
                  class="code-input"
                />
                <el-button
                  type="primary"
                  size="large"
                  class="send-code-btn"
                  :disabled="forgotCountdown > 0"
                  @click="sendForgotCode"
                >
                  {{ forgotCountdown > 0 ? `${forgotCountdown}s` : '获取验证码' }}
                </el-button>
              </div>
            </el-form-item>
            
            <el-form-item label="请设置新密码" prop="newPassword">
              <el-input
                v-model="forgotForm.newPassword"
                type="password"
                placeholder="请设置新密码（6-20个字符）"
                size="large"
                prefix-icon="Lock"
                show-password
              />
            </el-form-item>
            
            <el-form-item label="请确认新密码" prop="confirmPassword">
              <el-input
                v-model="forgotForm.confirmPassword"
                type="password"
                placeholder="请再次输入新密码"
                size="large"
                prefix-icon="Lock"
                show-password
              />
            </el-form-item>
          </el-form>
          
          <div class="forgot-tip">
            <el-icon><InfoFilled /></el-icon>
            <span>提示：验证码将发送到您的手机号，测试验证码：123456</span>
          </div>
        </div>
        
        <div class="forgot-footer">
          <el-button size="large" class="cancel-btn" @click="closeForgotDialog">
            取消
          </el-button>
          <el-button
            type="primary"
            size="large"
            class="confirm-btn"
            :loading="forgotLoading"
            @click="submitForgotPassword"
          >
            确认重置
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'
import { ChatDotRound, Wallet, Service, Key, Close, InfoFilled, User, Lock } from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()
const loginFormRef = ref(null)
const loading = ref(false)
const rememberMe = ref(false)
const loginType = ref('password')
const countdown = ref(0)
let countdownTimer = null

// 忘记密码相关
const showForgotDialog = ref(false)
const forgotFormRef = ref(null)
const forgotLoading = ref(false)
const forgotCountdown = ref(0)
let forgotCountdownTimer = null

const loginForm = reactive({
  phone: '',
  password: '',
  code: ''
})

const forgotForm = reactive({
  phone: '',
  code: '',
  newPassword: '',
  confirmPassword: ''
})

const passwordRules = {
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
  ]
}

const codeRules = {
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { len: 6, message: '验证码为6位数字', trigger: 'blur' }
  ]
}

const validateConfirmPassword = (rule, value, callback) => {
  if (value !== forgotForm.newPassword) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const forgotRules = {
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { len: 6, message: '验证码为6位数字', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

const currentRules = computed(() => {
  return loginType.value === 'password' ? passwordRules : codeRules
})

const sendCode = () => {
  if (!loginForm.phone) {
    ElMessage.warning('请先输入手机号')
    return
  }
  if (!/^1[3-9]\d{9}$/.test(loginForm.phone)) {
    ElMessage.warning('请输入正确的手机号')
    return
  }
  
  ElMessage.success('验证码已发送：123456')
  countdown.value = 60
  
  countdownTimer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(countdownTimer)
      countdownTimer = null
    }
  }, 1000)
}

const handleCodeLogin = () => {
  loginType.value = 'code'
}

const handleForgotPassword = () => {
  showForgotDialog.value = true
  forgotForm.phone = loginForm.phone
  forgotForm.code = ''
  forgotForm.newPassword = ''
  forgotForm.confirmPassword = ''
}

const closeForgotDialog = () => {
  showForgotDialog.value = false
  if (forgotCountdownTimer) {
    clearInterval(forgotCountdownTimer)
    forgotCountdownTimer = null
  }
}

const sendForgotCode = () => {
  if (!forgotForm.phone) {
    ElMessage.warning('请先输入手机号')
    return
  }
  if (!/^1[3-9]\d{9}$/.test(forgotForm.phone)) {
    ElMessage.warning('请输入正确的手机号')
    return
  }
  
  ElMessage.success('验证码已发送：123456')
  forgotCountdown.value = 60
  
  forgotCountdownTimer = setInterval(() => {
    forgotCountdown.value--
    if (forgotCountdown.value <= 0) {
      clearInterval(forgotCountdownTimer)
      forgotCountdownTimer = null
    }
  }, 1000)
}

const submitForgotPassword = async () => {
  if (!forgotFormRef.value) return
  
  await forgotFormRef.value.validate(async (valid) => {
    if (valid) {
      if (forgotForm.code !== '123456') {
        ElMessage.error('验证码错误，测试验证码：123456')
        return
      }
      
      forgotLoading.value = true
      
      setTimeout(() => {
        const users = JSON.parse(localStorage.getItem('users') || '[]')
        const userIndex = users.findIndex(u => 
          u.phone === forgotForm.phone || u.username === forgotForm.phone
        )
        
        if (userIndex === -1) {
          forgotLoading.value = false
          ElMessage.error('未找到该手机号对应的账户')
          return
        }
        
        users[userIndex].password = forgotForm.newPassword
        localStorage.setItem('users', JSON.stringify(users))
        
        forgotLoading.value = false
        ElMessage.success('密码重置成功！请使用新密码登录')
        closeForgotDialog()
        
        loginForm.password = forgotForm.newPassword
      }, 500)
    }
  })
}

const handleOtherLogin = (type) => {
  const names = {
    wechat: '微信',
    alipay: '支付宝',
    qq: 'QQ'
  }
  
  ElMessage.info(`${names[type]}登录功能开发中，敬请期待`)
}

const handleLogin = async () => {
  if (!loginFormRef.value) return
  
  await loginFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      
      setTimeout(() => {
        if (loginType.value === 'code') {
          if (loginForm.code === '123456') {
            const users = JSON.parse(localStorage.getItem('users') || '[]')
            let user = users.find(u => u.phone === loginForm.phone || u.username === loginForm.phone)
            
            if (!user) {
              user = {
                username: 'user_' + loginForm.phone.slice(-4),
                phone: loginForm.phone,
                email: loginForm.phone + '@example.com',
                password: '123456'
              }
              users.push(user)
              localStorage.setItem('users', JSON.stringify(users))
            }
            
            userStore.login({ 
              username: user.username, 
              email: user.email,
              phone: user.phone 
            })
            
            if (rememberMe.value) {
              localStorage.setItem('rememberedUser', JSON.stringify({
                phone: loginForm.phone,
                timestamp: Date.now()
              }))
            }
            
            ElMessage.success('登录成功')
            router.push('/restaurant')
          } else {
            ElMessage.error('验证码错误，测试验证码：123456')
          }
        } else {
          const users = JSON.parse(localStorage.getItem('users') || '[]')
          let user = users.find(u => 
            (u.phone === loginForm.phone || u.username === loginForm.phone) && 
            u.password === loginForm.password
          )
          
          if (user) {
            userStore.login({ 
              username: user.username, 
              email: user.email,
              phone: user.phone 
            })
            
            if (rememberMe.value) {
              localStorage.setItem('rememberedUser', JSON.stringify({
                phone: loginForm.phone,
                password: loginForm.password,
                timestamp: Date.now()
              }))
            } else {
              localStorage.removeItem('rememberedUser')
            }
            
            ElMessage.success('登录成功')
            router.push('/restaurant')
          } else {
            ElMessage.error('手机号或密码错误')
          }
        }
        
        loading.value = false
      }, 500)
    }
  })
}

onMounted(() => {
  const remembered = localStorage.getItem('rememberedUser')
  if (remembered) {
    try {
      const data = JSON.parse(remembered)
      const now = Date.now()
      const expireTime = 7 * 24 * 60 * 60 * 1000
      
      if (now - data.timestamp < expireTime) {
        loginForm.phone = data.phone || ''
        if (data.password) {
          loginForm.password = data.password
          rememberMe.value = true
        }
      } else {
        localStorage.removeItem('rememberedUser')
      }
    } catch (e) {
      localStorage.removeItem('rememberedUser')
    }
  }
})

onUnmounted(() => {
  if (countdownTimer) {
    clearInterval(countdownTimer)
    countdownTimer = null
  }
})
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(180deg, #fff5f0 0%, #ffe4d6 30%, #ffd5c0 60%, #ff6b00 100%);
  position: relative;
  overflow: hidden;
  padding: 20px;
}

.bg-decoration {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.decoration-item {
  position: absolute;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(255, 107, 0, 0.1) 0%, rgba(255, 140, 51, 0.05) 100%);
}

.item-1 {
  width: 400px;
  height: 400px;
  top: -100px;
  left: -100px;
  background: radial-gradient(circle, rgba(255, 107, 0, 0.15) 0%, transparent 70%);
}

.item-2 {
  width: 300px;
  height: 300px;
  top: 20%;
  right: -50px;
  background: radial-gradient(circle, rgba(255, 165, 0, 0.1) 0%, transparent 70%);
}

.item-3 {
  width: 250px;
  height: 250px;
  bottom: 10%;
  left: 10%;
  background: radial-gradient(circle, rgba(255, 100, 0, 0.08) 0%, transparent 70%);
}

.item-4 {
  width: 350px;
  height: 350px;
  bottom: -150px;
  right: 10%;
  background: radial-gradient(circle, rgba(255, 140, 51, 0.12) 0%, transparent 70%);
}

.floating-icon {
  position: absolute;
  font-size: 40px;
  opacity: 0.6;
  animation: float 6s ease-in-out infinite;
}

.icon-1 {
  top: 15%;
  left: 10%;
  animation-delay: 0s;
}

.icon-2 {
  top: 25%;
  right: 15%;
  animation-delay: 1.5s;
}

.icon-3 {
  bottom: 30%;
  left: 15%;
  animation-delay: 3s;
}

.icon-4 {
  bottom: 20%;
  right: 10%;
  animation-delay: 4.5s;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-20px) rotate(10deg);
  }
}

.login-card {
  width: 100%;
  max-width: 420px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 24px;
  box-shadow: 
    0 20px 60px rgba(255, 107, 0, 0.15),
    0 0 0 1px rgba(255, 107, 0, 0.05);
  padding: 40px 35px;
  position: relative;
  z-index: 10;
}

.login-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #ff6b00, #ff8c33, #ff6b00);
  border-radius: 24px 24px 0 0;
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.logo-wrapper {
  width: 70px;
  height: 70px;
  background: linear-gradient(135deg, #ff6b00 0%, #ff8c33 100%);
  border-radius: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 0 auto 15px;
  box-shadow: 0 8px 20px rgba(255, 107, 0, 0.3);
}

.logo-icon {
  font-size: 36px;
}

.login-header .title {
  font-size: 26px;
  font-weight: 700;
  color: #333;
  margin-bottom: 6px;
  letter-spacing: 2px;
}

.login-header .subtitle {
  font-size: 14px;
  color: #999;
}

.login-tabs {
  display: flex;
  margin-bottom: 25px;
  background: #f5f5f5;
  border-radius: 12px;
  padding: 4px;
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 12px;
  font-size: 14px;
  font-weight: 500;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s;
  color: #999;
}

.tab-item.active {
  background: #fff;
  color: #ff6b00;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.tab-item.disabled {
  cursor: not-allowed;
}

.login-form {
  margin-bottom: 20px;
}

.login-form :deep(.el-form-item) {
  margin-bottom: 20px;
}

.custom-input :deep(.el-input__wrapper) {
  padding: 12px 16px;
  border-radius: 12px;
  background: #fafafa;
  border: 1px solid #e5e5e5;
  transition: all 0.3s;
}

.custom-input :deep(.el-input__wrapper:hover) {
  border-color: #ffb080;
}

.custom-input :deep(.el-input__wrapper.is-focus) {
  background: #fff;
  border-color: #ff6b00;
  box-shadow: 0 0 0 3px rgba(255, 107, 0, 0.08);
}

.custom-input :deep(.el-input__inner) {
  font-size: 15px;
}

.code-input-wrapper {
  display: flex;
  gap: 12px;
}

.code-input {
  flex: 1;
}

.send-code-btn {
  min-width: 120px;
  height: 52px;
  border-radius: 12px;
  background: linear-gradient(135deg, #ff6b00 0%, #ff8c33 100%);
  border: none;
  font-size: 14px;
  font-weight: 500;
}

.send-code-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(255, 107, 0, 0.4);
}

.send-code-btn:disabled {
  background: #ddd;
  color: #999;
  cursor: not-allowed;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.forgot-link {
  font-size: 13px;
  color: #ff6b00;
  cursor: pointer;
  transition: color 0.3s;
}

.forgot-link:hover {
  color: #e65c00;
}

.login-btn {
  width: 100%;
  background: linear-gradient(135deg, #ff6b00 0%, #ff8c33 100%);
  border: none;
  font-size: 16px;
  font-weight: 600;
  height: 50px;
  border-radius: 12px;
  letter-spacing: 4px;
  box-shadow: 0 4px 15px rgba(255, 107, 0, 0.3);
  transition: all 0.3s;
}

.login-btn:hover,
.login-btn:focus {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(255, 107, 0, 0.4);
  background: linear-gradient(135deg, #e65c00 0%, #ff7a19 100%);
}

.login-btn:active {
  transform: translateY(0);
}

.other-login {
  margin-top: 30px;
}

.divider {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.line {
  flex: 1;
  height: 1px;
  background: #e5e5e5;
}

.text {
  padding: 0 15px;
  font-size: 13px;
  color: #999;
}

.login-methods {
  display: flex;
  justify-content: center;
  gap: 30px;
}

.method-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: transform 0.3s;
}

.method-item:hover {
  transform: translateY(-3px);
}

.method-icon {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 20px;
  transition: all 0.3s;
}

.wechat {
  background: #07c160;
  color: #fff;
}

.wechat:hover {
  box-shadow: 0 4px 15px rgba(7, 193, 96, 0.4);
}

.alipay {
  background: #1677ff;
  color: #fff;
}

.alipay:hover {
  box-shadow: 0 4px 15px rgba(22, 119, 255, 0.4);
}

.qq {
  background: #12b7f5;
  color: #fff;
}

.qq:hover {
  box-shadow: 0 4px 15px rgba(18, 183, 245, 0.4);
}

.method-item span {
  font-size: 12px;
  color: #666;
}

.login-footer {
  text-align: center;
  margin-top: 25px;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
  font-size: 14px;
  color: #666;
}

.register-link {
  color: #ff6b00;
  font-weight: 600;
  margin-left: 5px;
  transition: all 0.3s;
}

.register-link:hover {
  color: #e65c00;
  text-decoration: underline;
}

/* 忘记密码弹窗样式 */
.forgot-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 9999;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.forgot-modal {
  width: 100%;
  max-width: 420px;
  background: #fff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.forgot-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18px 20px;
  border-bottom: 1px solid #f0f0f0;
  background: linear-gradient(135deg, #fff5f0 0%, #fff 100%);
}

.forgot-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.close-btn {
  width: 32px;
  height: 32px;
  padding: 0;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: all 0.3s;
}

.close-btn:hover {
  background: #f5f5f5;
}

.close-btn .el-icon {
  font-size: 18px;
  color: #999;
}

.forgot-content {
  padding: 20px;
}

.forgot-form {
  width: 100%;
}

.forgot-form :deep(.el-form-item__label) {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
  padding: 0;
}

.forgot-form :deep(.el-input__wrapper) {
  border-radius: 10px;
  padding: 10px 14px;
  box-shadow: none;
  border: 1px solid #e0e0e0;
  transition: all 0.3s;
}

.forgot-form :deep(.el-input__wrapper:hover) {
  border-color: #ffb380;
}

.forgot-form :deep(.el-input__wrapper.is-focus) {
  border-color: #ff6b00;
  box-shadow: 0 0 0 3px rgba(255, 107, 0, 0.1);
}

.forgot-form .code-input-wrapper {
  display: flex;
  gap: 12px;
}

.forgot-form .code-input {
  flex: 1;
}

.forgot-form .send-code-btn {
  min-width: 100px;
  height: 44px;
  border-radius: 10px;
  background: linear-gradient(135deg, #ff6b00, #ff8c33);
  border: none;
  font-size: 14px;
  font-weight: 500;
}

.forgot-form .send-code-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 15px rgba(255, 107, 0, 0.3);
}

.forgot-form .send-code-btn:disabled {
  background: #ddd;
  color: #999;
  cursor: not-allowed;
}

.forgot-tip {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 12px;
  background: linear-gradient(135deg, #fff9e6, #fff5e6);
  border-radius: 8px;
  margin-top: 10px;
}

.forgot-tip .el-icon {
  color: #ffb800;
  font-size: 16px;
}

.forgot-tip span {
  font-size: 12px;
  color: #cc9900;
}

.forgot-footer {
  display: flex;
  gap: 12px;
  padding: 16px 20px;
  border-top: 1px solid #f0f0f0;
  background: #fafafa;
}

.forgot-footer .cancel-btn {
  flex: 1;
  height: 46px;
  border-radius: 10px;
  background: #fff;
  border: 1px solid #ddd;
  font-size: 15px;
  font-weight: 500;
  color: #666;
  transition: all 0.3s;
}

.forgot-footer .cancel-btn:hover {
  border-color: #ff6b00;
  color: #ff6b00;
}

.forgot-footer .confirm-btn {
  flex: 1;
  height: 46px;
  border-radius: 10px;
  background: linear-gradient(135deg, #ff6b00, #ff8c33);
  border: none;
  font-size: 15px;
  font-weight: 500;
  box-shadow: 0 4px 15px rgba(255, 107, 0, 0.3);
  transition: all 0.3s;
}

.forgot-footer .confirm-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 6px 20px rgba(255, 107, 0, 0.4);
}
</style>