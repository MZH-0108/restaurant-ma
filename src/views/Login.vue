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
        <div class="tab-item active">账号登录</div>
        <div class="tab-item disabled">验证码登录</div>
      </div>
      
      <el-form
        ref="loginFormRef"
        :model="loginForm"
        :rules="loginRules"
        class="login-form"
      >
        <el-form-item prop="username">
          <el-input
            v-model="loginForm.username"
            placeholder="请输入用户名/手机号"
            size="large"
            prefix-icon="User"
            class="custom-input"
          />
        </el-form-item>
        
        <el-form-item prop="password">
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
        
        <div class="form-options">
          <el-checkbox v-model="rememberMe" size="small">记住密码</el-checkbox>
          <span class="forgot-link">忘记密码？</span>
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
          <div class="method-item">
            <div class="method-icon wechat">
              <el-icon><ChatDotRound /></el-icon>
            </div>
            <span>微信</span>
          </div>
          <div class="method-item">
            <div class="method-icon alipay">
              <el-icon><Wallet /></el-icon>
            </div>
            <span>支付宝</span>
          </div>
          <div class="method-item">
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
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()
const loginFormRef = ref(null)
const loading = ref(false)
const rememberMe = ref(false)

const loginForm = reactive({
  username: '',
  password: ''
})

const loginRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 2, max: 20, message: '用户名长度在 2 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
  ]
}

const handleLogin = async () => {
  if (!loginFormRef.value) return
  
  await loginFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      setTimeout(() => {
        const result = userStore.validateLogin(loginForm.username, loginForm.password)
        loading.value = false
        
        if (result.success) {
          ElMessage.success(result.message)
          router.push('/restaurant')
        } else {
          ElMessage.error(result.message)
        }
      }, 500)
    }
  })
}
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
</style>