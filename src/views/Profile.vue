<template>
  <div class="profile-container">
    <div class="profile-header">
      <div class="header-bg"></div>
      <div class="user-info-wrapper" @click="editUserInfo">
        <div class="avatar-wrapper">
          <span class="avatar-icon">👤</span>
        </div>
        <div class="user-detail">
          <h2 class="username">{{ userStore.userInfo?.username || '未登录' }}</h2>
          <p class="user-email">{{ userStore.userInfo?.email || '请先登录账户' }}</p>
        </div>
        <div class="arrow-icon">
          <el-icon><ArrowRight /></el-icon>
        </div>
      </div>
    </div>

    <div class="order-section">
      <div class="section-header">
        <span class="section-title">我的订单</span>
        <router-link to="/orders" class="see-all">
          全部订单
          <el-icon><ArrowRight /></el-icon>
        </router-link>
      </div>
      <div class="order-status-list">
        <div class="status-item" @click="goToOrders('pending')">
          <div class="status-icon-wrapper">
            <el-icon class="status-icon"><Wallet /></el-icon>
            <el-badge v-if="getOrderCount('pending') > 0" :value="getOrderCount('pending')" class="status-badge" />
          </div>
          <span class="status-text">待支付</span>
        </div>
        <div class="status-item" @click="goToOrders('preparing')">
          <div class="status-icon-wrapper">
            <el-icon class="status-icon"><Service /></el-icon>
            <el-badge v-if="getOrderCount('preparing') > 0" :value="getOrderCount('preparing')" class="status-badge" />
          </div>
          <span class="status-text">备餐中</span>
        </div>
        <div class="status-item" @click="goToOrders('delivering')">
          <div class="status-icon-wrapper">
            <el-icon class="status-icon"><Van /></el-icon>
            <el-badge v-if="getOrderCount('delivering') > 0" :value="getOrderCount('delivering')" class="status-badge" />
          </div>
          <span class="status-text">配送中</span>
        </div>
        <div class="status-item" @click="goToOrders('completed')">
          <div class="status-icon-wrapper">
            <el-icon class="status-icon"><CircleCheck /></el-icon>
          </div>
          <span class="status-text">已完成</span>
        </div>
      </div>
    </div>

    <div class="menu-section">
      <div class="menu-list">
        <div class="menu-item" @click="goToAddresses">
          <div class="menu-left">
            <div class="menu-icon-wrapper address">
              <el-icon><Location /></el-icon>
            </div>
            <span class="menu-text">收货地址</span>
          </div>
          <el-icon class="menu-arrow"><ArrowRight /></el-icon>
        </div>
        
        <div class="menu-item" @click="showFeatureTip">
          <div class="menu-left">
            <div class="menu-icon-wrapper coupon">
              <el-icon><Ticket /></el-icon>
            </div>
            <span class="menu-text">优惠券</span>
          </div>
          <div class="menu-right">
            <span class="menu-badge">0张可用</span>
            <el-icon class="menu-arrow"><ArrowRight /></el-icon>
          </div>
        </div>
        
        <div class="menu-item" @click="showFeatureTip">
          <div class="menu-left">
            <div class="menu-icon-wrapper favorite">
              <el-icon><Star /></el-icon>
            </div>
            <span class="menu-text">我的收藏</span>
          </div>
          <el-icon class="menu-arrow"><ArrowRight /></el-icon>
        </div>
        
        <div class="menu-item" @click="showFeatureTip">
          <div class="menu-left">
            <div class="menu-icon-wrapper history">
              <el-icon><Clock /></el-icon>
            </div>
            <span class="menu-text">浏览历史</span>
          </div>
          <el-icon class="menu-arrow"><ArrowRight /></el-icon>
        </div>
      </div>
    </div>

    <div class="menu-section">
      <div class="menu-list">
        <div class="menu-item" @click="showFeatureTip">
          <div class="menu-left">
            <div class="menu-icon-wrapper service">
              <el-icon><Service /></el-icon>
            </div>
            <span class="menu-text">联系客服</span>
          </div>
          <el-icon class="menu-arrow"><ArrowRight /></el-icon>
        </div>
        
        <div class="menu-item" @click="showFeatureTip">
          <div class="menu-left">
            <div class="menu-icon-wrapper setting">
              <el-icon><Setting /></el-icon>
            </div>
            <span class="menu-text">设置</span>
          </div>
          <el-icon class="menu-arrow"><ArrowRight /></el-icon>
        </div>
        
        <div class="menu-item" @click="showFeatureTip">
          <div class="menu-left">
            <div class="menu-icon-wrapper about">
              <el-icon><InfoFilled /></el-icon>
            </div>
            <span class="menu-text">关于我们</span>
          </div>
          <el-icon class="menu-arrow"><ArrowRight /></el-icon>
        </div>
      </div>
    </div>

    <div class="logout-section" v-if="userStore.isLoggedIn">
      <el-button class="logout-btn" @click="handleLogout">
        退出登录
      </el-button>
    </div>

    <div class="bottom-nav">
      <div class="nav-item" @click="$router.push('/restaurant')">
        <el-icon class="nav-icon"><HomeFilled /></el-icon>
        <span class="nav-text">首页</span>
      </div>
      <div class="nav-item" @click="$router.push('/orders')">
        <el-icon class="nav-icon"><Document /></el-icon>
        <span class="nav-text">订单</span>
      </div>
      <div class="nav-item active">
        <el-icon class="nav-icon"><UserFilled /></el-icon>
        <span class="nav-text">我的</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useOrderStore } from '@/stores/order'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  ArrowRight, Wallet, Van, CircleCheck, Location, 
  Ticket, Star, Clock, Service, Setting, InfoFilled,
  HomeFilled, Document, UserFilled
} from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()
const orderStore = useOrderStore()

const getOrderCount = (status) => {
  return orderStore.getOrdersByStatus(status).length
}

const goToOrders = (status) => {
  router.push({ path: '/orders', query: { status } })
}

const goToAddresses = () => {
  router.push('/addresses')
}

const editUserInfo = () => {
  ElMessage.info('个人信息编辑功能开发中')
}

const showFeatureTip = () => {
  ElMessage.info('功能开发中，敬请期待')
}

const handleLogout = () => {
  ElMessageBox.confirm('确定要退出登录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    userStore.logout()
    router.push('/login')
    ElMessage.success('已退出登录')
  }).catch(() => {})
}
</script>

<style scoped>
.profile-container {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 70px;
}

.profile-header {
  position: relative;
  padding: 20px;
  padding-top: 40px;
}

.header-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 180px;
  background: linear-gradient(135deg, #ff6b00 0%, #ff8c33 50%, #ffa85c 100%);
  border-radius: 0 0 24px 24px;
}

.user-info-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  padding: 20px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(255, 107, 0, 0.15);
}

.avatar-wrapper {
  width: 70px;
  height: 70px;
  background: linear-gradient(135deg, #ff6b00 0%, #ff8c33 100%);
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  box-shadow: 0 4px 15px rgba(255, 107, 0, 0.3);
}

.avatar-icon {
  font-size: 36px;
}

.user-detail {
  flex: 1;
  margin-left: 15px;
}

.username {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin-bottom: 5px;
}

.user-email {
  font-size: 13px;
  color: #999;
}

.arrow-icon {
  color: #ccc;
}

.order-section {
  margin: 15px 15px;
  background: #fff;
  border-radius: 16px;
  padding: 15px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.see-all {
  display: flex;
  align-items: center;
  gap: 3px;
  font-size: 13px;
  color: #999;
  text-decoration: none;
}

.see-all:hover {
  color: #ff6b00;
}

.order-status-list {
  display: flex;
  justify-content: space-around;
}

.status-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  transition: transform 0.3s;
}

.status-item:hover {
  transform: translateY(-3px);
}

.status-icon-wrapper {
  position: relative;
  width: 50px;
  height: 50px;
  background: linear-gradient(135deg, #fff5f0 0%, #ffe4d6 100%);
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 8px;
}

.status-icon {
  font-size: 24px;
  color: #ff6b00;
}

.status-badge {
  position: absolute;
  top: -5px;
  right: -5px;
}

.status-text {
  font-size: 12px;
  color: #666;
}

.menu-section {
  margin: 15px;
  background: #fff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.menu-list {
  padding: 0 10px;
}

.menu-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 10px;
  border-bottom: 1px solid #f5f5f5;
  cursor: pointer;
  transition: background-color 0.3s;
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-item:hover {
  background-color: #fafafa;
}

.menu-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.menu-icon-wrapper {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 18px;
}

.menu-icon-wrapper.address {
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
  color: #fff;
}

.menu-icon-wrapper.coupon {
  background: linear-gradient(135deg, #f56c6c 0%, #f78989 100%);
  color: #fff;
}

.menu-icon-wrapper.favorite {
  background: linear-gradient(135deg, #e6a23c 0%, #ebb563 100%);
  color: #fff;
}

.menu-icon-wrapper.history {
  background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
  color: #fff;
}

.menu-icon-wrapper.service {
  background: linear-gradient(135deg, #909399 0%, #b1b3b8 100%);
  color: #fff;
}

.menu-icon-wrapper.setting {
  background: linear-gradient(135deg, #909399 0%, #b1b3b8 100%);
  color: #fff;
}

.menu-icon-wrapper.about {
  background: linear-gradient(135deg, #909399 0%, #b1b3b8 100%);
  color: #fff;
}

.menu-text {
  font-size: 14px;
  color: #333;
}

.menu-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.menu-badge {
  font-size: 12px;
  color: #999;
}

.menu-arrow {
  color: #ccc;
  font-size: 12px;
}

.logout-section {
  margin: 30px 15px;
}

.logout-btn {
  width: 100%;
  height: 48px;
  background: #fff;
  border: 1px solid #eee;
  border-radius: 12px;
  font-size: 15px;
  color: #ff6b00;
  font-weight: 500;
}

.logout-btn:hover {
  background: #fff5f0;
  border-color: #ff6b00;
  color: #ff6b00;
}

.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: #fff;
  display: flex;
  justify-content: space-around;
  align-items: center;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
  z-index: 1000;
}

.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  cursor: pointer;
  transition: all 0.3s;
}

.nav-item.active .nav-icon {
  color: #ff6b00;
}

.nav-item.active .nav-text {
  color: #ff6b00;
}

.nav-icon {
  font-size: 22px;
  color: #999;
  transition: color 0.3s;
}

.nav-text {
  font-size: 11px;
  color: #999;
  transition: color 0.3s;
}
</style>