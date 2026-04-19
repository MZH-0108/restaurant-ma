<template>
  <div class="restaurant-container">
    <!-- 顶部导航栏 -->
    <header class="header">
      <div class="header-content">
        <div class="logo">
          <span class="logo-icon">🍽️</span>
          <span class="logo-text">点餐系统</span>
        </div>
        <div class="user-info">
          <span class="welcome-text">欢迎，{{ userStore.userInfo?.username }}</span>
          <el-button type="text" @click="handleLogout">退出登录</el-button>
        </div>
      </div>
    </header>

    <!-- 商家信息区域 -->
    <div class="restaurant-info">
      <div class="restaurant-banner">
        <div class="restaurant-detail">
          <img 
            :src="restaurantInfo.logo" 
            :alt="restaurantInfo.name"
            class="restaurant-logo"
          />
          <div class="restaurant-text">
            <h1 class="restaurant-name">{{ restaurantInfo.name }}</h1>
            <div class="restaurant-tags">
              <el-tag v-for="tag in restaurantInfo.tags" :key="tag" size="small" class="tag">
                {{ tag }}
              </el-tag>
            </div>
            <div class="restaurant-meta">
              <span class="rating">⭐ {{ restaurantInfo.rating }}</span>
              <span class="sales">月售 {{ restaurantInfo.sales }}</span>
              <span class="delivery">配送约 {{ restaurantInfo.deliveryTime }}分钟</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="main-content">
      <div class="content-wrapper">
        <!-- 左侧分类菜单 -->
        <div class="category-sidebar">
          <div class="category-list">
            <div
              v-for="category in categories"
              :key="category.id"
              class="category-item"
              :class="{ active: activeCategoryId === category.id }"
              @click="selectCategory(category.id)"
            >
              <span class="category-name">{{ category.name }}</span>
              <el-badge 
                v-if="getCategoryTotalCount(category.id) > 0" 
                :value="getCategoryTotalCount(category.id)" 
                class="category-badge"
              />
            </div>
          </div>
        </div>

        <!-- 右侧菜品列表 -->
        <div class="dish-list-container">
          <div class="dish-category" v-for="category in categories" :key="category.id">
            <div class="category-title">{{ category.name }}</div>
            <div class="dish-list">
              <div
                v-for="dish in getDishesByCategory(category.id)"
                :key="dish.id"
                class="dish-item"
              >
                <img 
                  :src="dish.image" 
                  :alt="dish.name"
                  class="dish-image"
                />
                <div class="dish-info">
                  <h3 class="dish-name">{{ dish.name }}</h3>
                  <p class="dish-description">{{ dish.description }}</p>
                  <div class="dish-sales">月售{{ dish.sales }}</div>
                  <div class="dish-bottom">
                    <span class="dish-price">
                      <span class="price-symbol">¥</span>
                      <span class="price-value">{{ dish.price }}</span>
                    </span>
                    <div class="dish-actions">
                      <el-button
                        v-if="getCartItemQuantity(dish.id) > 0"
                        circle
                        size="small"
                        icon="Minus"
                        class="action-btn minus-btn"
                        @click="removeFromCart(dish)"
                      />
                      <span v-if="getCartItemQuantity(dish.id) > 0" class="quantity">
                        {{ getCartItemQuantity(dish.id) }}
                      </span>
                      <el-button
                        circle
                        size="small"
                        icon="Plus"
                        class="action-btn plus-btn"
                        @click="addToCart(dish)"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部购物车栏 -->
    <div class="cart-bar">
      <div class="cart-wrapper">
        <div class="cart-left" @click="toggleCartPanel">
          <div class="cart-icon-wrapper">
            <el-icon class="cart-icon"><ShoppingCart /></el-icon>
            <el-badge 
              v-if="cartStore.totalCount > 0" 
              :value="cartStore.totalCount" 
              class="cart-badge"
            />
          </div>
          <div class="cart-price">
            <span class="price-label">合计</span>
            <span class="price-value">¥{{ cartStore.totalPrice.toFixed(2) }}</span>
          </div>
        </div>
        <div class="cart-right">
          <el-button
            type="primary"
            class="checkout-btn"
            :class="{ disabled: cartStore.totalCount === 0 }"
            :disabled="cartStore.totalCount === 0"
            @click="handleCheckout"
          >
            {{ cartStore.totalCount > 0 ? '去结算' : '¥20起送' }}
          </el-button>
        </div>
      </div>
    </div>

    <!-- 购物车展开面板 -->
    <transition name="cart-panel">
      <div v-if="showCartPanel && cartStore.totalCount > 0" class="cart-panel">
        <div class="cart-panel-header">
          <span class="cart-panel-title">购物车</span>
          <el-button type="text" class="clear-btn" @click="handleClearCart">
            清空
          </el-button>
        </div>
        <div class="cart-panel-content">
          <div
            v-for="item in cartStore.cartItems"
            :key="item.id"
            class="cart-item"
          >
            <div class="cart-item-info">
              <span class="cart-item-name">{{ item.name }}</span>
              <span class="cart-item-price">¥{{ item.price }}</span>
            </div>
            <div class="cart-item-actions">
              <el-button
                circle
                size="small"
                icon="Minus"
                class="action-btn"
                @click="removeFromCart(item)"
              />
              <span class="quantity">{{ item.quantity }}</span>
              <el-button
                circle
                size="small"
                icon="Plus"
                class="action-btn"
                @click="addToCart(item)"
              />
            </div>
          </div>
        </div>
      </div>
    </transition>

    <!-- 遮罩层 -->
    <transition name="fade">
      <div 
        v-if="showCartPanel && cartStore.totalCount > 0" 
        class="overlay"
        @click="showCartPanel = false"
      ></div>
    </transition>

    <!-- 结算弹窗 -->
    <el-dialog
      v-model="showCheckoutDialog"
      title="确认订单"
      width="500px"
      :close-on-click-modal="false"
      class="checkout-dialog"
    >
      <div class="order-summary">
        <div class="order-section">
          <h3 class="section-title">商家信息</h3>
          <div class="restaurant-info-summary">
            <img :src="restaurantInfo.logo" class="small-logo" />
            <span class="restaurant-name">{{ restaurantInfo.name }}</span>
          </div>
        </div>
        
        <div class="order-section">
          <h3 class="section-title">订单详情</h3>
          <div class="order-items">
            <div v-for="item in cartStore.cartItems" :key="item.id" class="order-item">
              <div class="order-item-left">
                <span class="order-item-name">{{ item.name }}</span>
                <span class="order-item-quantity">x{{ item.quantity }}</span>
              </div>
              <span class="order-item-price">¥{{ (item.price * item.quantity).toFixed(2) }}</span>
            </div>
          </div>
        </div>
        
        <div class="order-section">
          <h3 class="section-title">配送信息</h3>
          <div class="delivery-info">
            <el-form :model="deliveryForm" label-width="80px">
              <el-form-item label="收货人">
                <el-input v-model="deliveryForm.name" placeholder="请输入收货人姓名" />
              </el-form-item>
              <el-form-item label="联系电话">
                <el-input v-model="deliveryForm.phone" placeholder="请输入联系电话" />
              </el-form-item>
              <el-form-item label="收货地址">
                <el-input
                  v-model="deliveryForm.address"
                  type="textarea"
                  :rows="2"
                  placeholder="请输入详细收货地址"
                />
              </el-form-item>
            </el-form>
          </div>
        </div>
        
        <div class="order-section">
          <h3 class="section-title">支付方式</h3>
          <el-radio-group v-model="paymentMethod" class="payment-options">
            <el-radio label="wechat">微信支付</el-radio>
            <el-radio label="alipay">支付宝</el-radio>
            <el-radio label="cash">货到付款</el-radio>
          </el-radio-group>
        </div>
        
        <div class="order-total">
          <div class="total-row">
            <span class="total-label">商品小计</span>
            <span class="total-value">¥{{ cartStore.totalPrice.toFixed(2) }}</span>
          </div>
          <div class="total-row">
            <span class="total-label">配送费</span>
            <span class="total-value">¥{{ deliveryFee.toFixed(2) }}</span>
          </div>
          <div class="total-row grand-total">
            <span class="total-label">合计</span>
            <span class="total-value grand-value">¥{{ (cartStore.totalPrice + deliveryFee).toFixed(2) }}</span>
          </div>
        </div>
      </div>
      
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showCheckoutDialog = false">取消</el-button>
          <el-button type="primary" @click="handleConfirmOrder" :loading="submitting">
            确认支付
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 订单成功提示弹窗 -->
    <el-dialog
      v-model="showSuccessDialog"
      title="下单成功"
      width="400px"
      :close-on-click-modal="false"
      class="success-dialog"
    >
      <div class="success-content">
        <div class="success-icon">
          <el-icon :size="60" color="#67c23a"><CircleCheck /></el-icon>
        </div>
        <h2 class="success-title">订单提交成功！</h2>
        <p class="success-text">感谢您的订单，商家正在为您准备美食</p>
        <p class="order-number">订单号：{{ orderNumber }}</p>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="handleSuccessClose">
            我知道了
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useCartStore } from '@/stores/cart'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ShoppingCart, CircleCheck } from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()
const cartStore = useCartStore()

const activeCategoryId = ref(1)
const showCartPanel = ref(false)
const showCheckoutDialog = ref(false)
const showSuccessDialog = ref(false)
const submitting = ref(false)
const paymentMethod = ref('wechat')
const orderNumber = ref('')
const deliveryFee = ref(5.0)

const deliveryForm = reactive({
  name: '',
  phone: '',
  address: ''
})

// 商家信息
const restaurantInfo = ref({
  name: '美味中餐厅',
  logo: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20restaurant%20logo%20with%20red%20and%20gold%20colors%20showing%20traditional%20Chinese%20food%20style&image_size=square',
  rating: 4.8,
  sales: 2856,
  deliveryTime: 35,
  tags: ['品质商家', '满减优惠', '新商家'],
  description: '正宗中华美食，精选优质食材，用心烹饪每一道菜品'
})

// 菜品分类
const categories = ref([
  { id: 1, name: '热销推荐' },
  { id: 2, name: '主食' },
  { id: 3, name: '热菜' },
  { id: 4, name: '凉菜' },
  { id: 5, name: '汤品' },
  { id: 6, name: '饮品' },
  { id: 7, name: '甜点' }
])

// 菜品数据
const dishes = ref([
  // 热销推荐
  { id: 1, categoryId: 1, name: '宫保鸡丁', price: 28, sales: 1256, description: '经典川菜，鸡肉嫩滑，花生酥脆', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20Kung%20Pao%20Chicken%20dish%20with%20chicken%20peanuts%20chili%20in%20white%20plate&image_size=square' },
  { id: 2, categoryId: 1, name: '红烧肉', price: 38, sales: 892, description: '肥而不腻，入口即化，经典家常菜', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20Braised%20Pork%20Belly%20with%20soy%20sauce%20caramelized%20in%20ceramic%20bowl&image_size=square' },
  { id: 3, categoryId: 1, name: '蛋炒饭', price: 12, sales: 2341, description: '粒粒分明，香气四溢', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20egg%20fried%20rice%20with%20green%20onions%20in%20white%20bowl&image_size=square' },
  
  // 主食
  { id: 4, categoryId: 2, name: '白米饭', price: 2, sales: 5678, description: '优质东北大米，香软可口', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=bowl%20of%20white%20steamed%20rice%20simple%20clean%20presentation&image_size=square' },
  { id: 5, categoryId: 2, name: '扬州炒饭', price: 18, sales: 1567, description: '配料丰富，色香味俱全', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Yangzhou%20fried%20rice%20with%20shrimp%20ham%20eggs%20vegetables%20in%20white%20plate&image_size=square' },
  { id: 6, categoryId: 2, name: '牛肉拉面', price: 22, sales: 1234, description: '手工拉面，汤鲜面劲', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Lanzhou%20beef%20noodle%20soup%20with%20sliced%20beef%20cilantro%20in%20bowl&image_size=square' },
  
  // 热菜
  { id: 7, categoryId: 3, name: '麻婆豆腐', price: 22, sales: 987, description: '麻辣鲜香，嫩而不碎', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Mapo%20Tofu%20Sichuan%20style%20spicy%20minced%20meat%20tofu%20in%20white%20bowl&image_size=square' },
  { id: 8, categoryId: 3, name: '糖醋里脊', price: 32, sales: 765, description: '外酥里嫩，酸甜可口', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sweet%20and%20Sour%20Pork%20Tenderloin%20with%20red%20sauce%20in%20white%20plate&image_size=square' },
  { id: 9, categoryId: 3, name: '水煮鱼', price: 48, sales: 543, description: '鱼肉鲜嫩，麻辣过瘾', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sichuan%20Shui%20Zhu%20Yu%20fish%20fillet%20in%20hot%20chili%20oil%20soup%20with%20sichuan%20peppercorn&image_size=square' },
  
  // 凉菜
  { id: 10, categoryId: 4, name: '凉拌黄瓜', price: 12, sales: 654, description: '清爽开胃，下酒好菜', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20cold%20cucumber%20salad%20with%20garlic%20vinegar%20sauce%20in%20white%20bowl&image_size=square' },
  { id: 11, categoryId: 4, name: '拍黄瓜', price: 10, sales: 876, description: '蒜香浓郁，酸辣爽口', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20smashed%20cucumber%20salad%20with%20chili%20garlic%20sauce%20in%20white%20plate&image_size=square' },
  { id: 12, categoryId: 4, name: '凉拌木耳', price: 15, sales: 432, description: '营养丰富，口感爽脆', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20cold%20wood%20ear%20mushroom%20salad%20with%20cilantro%20garlic%20sauce%20in%20white%20bowl&image_size=square' },
  
  // 汤品
  { id: 13, categoryId: 5, name: '紫菜蛋花汤', price: 8, sales: 1234, description: '营养美味，清淡可口', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20seaweed%20egg%20drop%20soup%20in%20white%20ceramic%20soup%20bowl&image_size=square' },
  { id: 14, categoryId: 5, name: '番茄鸡蛋汤', price: 10, sales: 987, description: '酸甜开胃，家常美味', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20tomato%20egg%20soup%20with%20fresh%20tomatoes%20eggs%20in%20white%20bowl&image_size=square' },
  { id: 15, categoryId: 5, name: '酸辣汤', price: 12, sales: 654, description: '酸辣开胃，暖身暖胃', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20hot%20and%20sour%20soup%20with%20tofu%20mushroom%20egg%20in%20white%20bowl&image_size=square' },
  
  // 饮品
  { id: 16, categoryId: 6, name: '可乐', price: 5, sales: 2345, description: '冰爽可乐', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=coca%20cola%20glass%20with%20ice%20cubes%20simple%20clean%20background&image_size=square' },
  { id: 17, categoryId: 6, name: '雪碧', price: 5, sales: 1876, description: '清新柠檬味', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=sprite%20glass%20with%20ice%20cubes%20lemon%20slice%20simple%20clean%20background&image_size=square' },
  { id: 18, categoryId: 6, name: '鲜榨橙汁', price: 12, sales: 987, description: '新鲜橙子现榨', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20orange%20juice%20in%20glass%20with%20orange%20slice%20and%20ice&image_size=square' },
  
  // 甜点
  { id: 19, categoryId: 7, name: '芒果布丁', price: 15, sales: 765, description: '香甜可口，入口即化', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=mango%20pudding%20in%20small%20glass%20cup%20topped%20with%20fresh%20mango%20slice&image_size=square' },
  { id: 20, categoryId: 7, name: '双皮奶', price: 12, sales: 543, description: '奶香浓郁，口感细腻', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20double%20skin%20milk%20pudding%20in%20white%20bowl%20smooth%20creamy&image_size=square' },
  { id: 21, categoryId: 7, name: '杨枝甘露', price: 18, sales: 321, description: '经典港式甜品', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Hong%20Kong%20style%20mango%20pomelo%20sago%20dessert%20in%20glass%20bowl&image_size=square' }
])

// 根据分类ID获取菜品
const getDishesByCategory = (categoryId) => {
  return dishes.value.filter(dish => dish.categoryId === categoryId)
}

// 获取购物车中某个分类的总数量
const getCategoryTotalCount = (categoryId) => {
  const categoryDishes = getDishesByCategory(categoryId)
  return categoryDishes.reduce((total, dish) => {
    const cartItem = cartStore.getCartItem(dish.id)
    return total + (cartItem ? cartItem.quantity : 0)
  }, 0)
}

// 获取购物车中某个菜品的数量
const getCartItemQuantity = (dishId) => {
  const cartItem = cartStore.getCartItem(dishId)
  return cartItem ? cartItem.quantity : 0
}

// 选择分类
const selectCategory = (categoryId) => {
  activeCategoryId.value = categoryId
}

// 添加到购物车
const addToCart = (dish) => {
  cartStore.addToCart(dish)
}

// 从购物车移除
const removeFromCart = (dish) => {
  cartStore.removeFromCart(dish.id)
}

// 切换购物车面板
const toggleCartPanel = () => {
  if (cartStore.totalCount > 0) {
    showCartPanel.value = !showCartPanel.value
  }
}

// 清空购物车
const handleClearCart = () => {
  ElMessageBox.confirm('确定要清空购物车吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    cartStore.clearCart()
    showCartPanel.value = false
    ElMessage.success('购物车已清空')
  }).catch(() => {})
}

// 结算
const handleCheckout = () => {
  if (cartStore.totalCount > 0) {
    showCartPanel.value = false
    showCheckoutDialog.value = true
  }
}

// 确认订单
const handleConfirmOrder = () => {
  if (!deliveryForm.name || !deliveryForm.phone || !deliveryForm.address) {
    ElMessage.warning('请填写完整的配送信息')
    return
  }
  
  submitting.value = true
  
  setTimeout(() => {
    submitting.value = false
    showCheckoutDialog.value = false
    
    // 生成订单号
    const timestamp = Date.now().toString()
    orderNumber.value = 'ORD' + timestamp.slice(-10)
    
    // 清空购物车
    cartStore.clearCart()
    showCartPanel.value = false
    
    // 显示成功弹窗
    showSuccessDialog.value = true
  }, 1000)
}

// 成功弹窗关闭
const handleSuccessClose = () => {
  showSuccessDialog.value = false
  // 重置配送信息
  deliveryForm.name = ''
  deliveryForm.phone = ''
  deliveryForm.address = ''
}

// 退出登录
const handleLogout = () => {
  ElMessageBox.confirm('确定要退出登录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    userStore.logout()
    cartStore.clearCart()
    router.push('/login')
    ElMessage.success('已退出登录')
  }).catch(() => {})
}

// 检查登录状态
onMounted(() => {
  userStore.checkLoginStatus()
})
</script>

<style scoped>
.restaurant-container {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 70px;
  position: relative;
}

/* 顶部导航 */
.header {
  background-color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 12px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-icon {
  font-size: 28px;
}

.logo-text {
  font-size: 20px;
  font-weight: 600;
  color: #ff6b00;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.welcome-text {
  color: #666;
  font-size: 14px;
}

/* 商家信息 */
.restaurant-info {
  background: linear-gradient(135deg, #ff6b00 0%, #ff8c33 100%);
  padding: 20px 0;
}

.restaurant-banner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.restaurant-detail {
  display: flex;
  align-items: flex-start;
  gap: 20px;
}

.restaurant-logo {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  object-fit: cover;
  border: 2px solid #fff;
}

.restaurant-text {
  flex: 1;
  color: #fff;
}

.restaurant-name {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 10px;
}

.restaurant-tags {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

.tag {
  background-color: rgba(255, 255, 255, 0.2);
  border: none;
  color: #fff;
}

.restaurant-meta {
  display: flex;
  gap: 20px;
  font-size: 14px;
  opacity: 0.9;
}

.rating {
  color: #ffd700;
  font-weight: 500;
}

/* 主要内容 */
.main-content {
  max-width: 1200px;
  margin: 20px auto;
  padding: 0 20px;
}

.content-wrapper {
  display: flex;
  background-color: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

/* 左侧分类 */
.category-sidebar {
  width: 120px;
  background-color: #f8f8f8;
  border-right: 1px solid #eee;
}

.category-list {
  padding: 10px 0;
}

.category-item {
  padding: 15px 10px;
  text-align: center;
  cursor: pointer;
  position: relative;
  transition: all 0.3s;
  font-size: 14px;
  color: #666;
}

.category-item:hover {
  background-color: #fff;
  color: #333;
}

.category-item.active {
  background-color: #fff;
  color: #ff6b00;
  font-weight: 500;
}

.category-item.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 20px;
  background-color: #ff6b00;
  border-radius: 0 2px 2px 0;
}

.category-name {
  display: block;
}

.category-badge {
  position: absolute;
  right: 5px;
  top: 10px;
}

/* 右侧菜品列表 */
.dish-list-container {
  flex: 1;
  padding: 15px;
  max-height: calc(100vh - 300px);
  overflow-y: auto;
}

.dish-category {
  margin-bottom: 20px;
}

.category-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  padding: 10px 0;
  border-bottom: 2px solid #ff6b00;
  margin-bottom: 15px;
}

.dish-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.dish-item {
  display: flex;
  gap: 15px;
  padding: 10px;
  border-radius: 8px;
  transition: background-color 0.3s;
}

.dish-item:hover {
  background-color: #f9f9f9;
}

.dish-image {
  width: 90px;
  height: 90px;
  border-radius: 8px;
  object-fit: cover;
}

.dish-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.dish-name {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 5px;
}

.dish-description {
  font-size: 12px;
  color: #999;
  margin-bottom: 5px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dish-sales {
  font-size: 12px;
  color: #999;
}

.dish-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.dish-price {
  display: flex;
  align-items: baseline;
}

.price-symbol {
  font-size: 12px;
  color: #ff6b00;
}

.price-value {
  font-size: 18px;
  font-weight: 600;
  color: #ff6b00;
}

.dish-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.quantity {
  font-size: 14px;
  font-weight: 500;
  min-width: 20px;
  text-align: center;
}

.action-btn {
  transition: all 0.3s;
}

.plus-btn {
  background-color: #ff6b00;
  border-color: #ff6b00;
  color: #fff;
}

.plus-btn:hover {
  background-color: #e65c00;
  border-color: #e65c00;
}

.minus-btn {
  background-color: #fff;
  border-color: #ddd;
  color: #666;
}

.minus-btn:hover {
  border-color: #ff6b00;
  color: #ff6b00;
}

/* 底部购物车栏 */
.cart-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: #fff;
  box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.1);
  z-index: 1000;
}

.cart-wrapper {
  max-width: 1200px;
  margin: 0 auto;
  padding: 10px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.cart-left {
  display: flex;
  align-items: center;
  gap: 15px;
  cursor: pointer;
}

.cart-icon-wrapper {
  position: relative;
  width: 50px;
  height: 50px;
  background-color: #ff6b00;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: all 0.3s;
}

.cart-icon-wrapper:hover {
  background-color: #e65c00;
}

.cart-icon {
  font-size: 24px;
  color: #fff;
}

.cart-badge {
  position: absolute;
  top: -5px;
  right: -5px;
}

.cart-price {
  display: flex;
  flex-direction: column;
}

.price-label {
  font-size: 12px;
  color: #999;
}

.price-value {
  font-size: 20px;
  font-weight: 600;
  color: #ff6b00;
}

.cart-right {
  display: flex;
  align-items: center;
}

.checkout-btn {
  padding: 12px 30px;
  font-size: 16px;
  font-weight: 500;
  background-color: #ff6b00;
  border-color: #ff6b00;
  border-radius: 25px;
}

.checkout-btn:hover,
.checkout-btn:focus {
  background-color: #e65c00;
  border-color: #e65c00;
}

.checkout-btn.disabled {
  background-color: #ccc;
  border-color: #ccc;
  cursor: not-allowed;
}

/* 购物车面板 */
.cart-panel {
  position: fixed;
  bottom: 70px;
  left: 0;
  right: 0;
  max-width: 1200px;
  margin: 0 auto;
  background-color: #fff;
  border-radius: 12px 12px 0 0;
  box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.1);
  z-index: 999;
  max-height: 300px;
  overflow: hidden;
}

.cart-panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid #eee;
}

.cart-panel-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.clear-btn {
  color: #999;
  font-size: 14px;
}

.clear-btn:hover {
  color: #ff6b00;
}

.cart-panel-content {
  padding: 10px 20px;
  max-height: 200px;
  overflow-y: auto;
}

.cart-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f5f5f5;
}

.cart-item:last-child {
  border-bottom: none;
}

.cart-item-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.cart-item-name {
  font-size: 14px;
  color: #333;
}

.cart-item-price {
  font-size: 14px;
  font-weight: 500;
  color: #ff6b00;
}

.cart-item-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

/* 遮罩层 */
.overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 70px;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 998;
}

/* 过渡动画 */
.cart-panel-enter-active,
.cart-panel-leave-active {
  transition: all 0.3s ease;
}

.cart-panel-enter-from,
.cart-panel-leave-to {
  transform: translateY(100%);
  opacity: 0;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 订单弹窗样式 */
.order-summary {
  padding: 10px 0;
}

.order-section {
  margin-bottom: 20px;
}

.section-title {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
  padding-left: 10px;
  border-left: 3px solid #ff6b00;
}

.restaurant-info-summary {
  display: flex;
  align-items: center;
  gap: 10px;
}

.small-logo {
  width: 40px;
  height: 40px;
  border-radius: 4px;
  object-fit: cover;
}

.order-items {
  background-color: #f9f9f9;
  border-radius: 8px;
  padding: 10px 15px;
}

.order-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #eee;
}

.order-item:last-child {
  border-bottom: none;
}

.order-item-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.order-item-name {
  font-size: 14px;
  color: #333;
}

.order-item-quantity {
  font-size: 12px;
  color: #999;
}

.order-item-price {
  font-size: 14px;
  font-weight: 500;
  color: #ff6b00;
}

.delivery-info {
  background-color: #f9f9f9;
  border-radius: 8px;
  padding: 15px;
}

.payment-options {
  display: flex;
  gap: 20px;
}

.order-total {
  border-top: 1px solid #eee;
  padding-top: 15px;
}

.total-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  font-size: 14px;
}

.total-label {
  color: #666;
}

.total-value {
  color: #333;
}

.grand-total {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px dashed #eee;
}

.grand-value {
  font-size: 18px;
  font-weight: 600;
  color: #ff6b00;
}

/* 成功弹窗 */
.success-content {
  text-align: center;
  padding: 20px 0;
}

.success-icon {
  margin-bottom: 20px;
}

.success-title {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin-bottom: 10px;
}

.success-text {
  font-size: 14px;
  color: #666;
  margin-bottom: 15px;
}

.order-number {
  font-size: 14px;
  color: #ff6b00;
  font-weight: 500;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

/* 响应式 */
@media (max-width: 768px) {
  .content-wrapper {
    flex-direction: column;
  }
  
  .category-sidebar {
    width: 100%;
    border-right: none;
    border-bottom: 1px solid #eee;
  }
  
  .category-list {
    display: flex;
    overflow-x: auto;
    padding: 10px;
    gap: 10px;
  }
  
  .category-item {
    flex-shrink: 0;
    padding: 8px 15px;
    border-radius: 20px;
    background-color: #f5f5f5;
  }
  
  .category-item.active {
    background-color: #ff6b00;
    color: #fff;
  }
  
  .category-item.active::before {
    display: none;
  }
  
  .restaurant-detail {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  
  .restaurant-tags {
    justify-content: center;
  }
  
  .restaurant-meta {
    justify-content: center;
  }
  
  .dish-list-container {
    max-height: none;
  }
}
</style>