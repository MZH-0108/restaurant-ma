<template>
  <div class="register-container">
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
    
    <div class="register-card">
      <div class="register-header">
        <div class="logo-wrapper">
          <span class="logo-icon">🍽️</span>
        </div>
        <h1 class="title">注册账户</h1>
        <p class="subtitle">加入我们，发现更多美味</p>
      </div>
      
      <div class="progress-steps">
        <div class="step-item active">
          <span class="step-number">1</span>
          <span class="step-text">填写信息</span>
        </div>
        <div class="step-line"></div>
        <div class="step-item">
          <span class="step-number">2</span>
          <span class="step-text">完成注册</span>
        </div>
      </div>
      
      <el-form
        ref="registerFormRef"
        :model="registerForm"
        :rules="registerRules"
        class="register-form"
      >
        <el-form-item prop="username">
          <el-input
            v-model="registerForm.username"
            placeholder="请设置用户名（2-20个字符）"
            size="large"
            prefix-icon="User"
            class="custom-input"
          />
        </el-form-item>
        
        <el-form-item prop="email">
          <el-input
            v-model="registerForm.email"
            placeholder="请输入邮箱地址（选填）"
            size="large"
            prefix-icon="Message"
            class="custom-input"
          />
        </el-form-item>
        
        <el-form-item prop="phone">
          <el-input
            v-model="registerForm.phone"
            placeholder="请输入手机号（用于找回密码）"
            size="large"
            prefix-icon="Phone"
            class="custom-input"
            maxlength="11"
          />
        </el-form-item>
        
        <el-form-item prop="password">
          <el-input
            v-model="registerForm.password"
            type="password"
            placeholder="请设置密码（6-20个字符）"
            size="large"
            prefix-icon="Lock"
            show-password
            class="custom-input"
          />
        </el-form-item>
        
        <el-form-item prop="confirmPassword">
          <el-input
            v-model="registerForm.confirmPassword"
            type="password"
            placeholder="请再次输入密码"
            size="large"
            prefix-icon="Lock"
            show-password
            class="custom-input"
            @keyup.enter="handleRegister"
          />
        </el-form-item>
        
        <el-form-item>
          <el-checkbox v-model="agreement" size="small" class="agreement-checkbox">
            我已阅读并同意
            <span class="agreement-link">《用户协议》</span>
            和
            <span class="agreement-link">《隐私政策》</span>
          </el-checkbox>
        </el-form-item>
        
        <el-form-item>
          <el-button
            type="primary"
            size="large"
            :loading="loading"
            :disabled="!agreement"
            class="register-btn"
            @click="handleRegister"
          >
            注 册
          </el-button>
        </el-form-item>
      </el-form>
      
      <div class="register-footer">
        <span>已有账户？</span>
        <router-link to="/login" class="login-link">立即登录</router-link>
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
const registerFormRef = ref(null)
const loading = ref(false)
const agreement = ref(false)

const registerForm = reactive({
  username: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: ''
})

const validateConfirmPassword = (rule, value, callback) => {
  if (value === '') {
    callback(new Error('请再次输入密码'))
  } else if (value !== registerForm.password) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const registerRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 2, max: 20, message: '用户名长度在 2 到 20 个字符', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

const handleRegister = async () => {
  if (!registerFormRef.value) return
  
  await registerFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      setTimeout(() => {
        const result = userStore.register({
          username: registerForm.username,
          email: registerForm.email,
          phone: registerForm.phone,
          password: registerForm.password
        })
        loading.value = false
        
        if (result.success) {
          ElMessage.success(result.message)
          router.push('/login')
        } else {
          ElMessage.error(result.message)
        }
      }, 500)
    }
  })
}
</script>

<style scoped>
.register-container {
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

.register-card {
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

.register-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #ff6b00, #ff8c33, #ff6b00);
  border-radius: 24px 24px 0 0;
}

.register-header {
  text-align: center;
  margin-bottom: 25px;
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

.register-header .title {
  font-size: 26px;
  font-weight: 700;
  color: #333;
  margin-bottom: 6px;
  letter-spacing: 2px;
}

.register-header .subtitle {
  font-size: 14px;
  color: #999;
}

.progress-steps {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 25px;
  padding: 15px;
  background: #fafafa;
  border-radius: 12px;
}

.step-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.step-number {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #e0e0e0;
  color: #999;
  font-size: 13px;
  font-weight: 600;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: all 0.3s;
}

.step-item.active .step-number {
  background: linear-gradient(135deg, #ff6b00 0%, #ff8c33 100%);
  color: #fff;
  box-shadow: 0 4px 10px rgba(255, 107, 0, 0.3);
}

.step-text {
  font-size: 12px;
  color: #999;
}

.step-item.active .step-text {
  color: #ff6b00;
  font-weight: 500;
}

.step-line {
  width: 40px;
  height: 2px;
  background: #e0e0e0;
  margin: 0 15px;
  margin-bottom: 17px;
}

.register-form {
  margin-bottom: 20px;
}

.register-form :deep(.el-form-item) {
  margin-bottom: 18px;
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

.agreement-checkbox {
  font-size: 13px;
  color: #666;
}

.agreement-link {
  color: #ff6b00;
  cursor: pointer;
  transition: color 0.3s;
}

.agreement-link:hover {
  color: #e65c00;
  text-decoration: underline;
}

.register-btn {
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

.register-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(255, 107, 0, 0.4);
  background: linear-gradient(135deg, #e65c00 0%, #ff7a19 100%);
}

.register-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
  box-shadow: none;
}

.register-footer {
  text-align: center;
  margin-top: 25px;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
  font-size: 14px;
  color: #666;
}

.login-link {
  color: #ff6b00;
  font-weight: 600;
  margin-left: 5px;
  transition: all 0.3s;
}

.login-link:hover {
  color: #e65c00;
  text-decoration: underline;
}
</style>