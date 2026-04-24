<template>
  <div class="order-detail-container">
    <header class="page-header">
      <div class="header-left" @click="goBack">
        <el-icon><ArrowLeft /></el-icon>
      </div>
      <h1 class="page-title">订单详情</h1>
      <div class="header-right"></div>
    </header>

    <div v-if="order" class="order-detail-content">
      <div class="order-status-card">
        <div class="status-info">
          <el-icon class="status-icon"><CircleCheck /></el-icon>
          <div class="status-text-wrapper">
            <span class="status-text">{{ orderStore.orderStatusMap[order.status]?.text }}</span>
            <span class="status-desc" v-if="order.status === 'delivering'">骑手正在配送中，请耐心等待</span>
          </div>
        </div>
        <div class="status-progress" v-if="order.status !== 'completed' && order.status !== 'cancelled'">
          <div class="progress-step">
            <div class="step-circle active"></div>
            <span class="step-text">下单</span>
          </div>
          <div class="progress-line" :class="{ active: order.status !== 'pending' }"></div>
          <div class="progress-step">
            <div class="step-circle" :class="{ active: order.status !== 'pending' }"></div>
            <span class="step-text">备餐</span>
          </div>
          <div class="progress-line" :class="{ active: order.status === 'delivering' || order.status === 'completed' }"></div>
          <div class="progress-step">
            <div class="step-circle" :class="{ active: order.status === 'delivering' || order.status === 'completed' }"></div>
            <span class="step-text">配送</span>
          </div>
          <div class="progress-line" :class="{ active: order.status === 'completed' }"></div>
          <div class="progress-step">
            <div class="step-circle" :class="{ active: order.status === 'completed' }"></div>
            <span class="step-text">完成</span>
          </div>
        </div>
      </div>

      <div class="info-card">
        <div class="info-header">
          <el-icon class="info-icon"><Location /></el-icon>
          <span class="info-title">配送信息</span>
        </div>
        <div class="info-content">
          <div class="info-row">
            <span class="info-label">收货人</span>
            <span class="info-value">{{ order.address?.name || '张三' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">联系电话</span>
            <span class="info-value">{{ order.address?.phone || '138****8888' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">配送方式</span>
            <span class="info-value">{{ order.deliveryType === 'takeout' ? '外卖配送' : '到店自取' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">配送时间</span>
            <span class="info-value">{{ order.deliveryTime || '预计30分钟内送达' }}</span>
          </div>
          <div class="info-row address-row">
            <span class="info-label">收货地址</span>
            <span class="info-value">{{ order.address?.detail || '北京市朝阳区xxx街道xxx号' }}</span>
          </div>
        </div>
      </div>

      <div class="info-card">
        <div class="info-header">
          <el-icon class="info-icon"><Shop /></el-icon>
          <span class="info-title">商家信息</span>
        </div>
        <div class="restaurant-info">
          <img
            :src="order.restaurantLogo || defaultRestaurantLogo"
            alt="商家logo"
            class="restaurant-logo"
          />
          <div class="restaurant-detail">
            <span class="restaurant-name">{{ order.restaurantName || '美味中餐厅' }}</span>
            <div class="restaurant-tags">
              <el-tag size="small" type="success">品质商家</el-tag>
            </div>
          </div>
          <el-button size="small" class="contact-btn" @click="contactSeller">
            联系商家
          </el-button>
        </div>
      </div>

      <div class="info-card">
        <div class="info-header">
          <el-icon class="info-icon"><Document /></el-icon>
          <span class="info-title">商品信息</span>
        </div>
        <div class="goods-list">
          <div
            v-for="item in order.items"
            :key="item.id"
            class="goods-item"
          >
            <img :src="item.image" :alt="item.name" class="goods-image" />
            <div class="goods-info">
              <span class="goods-name">{{ item.name }}</span>
              <span class="goods-price">¥{{ item.price }}</span>
            </div>
            <span class="goods-quantity">x{{ item.quantity }}</span>
            <span class="goods-subtotal">¥{{ (item.price * item.quantity).toFixed(2) }}</span>
          </div>
        </div>
      </div>

      <div class="info-card">
        <div class="info-header">
          <el-icon class="info-icon"><Wallet /></el-icon>
          <span class="info-title">费用明细</span>
        </div>
        <div class="fee-list">
          <div class="fee-row">
            <span class="fee-label">商品小计</span>
            <span class="fee-value">¥{{ order.subtotal?.toFixed(2) || '0.00' }}</span>
          </div>
          <div class="fee-row">
            <span class="fee-label">配送费</span>
            <span class="fee-value">¥{{ order.deliveryFee?.toFixed(2) || '0.00' }}</span>
          </div>
          <div class="fee-row" v-if="order.packageFee">
            <span class="fee-label">打包费</span>
            <span class="fee-value">¥{{ order.packageFee.toFixed(2) }}</span>
          </div>
          <div class="fee-row discount" v-if="order.discount">
            <span class="fee-label">优惠券</span>
            <span class="fee-value">-¥{{ order.discount.toFixed(2) }}</span>
          </div>
          <div class="fee-row total">
            <span class="fee-label">实付金额</span>
            <span class="fee-value">¥{{ order.totalAmount.toFixed(2) }}</span>
          </div>
        </div>
      </div>

      <div class="info-card">
        <div class="info-header">
          <el-icon class="info-icon"><InfoFilled /></el-icon>
          <span class="info-title">订单信息</span>
        </div>
        <div class="order-info-list">
          <div class="order-info-row">
            <span class="info-label">订单编号</span>
            <div class="info-value-wrapper">
              <span class="info-value">{{ order.id }}</span>
              <el-button type="text" size="small" class="copy-btn" @click="copyOrderId">
                复制
              </el-button>
            </div>
          </div>
          <div class="order-info-row">
            <span class="info-label">下单时间</span>
            <span class="info-value">{{ formatTime(order.createTime) }}</span>
          </div>
          <div class="order-info-row">
            <span class="info-label">支付方式</span>
            <span class="info-value">{{ getPaymentMethodText(order.paymentMethod) }}</span>
          </div>
          <div class="order-info-row" v-if="order.payTime">
            <span class="info-label">支付时间</span>
            <span class="info-value">{{ formatTime(order.payTime) }}</span>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="empty-state">
      <div class="empty-icon">📋</div>
      <p class="empty-text">订单不存在</p>
    </div>

    <div v-if="order && showActions(order.status)" class="bottom-actions">
      <template v-if="order.status === 'pending'">
        <el-button class="action-btn cancel" @click="cancelOrder">
          取消订单
        </el-button>
        <el-button type="primary" class="action-btn pay" @click="payOrder">
          去支付
        </el-button>
      </template>
      <template v-else-if="order.status === 'delivering'">
        <el-button class="action-btn contact" @click="contactSeller">
          联系商家
        </el-button>
        <el-button type="primary" class="action-btn confirm" @click="confirmReceive">
          确认收货
        </el-button>
      </template>
      <template v-else-if="order.status === 'completed'">
        <el-button class="action-btn again" @click="orderAgain">
          再来一单
        </el-button>
        <el-button type="primary" class="action-btn evaluate" @click="evaluateOrder">
          去评价
        </el-button>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useOrderStore } from '@/stores/order'
import { ElMessage, ElMessageBox } from 'element-plus'

const route = useRoute()
const router = useRouter()
const orderStore = useOrderStore()

const defaultRestaurantLogo = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20restaurant%20logo%20simple%20style&image_size=square'

const orderId = computed(() => route.params.id)
const order = ref(null)

onMounted(() => {
  order.value = orderStore.getOrderById(orderId.value)
})

const formatTime = (time) => {
  if (!time) return ''
  const date = new Date(time)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

const getPaymentMethodText = (method) => {
  const map = {
    wechat: '微信支付',
    alipay: '支付宝',
    cash: '货到付款'
  }
  return map[method] || method
}

const showActions = (status) => {
  return ['pending', 'delivering', 'completed'].includes(status)
}

const goBack = () => {
  router.back()
}

const copyOrderId = () => {
  navigator.clipboard.writeText(order.value.id).then(() => {
    ElMessage.success('订单号已复制')
  })
}

const contactSeller = () => {
  ElMessage.info('商家电话：400-123-4567')
}

const cancelOrder = () => {
  ElMessageBox.confirm('确定要取消该订单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '再想想',
    type: 'warning'
  }).then(() => {
    orderStore.updateOrderStatus(order.value.id, 'cancelled')
    order.value.status = 'cancelled'
    ElMessage.success('订单已取消')
  }).catch(() => {})
}

const payOrder = () => {
  ElMessage.success('支付功能开发中')
}

const confirmReceive = () => {
  ElMessageBox.confirm('确认已收到商品？', '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'success'
  }).then(() => {
    orderStore.updateOrderStatus(order.value.id, 'completed')
    order.value.status = 'completed'
    ElMessage.success('已确认收货')
  }).catch(() => {})
}

const orderAgain = () => {
  ElMessage.info('再来一单功能开发中')
}

const evaluateOrder = () => {
  ElMessage.info('评价功能开发中')
}
</script>

<style scoped>
.order-detail-container {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 80px;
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

.order-detail-content {
  padding: 10px 15px;
}

.order-status-card {
  background: linear-gradient(135deg, #ff6b00 0%, #ff8c33 100%);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 12px;
}

.status-info {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.status-icon {
  font-size: 32px;
  color: #fff;
  margin-right: 12px;
}

.status-text-wrapper {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.status-text {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
}

.status-desc {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.8);
}

.status-progress {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.progress-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.step-circle {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.4);
}

.step-circle.active {
  background: #fff;
  box-shadow: 0 0 10px rgba(255, 255, 255, 0.5);
}

.step-text {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.7);
}

.progress-step.active .step-text {
  color: #fff;
}

.progress-line {
  flex: 1;
  height: 2px;
  background: rgba(255, 255, 255, 0.4);
  margin: 0 5px;
  margin-bottom: 16px;
}

.progress-line.active {
  background: #fff;
}

.info-card {
  background: #fff;
  border-radius: 12px;
  margin-bottom: 12px;
  overflow: hidden;
}

.info-header {
  display: flex;
  align-items: center;
  padding: 15px;
  border-bottom: 1px solid #f5f5f5;
}

.info-icon {
  font-size: 16px;
  color: #ff6b00;
  margin-right: 8px;
}

.info-title {
  font-size: 15px;
  font-weight: 600;
  color: #333;
}

.info-content {
  padding: 15px;
}

.info-row {
  display: flex;
  margin-bottom: 12px;
}

.info-row:last-child {
  margin-bottom: 0;
}

.info-row.address-row {
  align-items: flex-start;
}

.info-label {
  width: 70px;
  font-size: 13px;
  color: #999;
  flex-shrink: 0;
}

.info-value {
  flex: 1;
  font-size: 13px;
  color: #333;
}

.info-value-wrapper {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
}

.copy-btn {
  color: #ff6b00;
  padding: 0;
}

.restaurant-info {
  display: flex;
  align-items: center;
  padding: 15px;
}

.restaurant-logo {
  width: 44px;
  height: 44px;
  border-radius: 8px;
  object-fit: cover;
  margin-right: 12px;
}

.restaurant-detail {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.restaurant-name {
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.contact-btn {
  border: 1px solid #ff6b00;
  color: #ff6b00;
  padding: 5px 12px;
  background: #fff;
}

.contact-btn:hover,
.contact-btn:focus,
.contact-btn:active {
  border-color: #ff8c33;
  color: #ff8c33;
  background: #fff5f0;
}

.goods-list {
  padding: 15px;
}

.goods-item {
  display: flex;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #f5f5f5;
}

.goods-item:last-child {
  border-bottom: none;
}

.goods-image {
  width: 48px;
  height: 48px;
  border-radius: 6px;
  object-fit: cover;
  margin-right: 12px;
}

.goods-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.goods-name {
  font-size: 14px;
  color: #333;
}

.goods-price {
  font-size: 12px;
  color: #999;
}

.goods-quantity {
  width: 40px;
  text-align: center;
  font-size: 13px;
  color: #666;
}

.goods-subtotal {
  width: 70px;
  text-align: right;
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.fee-list {
  padding: 15px;
}

.fee-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.fee-row:last-child {
  margin-bottom: 0;
}

.fee-row.discount .fee-value {
  color: #67c23a;
}

.fee-row.total {
  padding-top: 12px;
  border-top: 1px solid #f5f5f5;
  margin-top: 12px;
  margin-bottom: 0;
}

.fee-label {
  font-size: 13px;
  color: #666;
}

.fee-row.total .fee-label {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.fee-value {
  font-size: 13px;
  color: #333;
}

.fee-row.total .fee-value {
  font-size: 18px;
  font-weight: 600;
  color: #ff6b00;
}

.order-info-list {
  padding: 15px;
}

.order-info-row {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.order-info-row:last-child {
  margin-bottom: 0;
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
}

.bottom-actions {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 12px 15px;
  background: #fff;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
}

.action-btn {
  padding: 10px 24px;
  border-radius: 20px;
  font-size: 14px;
}

.action-btn.cancel,
.action-btn.contact,
.action-btn.again {
  color: #666;
  border-color: #ddd;
}

.action-btn.pay,
.action-btn.confirm,
.action-btn.evaluate {
  background: linear-gradient(135deg, #ff6b00 0%, #ff8c33 100%);
  border: none;
}
</style>