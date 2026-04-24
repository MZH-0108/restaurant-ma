<template>
  <div class="orders-container">
    <header class="page-header">
      <div class="header-left" @click="goBack">
        <el-icon><ArrowLeft /></el-icon>
      </div>
      <h1 class="page-title">我的订单</h1>
      <div class="header-right"></div>
    </header>

    <div class="tabs-wrapper">
      <div
        v-for="tab in tabs"
        :key="tab.value"
        class="tab-item"
        :class="{ active: activeTab === tab.value }"
        @click="switchTab(tab.value)"
      >
        <span class="tab-text">{{ tab.label }}</span>
        <el-badge
          v-if="getTabCount(tab.value) > 0"
          :value="getTabCount(tab.value)"
          :hidden="getTabCount(tab.value) === 0"
          class="tab-badge"
        />
      </div>
    </div>

    <div class="orders-content">
      <div v-if="filteredOrders.length === 0" class="empty-state">
        <div class="empty-icon">📋</div>
        <p class="empty-text">暂无相关订单</p>
        <el-button type="primary" class="go-shop-btn" @click="goToShop">
          去逛逛
        </el-button>
      </div>

      <div
        v-else
        v-for="order in filteredOrders"
        :key="order.id"
        class="order-card"
        @click="viewOrderDetail(order.id)"
      >
        <div class="order-header">
          <div class="order-id-wrapper">
            <span class="order-label">订单号</span>
            <span class="order-id">{{ order.id }}</span>
          </div>
          <el-tag
            :type="getStatusType(order.status)"
            size="small"
            class="order-status"
          >
            {{ orderStore.orderStatusMap[order.status]?.text || order.status }}
          </el-tag>
        </div>

        <div class="order-restaurant">
          <div class="restaurant-info">
            <img
              :src="order.restaurantLogo || defaultRestaurantLogo"
              alt="商家logo"
              class="restaurant-logo"
            />
            <span class="restaurant-name">{{ order.restaurantName }}</span>
          </div>
          <el-icon class="arrow-icon"><ArrowRight /></el-icon>
        </div>

        <div class="order-items">
          <div
            v-for="(item, index) in order.items.slice(0, 2)"
            :key="item.id"
            class="order-item"
          >
            <img :src="item.image" :alt="item.name" class="item-image" />
            <div class="item-info">
              <span class="item-name">{{ item.name }}</span>
              <span class="item-quantity">x{{ item.quantity }}</span>
            </div>
            <span class="item-price">¥{{ item.price }}</span>
          </div>
          <div v-if="order.items.length > 2" class="more-items">
            还有{{ order.items.length - 2 }}件商品
          </div>
        </div>

        <div class="order-footer">
          <div class="order-time">
            <span class="time-label">下单时间</span>
            <span class="time-value">{{ formatTime(order.createTime) }}</span>
          </div>
          <div class="order-amount">
            <span class="amount-label">实付</span>
            <span class="amount-value">¥{{ order.totalAmount.toFixed(2) }}</span>
          </div>
        </div>

        <div class="order-actions" v-if="showActions(order.status)">
          <template v-if="order.status === 'pending'">
            <el-button size="small" class="action-btn cancel" @click.stop="cancelOrder(order)">
              取消订单
            </el-button>
            <el-button type="primary" size="small" class="action-btn pay" @click.stop="payOrder(order)">
              去支付
            </el-button>
          </template>
          <template v-else-if="order.status === 'delivering'">
            <el-button size="small" class="action-btn contact" @click.stop="contactSeller">
              联系商家
            </el-button>
            <el-button type="primary" size="small" class="action-btn confirm" @click.stop="confirmReceive(order)">
              确认收货
            </el-button>
          </template>
          <template v-else-if="order.status === 'completed'">
            <el-button size="small" class="action-btn again" @click.stop="orderAgain(order)">
              再来一单
            </el-button>
            <el-button type="primary" size="small" class="action-btn evaluate" @click.stop="evaluateOrder(order)">
              去评价
            </el-button>
          </template>
        </div>
      </div>
    </div>

    <div class="bottom-nav">
      <div class="nav-item" @click="$router.push('/restaurant')">
        <el-icon class="nav-icon"><HomeFilled /></el-icon>
        <span class="nav-text">首页</span>
      </div>
      <div class="nav-item active">
        <el-icon class="nav-icon"><Document /></el-icon>
        <span class="nav-text">订单</span>
      </div>
      <div class="nav-item" @click="$router.push('/profile')">
        <el-icon class="nav-icon"><UserFilled /></el-icon>
        <span class="nav-text">我的</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useOrderStore } from '@/stores/order'
import { ElMessage, ElMessageBox } from 'element-plus'

const route = useRoute()
const router = useRouter()
const orderStore = useOrderStore()

const defaultRestaurantLogo = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20restaurant%20logo%20simple%20style&image_size=square'

const tabs = [
  { label: '全部', value: 'all' },
  { label: '待支付', value: 'pending' },
  { label: '进行中', value: 'processing' },
  { label: '已完成', value: 'completed' }
]

const activeTab = ref('all')

const filteredOrders = computed(() => {
  const orders = orderStore.getOrders()
  if (activeTab.value === 'all') {
    return orders
  } else if (activeTab.value === 'processing') {
    return orders.filter(o => o.status === 'preparing' || o.status === 'delivering')
  }
  return orders.filter(o => o.status === activeTab.value)
})

const updateTabFromQuery = () => {
  if (route.query.status) {
    const status = route.query.status
    if (status === 'preparing' || status === 'delivering') {
      activeTab.value = 'processing'
    } else if (tabs.some(t => t.value === status)) {
      activeTab.value = status
    }
  }
}

onMounted(() => {
  updateTabFromQuery()
})

watch(
  () => route.query.status,
  () => {
    updateTabFromQuery()
  },
  { immediate: true }
)

const switchTab = (tab) => {
  activeTab.value = tab
}

const getTabCount = (tab) => {
  const orders = orderStore.getOrders()
  if (tab === 'all') {
    return orders.length
  } else if (tab === 'processing') {
    return orders.filter(o => o.status === 'preparing' || o.status === 'delivering').length
  }
  return orders.filter(o => o.status === tab).length
}

const getStatusType = (status) => {
  const typeMap = {
    pending: 'warning',
    paid: 'success',
    preparing: '',
    delivering: 'primary',
    completed: 'info',
    cancelled: 'danger'
  }
  return typeMap[status] || ''
}

const formatTime = (time) => {
  const date = new Date(time)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

const showActions = (status) => {
  return ['pending', 'delivering', 'completed'].includes(status)
}

const goBack = () => {
  router.back()
}

const goToShop = () => {
  router.push('/restaurant')
}

const viewOrderDetail = (orderId) => {
  router.push(`/order-detail/${orderId}`)
}

const cancelOrder = (order) => {
  ElMessageBox.confirm('确定要取消该订单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '再想想',
    type: 'warning'
  }).then(() => {
    orderStore.updateOrderStatus(order.id, 'cancelled')
    ElMessage.success('订单已取消')
  }).catch(() => {})
}

const payOrder = (order) => {
  ElMessage.success('支付功能开发中')
}

const contactSeller = () => {
  ElMessage.info('商家电话：400-123-4567')
}

const confirmReceive = (order) => {
  ElMessageBox.confirm('确认已收到商品？', '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'success'
  }).then(() => {
    orderStore.updateOrderStatus(order.id, 'completed')
    ElMessage.success('已确认收货')
  }).catch(() => {})
}

const orderAgain = (order) => {
  ElMessage.info('再来一单功能开发中')
}

const evaluateOrder = (order) => {
  ElMessage.info('评价功能开发中')
}
</script>

<style scoped>
.orders-container {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 70px;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px 20px;
  background: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-left,
.header-right {
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #333;
}

.page-title {
  font-size: 17px;
  font-weight: 600;
  color: #333;
}

.tabs-wrapper {
  display: flex;
  background: #fff;
  padding: 0 10px;
  border-bottom: 1px solid #f0f0f0;
}

.tab-item {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 15px 10px;
  cursor: pointer;
  position: relative;
}

.tab-item.active .tab-text {
  color: #ff6b00;
  font-weight: 600;
}

.tab-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 24px;
  height: 3px;
  background: #ff6b00;
  border-radius: 2px;
}

.tab-text {
  font-size: 14px;
  color: #666;
  transition: color 0.3s;
}

.tab-badge {
  margin-left: 4px;
}

.orders-content {
  padding: 10px 15px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
}

.empty-icon {
  font-size: 80px;
  margin-bottom: 15px;
  opacity: 0.5;
}

.empty-text {
  font-size: 14px;
  color: #999;
  margin-bottom: 20px;
}

.go-shop-btn {
  background: linear-gradient(135deg, #ff6b00 0%, #ff8c33 100%);
  border: none;
  padding: 10px 30px;
  border-radius: 20px;
}

.order-card {
  background: #fff;
  border-radius: 12px;
  margin-bottom: 12px;
  padding: 15px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  cursor: pointer;
  transition: box-shadow 0.3s;
}

.order-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f5f5f5;
}

.order-id-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.order-label {
  font-size: 12px;
  color: #999;
}

.order-id {
  font-size: 13px;
  color: #333;
  font-weight: 500;
}

.order-status {
  font-weight: 500;
}

.order-restaurant {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.restaurant-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.restaurant-logo {
  width: 28px;
  height: 28px;
  border-radius: 4px;
  object-fit: cover;
}

.restaurant-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.arrow-icon {
  color: #ccc;
  font-size: 12px;
}

.order-items {
  background: #fafafa;
  border-radius: 8px;
  padding: 10px;
  margin-bottom: 12px;
}

.order-item {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.order-item:last-child {
  margin-bottom: 0;
}

.item-image {
  width: 48px;
  height: 48px;
  border-radius: 6px;
  object-fit: cover;
}

.item-info {
  flex: 1;
  margin-left: 10px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.item-name {
  font-size: 14px;
  color: #333;
}

.item-quantity {
  font-size: 12px;
  color: #999;
}

.item-price {
  font-size: 14px;
  font-weight: 500;
  color: #ff6b00;
}

.more-items {
  text-align: center;
  font-size: 12px;
  color: #999;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid #f0f0f0;
}

.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.order-time {
  display: flex;
  align-items: center;
  gap: 5px;
}

.time-label,
.amount-label {
  font-size: 12px;
  color: #999;
}

.time-value {
  font-size: 12px;
  color: #666;
}

.order-amount {
  display: flex;
  align-items: baseline;
  gap: 5px;
}

.amount-value {
  font-size: 18px;
  font-weight: 600;
  color: #ff6b00;
}

.order-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 12px;
  border-top: 1px solid #f5f5f5;
}

.action-btn {
  border-radius: 15px;
  padding: 6px 16px;
  font-size: 12px;
}

.action-btn.cancel {
  color: #666;
  border-color: #ddd;
}

.action-btn.pay,
.action-btn.confirm,
.action-btn.evaluate {
  background: linear-gradient(135deg, #ff6b00 0%, #ff8c33 100%);
  border: none;
}

.action-btn.contact,
.action-btn.again {
  color: #666;
  border-color: #ddd;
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