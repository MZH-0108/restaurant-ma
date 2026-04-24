<template>
  <div class="restaurant-container">
    <!-- 顶部定位栏 -->
    <div class="location-bar">
      <div class="location-section" @click="showLocationTip">
        <el-icon class="location-icon"><Location /></el-icon>
        <span class="location-text">{{ currentLocation }}</span>
        <el-icon class="arrow-icon"><ArrowDown /></el-icon>
      </div>
      <div class="search-bar" @click="showSearchModal">
        <el-icon class="search-icon"><Search /></el-icon>
        <span class="search-placeholder">搜索商品</span>
      </div>
    </div>

    <!-- 商家信息区域 -->
    <div class="restaurant-info">
      <div class="restaurant-banner">
        <div class="banner-img">
          <div class="banner-pattern"></div>
          <div class="banner-decoration">
            <div class="deco-circle deco-1"></div>
            <div class="deco-circle deco-2"></div>
            <div class="deco-circle deco-3"></div>
            <div class="deco-food food-1">🍜</div>
            <div class="deco-food food-2">🥘</div>
            <div class="deco-food food-3">🍚</div>
          </div>
          <div class="banner-overlay"></div>
        </div>
        <div class="restaurant-detail">
          <div class="logo-wrapper">
            <img 
              :src="restaurantInfo.logo" 
              :alt="restaurantInfo.name"
              class="restaurant-logo"
            />
            <div class="brand-badge">品牌</div>
          </div>
          <div class="restaurant-text">
            <h1 class="restaurant-name">
              {{ restaurantInfo.name }}
              <el-tag v-if="restaurantInfo.isNew" size="small" type="danger">新店</el-tag>
            </h1>
            <div class="rating-bar">
              <span class="rating">
                <el-icon><Star /></el-icon>
                {{ restaurantInfo.rating }}
              </span>
              <span class="score-label">商家评分</span>
              <span class="divider">|</span>
              <span class="month-sales">月售{{ restaurantInfo.sales }}单</span>
            </div>
            <div class="delivery-info">
              <div class="delivery-item">
                <span class="delivery-label">配送时间</span>
                <span class="delivery-value">{{ restaurantInfo.deliveryTime }}分钟</span>
              </div>
              <span class="divider">|</span>
              <div class="delivery-item">
                <span class="delivery-label">起送</span>
                <span class="delivery-value">¥{{ restaurantInfo.minDelivery }}</span>
              </div>
              <span class="divider">|</span>
              <div class="delivery-item">
                <span class="delivery-label">配送费</span>
                <span class="delivery-value">¥{{ restaurantInfo.deliveryFee }}</span>
              </div>
            </div>
            <div class="promo-tags" v-if="restaurantInfo.promotions.length > 0">
              <div class="promo-item" v-for="(promo, index) in restaurantInfo.promotions.slice(0, 3)" :key="index">
                <span class="promo-label" :class="promo.type">{{ promo.label }}</span>
                <span class="promo-text">{{ promo.text }}</span>
              </div>
              <el-button type="text" size="small" class="more-promo" v-if="restaurantInfo.promotions.length > 3">
                {{ restaurantInfo.promotions.length - 3 }}个优惠
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 顶部广告条 -->
    <div class="ad-banner">
      <div class="ad-content">
        <el-icon><Ticket /></el-icon>
        <span class="ad-text">新用户专享：首单立减15元，满30减5</span>
      </div>
    </div>

    <!-- 分类Tab栏 -->
    <div class="category-tabs" ref="tabsContainer">
      <div class="tabs-wrapper">
        <div
          v-for="category in categories"
          :key="category.id"
          class="tab-item"
          :class="{ active: activeCategoryId === category.id }"
          @click="selectCategory(category.id)"
        >
          <span class="tab-text">{{ category.name }}</span>
          <el-badge 
            v-if="getCategoryTotalCount(category.id) > 0" 
            :value="getCategoryTotalCount(category.id)" 
            class="tab-badge"
          />
          <div class="tab-indicator" v-if="activeCategoryId === category.id"></div>
        </div>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="main-content">
      <div class="content-wrapper">
        <!-- 左侧分类菜单（仅PC端显示） -->
        <div class="category-sidebar" v-if="!isMobile">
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
        <div class="dish-list-container" ref="dishContainer">
          <div 
            v-for="category in categories" 
            :key="category.id" 
            class="dish-category"
            :data-category-id="category.id"
            ref="categorySections"
          >
            <div class="category-title-bar">
              <div class="category-title">{{ category.name }}</div>
              <div class="category-desc" v-if="category.desc">{{ category.desc }}</div>
            </div>
            <div class="dish-grid">
              <div
                v-for="dish in getDishesByCategory(category.id)"
                :key="dish.id"
                class="dish-card"
                @click="showDishDetail(dish)"
              >
                <div class="dish-img-wrapper">
                  <img 
                    :src="dish.image" 
                    :alt="dish.name"
                    class="dish-image"
                  />
                  <div class="dish-badge" v-if="dish.isHot">
                    <el-icon><Star /></el-icon>
                    热销
                  </div>
                  <div class="dish-badge new" v-else-if="dish.isNew">
                    新品
                  </div>
                  <div class="dish-tag" v-if="dish.tag">{{ dish.tag }}</div>
                </div>
                <div class="dish-info" @click.stop>
                  <h3 class="dish-name">{{ dish.name }}</h3>
                  <p class="dish-description">{{ dish.description }}</p>
                  <div class="dish-sales">月售{{ dish.sales }}</div>
                  <div class="dish-bottom">
                    <div class="price-wrapper">
                      <span class="current-price">
                        <span class="price-symbol">¥</span>
                        <span class="price-value">{{ dish.price }}</span>
                      </span>
                      <span class="original-price" v-if="dish.originalPrice">
                        ¥{{ dish.originalPrice }}
                      </span>
                    </div>
                    <div class="dish-actions">
                      <el-button
                        v-if="getCartItemQuantity(dish.id) > 0"
                        circle
                        size="small"
                        class="action-btn minus-btn"
                        @click.stop="removeFromCart(dish)"
                      >
                        <el-icon><Minus /></el-icon>
                      </el-button>
                      <span v-if="getCartItemQuantity(dish.id) > 0" class="quantity">
                        {{ getCartItemQuantity(dish.id) }}
                      </span>
                      <el-button
                        circle
                        size="small"
                        class="action-btn plus-btn"
                        @click.stop="addToCart(dish)"
                      >
                        <el-icon><Plus /></el-icon>
                      </el-button>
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
          <div class="cart-icon-wrapper" :class="{ 'has-items': cartStore.totalCount > 0 }">
            <el-icon class="cart-icon"><ShoppingCart /></el-icon>
            <el-badge 
              v-if="cartStore.totalCount > 0" 
              :value="cartStore.totalCount" 
              class="cart-badge"
            />
          </div>
          <div class="cart-price-wrapper">
            <div class="cart-price">
              <span class="price-symbol">¥</span>
              <span class="price-value">{{ cartStore.totalPrice.toFixed(2) }}</span>
            </div>
            <div class="delivery-tip" v-if="cartStore.totalPrice > 0">
              另需配送费¥{{ restaurantInfo.deliveryFee }}
            </div>
            <div class="delivery-tip" v-else>
              未选购商品
            </div>
          </div>
        </div>
        <div class="cart-right">
          <el-button
            class="checkout-btn"
            :class="{ 
              disabled: cartStore.totalPrice < restaurantInfo.minDelivery,
              'can-checkout': cartStore.totalPrice >= restaurantInfo.minDelivery && cartStore.totalCount > 0
            }"
            :disabled="cartStore.totalPrice < restaurantInfo.minDelivery"
            @click="handleCheckout"
          >
            <template v-if="cartStore.totalCount === 0">
              ¥{{ restaurantInfo.minDelivery }}起送
            </template>
            <template v-else-if="cartStore.totalPrice < restaurantInfo.minDelivery">
              还差¥{{ (restaurantInfo.minDelivery - cartStore.totalPrice).toFixed(2) }}起送
            </template>
            <template v-else>
              去结算
            </template>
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
            <el-icon><Delete /></el-icon>
            清空
          </el-button>
        </div>
        <div class="cart-panel-content">
          <div
            v-for="item in cartStore.cartItems"
            :key="item.id"
            class="cart-item"
          >
            <img :src="item.image" :alt="item.name" class="cart-item-img" />
            <div class="cart-item-info">
              <span class="cart-item-name">{{ item.name }}</span>
              <span class="cart-item-price">¥{{ item.price }}</span>
            </div>
            <div class="cart-item-actions">
              <el-button
                circle
                size="small"
                class="action-btn"
                @click="removeFromCart(item)"
              >
                <el-icon><Minus /></el-icon>
              </el-button>
              <span class="quantity">{{ item.quantity }}</span>
              <el-button
                circle
                size="small"
                class="action-btn plus"
                @click="addToCart(item)"
              >
                <el-icon><Plus /></el-icon>
              </el-button>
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

    <!-- 菜品详情弹窗 -->
    <el-dialog
      v-model="showDishDialog"
      :show-close="false"
      custom-class="dish-detail-dialog"
      width="90%"
      :close-on-click-modal="true"
    >
      <div class="dish-detail-content" v-if="selectedDish">
        <div class="detail-img-wrapper">
          <img :src="selectedDish.image" :alt="selectedDish.name" class="detail-image" />
          <div class="detail-close" @click="showDishDialog = false">
            <el-icon><Close /></el-icon>
          </div>
          <div class="detail-badges">
            <div class="badge-item" v-if="selectedDish.isHot">
              <el-icon><Star /></el-icon>
              热销
            </div>
            <div class="badge-item new" v-else-if="selectedDish.isNew">
              新品
            </div>
          </div>
        </div>
        <div class="detail-info">
          <h2 class="detail-name">{{ selectedDish.name }}</h2>
          <p class="detail-desc">{{ selectedDish.description }}</p>
          <div class="detail-meta">
            <span class="meta-item">月售{{ selectedDish.sales }}</span>
            <span class="meta-item" v-if="selectedDish.tag">{{ selectedDish.tag }}</span>
          </div>
          <div class="detail-price-wrapper">
            <span class="detail-current-price">
              <span class="symbol">¥</span>
              <span class="value">{{ selectedDish.price }}</span>
            </span>
            <span class="detail-original-price" v-if="selectedDish.originalPrice">
              ¥{{ selectedDish.originalPrice }}
            </span>
          </div>
          <div class="detail-action">
            <div class="action-left">
              <el-button
                v-if="getCartItemQuantity(selectedDish.id) > 0"
                circle
                size="large"
                class="detail-action-btn minus"
                @click="removeFromCart(selectedDish)"
              >
                <el-icon><Minus /></el-icon>
              </el-button>
              <span v-if="getCartItemQuantity(selectedDish.id) > 0" class="detail-quantity">
                {{ getCartItemQuantity(selectedDish.id) }}
              </span>
              <el-button
                circle
                size="large"
                class="detail-action-btn plus"
                @click="addToCart(selectedDish)"
              >
                <el-icon><Plus /></el-icon>
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 结算弹窗 -->
    <el-dialog
      v-model="showCheckoutDialog"
      title="确认订单"
      width="90%"
      :close-on-click-modal="false"
      custom-class="checkout-dialog"
      :scroll-lock="true"
    >
      <!-- 配送方式标签页 -->
      <div class="delivery-tabs-wrapper">
        <div class="delivery-tabs">
          <div 
            class="delivery-tab-item" 
            :class="{ active: deliveryType === 'takeout' }"
            @click="deliveryType = 'takeout'"
          >
            <el-icon class="tab-icon"><Van /></el-icon>
            <span class="tab-text">外卖配送</span>
            <span class="tab-desc">预计{{ restaurantInfo.deliveryTime }}分钟送达</span>
          </div>
          <div 
            class="delivery-tab-item" 
            :class="{ active: deliveryType === 'pickup' }"
            @click="deliveryType = 'pickup'"
          >
            <el-icon class="tab-icon"><Shop /></el-icon>
            <span class="tab-text">到店自取</span>
            <span class="tab-desc">预计15分钟后可取</span>
          </div>
        </div>
      </div>

      <div class="checkout-content">
        <!-- 外卖配送内容 -->
        <div v-if="deliveryType === 'takeout'" class="takeout-content">
          <!-- 收货地址 -->
          <div class="address-section">
            <div class="section-header">
              <span class="section-title">收货地址</span>
              <el-button type="text" size="small" class="manage-btn" @click="goToAddresses">
                管理
              </el-button>
            </div>
            <div class="address-list">
              <div 
                v-if="orderStore.addresses.length === 0" 
                class="add-address-card"
                @click="goToAddresses"
              >
                <el-icon class="add-icon"><Plus /></el-icon>
                <span class="add-text">添加收货地址</span>
              </div>
              <template v-else>
                <div
                  v-if="!showAllAddresses"
                  class="address-item selected"
                  @click="selectAddress(defaultAddress?.id)"
                >
                  <div class="address-content">
                    <div class="address-header">
                      <span class="address-name">{{ defaultAddress?.name }}</span>
                      <span class="address-phone">{{ defaultAddress?.phone }}</span>
                      <el-tag v-if="defaultAddress?.isDefault" size="small" type="danger">默认</el-tag>
                      <el-tag v-if="defaultAddress?.tag" size="small">{{ defaultAddress?.tag }}</el-tag>
                    </div>
                    <div class="address-detail">
                      {{ defaultAddress?.province }}{{ defaultAddress?.city }}{{ defaultAddress?.district }}{{ defaultAddress?.detail }}
                    </div>
                  </div>
                </div>
                <div
                  v-if="showAllAddresses"
                  v-for="address in orderStore.addresses"
                  :key="address.id"
                  class="address-item"
                  :class="{ selected: selectedAddressId === address.id }"
                  @click="selectAddress(address.id)"
                >
                  <div class="address-content">
                    <div class="address-header">
                      <span class="address-name">{{ address.name }}</span>
                      <span class="address-phone">{{ address.phone }}</span>
                      <el-tag v-if="address.isDefault" size="small" type="danger">默认</el-tag>
                      <el-tag v-if="address.tag" size="small">{{ address.tag }}</el-tag>
                    </div>
                    <div class="address-detail">
                      {{ address.province }}{{ address.city }}{{ address.district }}{{ address.detail }}
                    </div>
                  </div>
                  <el-radio :model-value="selectedAddressId" :value="address.id" class="address-radio"></el-radio>
                </div>
                <div 
                  v-if="orderStore.addresses.length > 1"
                  class="toggle-address-btn"
                  @click="showAllAddresses = !showAllAddresses"
                >
                  <span>{{ showAllAddresses ? '收起' : `还有 ${orderStore.addresses.length - 1} 个地址` }}</span>
                  <el-icon :class="{ rotated: showAllAddresses }"><ArrowDown /></el-icon>
                </div>
              </template>
            </div>
          </div>

          <!-- 配送时间 -->
          <div class="delivery-time-section">
            <div class="section-header">
              <span class="section-title">配送时间</span>
            </div>
            <div class="delivery-time-tabs">
              <div 
                class="time-tab-item" 
                :class="{ active: deliveryTimeType === 'asap' }"
                @click="deliveryTimeType = 'asap'"
              >
                <span class="time-tab-text">立即配送</span>
                <span class="time-tab-desc">预计{{ restaurantInfo.deliveryTime }}分钟送达</span>
              </div>
              <div 
                class="time-tab-item" 
                :class="{ active: deliveryTimeType === 'schedule' }"
                @click="deliveryTimeType = 'schedule'"
              >
                <span class="time-tab-text">预约配送</span>
                <span class="time-tab-desc">选择配送时间</span>
              </div>
            </div>
            <div v-if="deliveryTimeType === 'schedule'" class="schedule-time-wrapper">
              <el-select v-model="scheduledTime" placeholder="请选择预约时间" style="width: 100%;" size="large">
                <el-option-group v-for="(group, index) in scheduleTimeGroups" :key="index" :label="group.label">
                  <el-option 
                    v-for="time in group.times" 
                    :key="time.value" 
                    :label="time.label" 
                    :value="time.value"
                  />
                </el-option-group>
              </el-select>
            </div>
          </div>
        </div>

        <!-- 到店自取内容 -->
        <div v-else class="pickup-content">
          <!-- 取餐地址 -->
          <div class="pickup-section">
            <div class="section-header">
              <span class="section-title">取餐地址</span>
            </div>
            <div class="pickup-info-card">
              <div class="pickup-location">
                <img :src="restaurantInfo.logo" :alt="restaurantInfo.name" class="shop-logo" />
                <div class="location-detail">
                  <span class="shop-name">{{ restaurantInfo.name }}</span>
                  <span class="shop-address">北京市朝阳区xxx街道xxx号</span>
                </div>
                <div class="location-distance">
                  <span class="distance">0.5km</span>
                </div>
              </div>
              <div class="pickup-time-section">
                <div class="section-header">
                  <span class="section-title">取餐时间</span>
                </div>
                <div class="pickup-time-options">
                  <div 
                    class="time-option" 
                    :class="{ active: pickupTime === 'asap' }"
                    @click="pickupTime = 'asap'"
                  >
                    <span class="time-option-text">尽快取餐</span>
                    <span class="time-option-desc">约15分钟后</span>
                  </div>
                  <div 
                    class="time-option" 
                    :class="{ active: pickupTime === '15min' }"
                    @click="pickupTime = '15min'"
                  >
                    <span class="time-option-text">15分钟后</span>
                  </div>
                  <div 
                    class="time-option" 
                    :class="{ active: pickupTime === '30min' }"
                    @click="pickupTime = '30min'"
                  >
                    <span class="time-option-text">30分钟后</span>
                  </div>
                  <div 
                    class="time-option" 
                    :class="{ active: pickupTime === '1hour' }"
                    @click="pickupTime = '1hour'"
                  >
                    <span class="time-option-text">1小时后</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 订单商品 -->
        <div class="order-goods-section">
          <div class="section-header">
            <span class="section-title">订单商品</span>
          </div>
          <div class="goods-list">
            <div 
              v-for="item in cartStore.cartItems" 
              :key="item.id" 
              class="goods-item"
              @click="showDishDetail(item)"
            >
              <img :src="item.image" :alt="item.name" class="goods-img" />
              <div class="goods-info">
                <span class="goods-name">{{ item.name }}</span>
                <span class="goods-price">¥{{ item.price }}</span>
              </div>
              <div class="goods-right">
                <span class="goods-quantity">x{{ item.quantity }}</span>
                <span class="goods-subtotal">¥{{ (item.price * item.quantity).toFixed(2) }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 费用明细 -->
        <div class="fee-section">
          <div class="section-header">
            <span class="section-title">费用明细</span>
          </div>
          <div class="fee-list">
            <div class="fee-row">
              <span class="fee-label">商品小计</span>
              <span class="fee-value">¥{{ cartStore.totalPrice.toFixed(2) }}</span>
            </div>
            <div class="fee-row" v-if="deliveryType === 'takeout'">
              <span class="fee-label">配送费</span>
              <span class="fee-value">¥{{ restaurantInfo.deliveryFee.toFixed(2) }}</span>
            </div>
            <div class="fee-row" v-if="packageFee > 0">
              <span class="fee-label">打包费</span>
              <span class="fee-value">¥{{ packageFee.toFixed(2) }}</span>
            </div>
            <div class="fee-row discount" v-if="discount > 0">
              <span class="fee-label">优惠券</span>
              <span class="fee-value">-¥{{ discount.toFixed(2) }}</span>
            </div>
            <div class="fee-row total">
              <span class="fee-label">实付金额</span>
              <span class="fee-value total-value">¥{{ totalAmount.toFixed(2) }}</span>
            </div>
          </div>
        </div>

        <!-- 支付方式 -->
        <div class="payment-section">
          <div class="section-header">
            <span class="section-title">支付方式</span>
          </div>
          <div class="payment-list">
            <div 
              class="payment-item" 
              :class="{ selected: paymentMethod === 'wechat' }"
              @click="paymentMethod = 'wechat'"
            >
              <div class="payment-icon wechat">
                <el-icon><ChatDotRound /></el-icon>
              </div>
              <span class="payment-name">微信支付</span>
              <span class="payment-tag">推荐</span>
              <el-radio :model-value="paymentMethod" value="wechat" class="payment-radio"></el-radio>
            </div>
            <div 
              class="payment-item" 
              :class="{ selected: paymentMethod === 'alipay' }"
              @click="paymentMethod = 'alipay'"
            >
              <div class="payment-icon alipay">
                <el-icon><Wallet /></el-icon>
              </div>
              <span class="payment-name">支付宝</span>
              <el-radio :model-value="paymentMethod" value="alipay" class="payment-radio"></el-radio>
            </div>
            <div 
              v-if="deliveryType === 'pickup'"
              class="payment-item" 
              :class="{ selected: paymentMethod === 'cash' }"
              @click="paymentMethod = 'cash'"
            >
              <div class="payment-icon cash">
                <el-icon><Money /></el-icon>
              </div>
              <span class="payment-name">到店支付</span>
              <el-radio :model-value="paymentMethod" value="cash" class="payment-radio"></el-radio>
            </div>
          </div>
        </div>
      </div>
      
      <template #footer>
        <div class="dialog-footer">
          <div class="footer-price">
            <span class="footer-label">合计</span>
            <span class="footer-value">¥{{ totalAmount.toFixed(2) }}</span>
          </div>
          <el-button @click="showCheckoutDialog = false" class="cancel-btn">
            取消
          </el-button>
          <el-button type="primary" @click="handleSubmitOrder" :loading="submitting" class="submit-btn">
            提交订单
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 订单成功提示弹窗 -->
    <el-dialog
      v-model="showSuccessDialog"
      :show-close="false"
      custom-class="success-dialog"
      width="90%"
      :close-on-click-modal="false"
    >
      <div class="success-content">
        <div class="success-icon-wrapper">
          <el-icon :size="60" color="#67c23a" class="success-icon"><CircleCheck /></el-icon>
        </div>
        <h2 class="success-title">下单成功！</h2>
        <p class="success-text">感谢您的订单，我们会尽快为您处理</p>
        <div class="order-info-card">
          <div class="info-row">
            <span class="info-label">订单编号</span>
            <span class="info-value">{{ orderNumber }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">订单金额</span>
            <span class="info-value price">¥{{ lastOrderAmount.toFixed(2) }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">支付方式</span>
            <span class="info-value">{{ getPaymentMethodText(paymentMethod) }}</span>
          </div>
        </div>
      </div>
      <template #footer>
        <div class="success-footer">
          <el-button @click="viewOrders" class="view-btn">
            查看订单
          </el-button>
          <el-button type="primary" @click="continueShopping" class="continue-btn">
            继续购物
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 搜索弹窗 -->
    <div v-if="showSearchDialog" class="search-overlay" @click="hideSearchModal">
      <div class="search-modal" @click.stop>
        <div class="search-modal-header">
          <div class="search-input-wrapper">
            <el-icon class="search-modal-icon"><Search /></el-icon>
            <el-input
              v-model="searchKeyword"
              placeholder="搜索菜品"
              size="large"
              class="search-modal-input"
              clearable
              @clear="clearSearch"
              @input="handleSearch"
              ref="searchInputRef"
            />
            <el-button type="text" @click="hideSearchModal" class="cancel-search-btn">取消</el-button>
          </div>
        </div>
        <div class="search-modal-content">
          <div v-if="searchKeyword && filteredSearchDishes.length === 0" class="search-empty">
            <p>没有找到相关菜品</p>
          </div>
          <div v-else-if="filteredSearchDishes.length > 0" class="search-results">
            <div 
              v-for="dish in filteredSearchDishes" 
              :key="dish.id" 
              class="search-result-item"
              @click="showDishDetail(dish)"
            >
              <img :src="dish.image" :alt="dish.name" class="search-dish-img" />
              <div class="search-dish-info">
                <span class="search-dish-name">{{ dish.name }}</span>
                <span class="search-dish-price">¥{{ dish.price }}</span>
              </div>
            </div>
          </div>
          <div v-else class="search-history">
            <div class="search-history-header">
              <span class="search-history-title">热门搜索</span>
              <el-button type="text" size="small" @click="clearHistory">
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
            <div class="search-history-tags">
              <div 
                v-for="(tag, index) in hotSearchTags" 
                :key="index" 
                class="search-tag"
                @click="searchKeyword = tag; handleSearch()"
              >
                {{ tag }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部导航栏 -->
    <div class="bottom-nav">
      <div class="nav-item active" @click="$router.push('/restaurant')">
        <el-icon class="nav-icon"><HomeFilled /></el-icon>
        <span class="nav-text">首页</span>
      </div>
      <div class="nav-item" @click="$router.push('/orders')">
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
import { ref, reactive, computed, onMounted, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useCartStore } from '@/stores/cart'
import { useOrderStore } from '@/stores/order'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  ShoppingCart, CircleCheck, Location, ArrowDown, Search, Star,
  Ticket, Minus, Plus, Delete, Close, Van, Shop,
  ChatDotRound, Wallet, Money, HomeFilled, Document, UserFilled
} from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()
const cartStore = useCartStore()
const orderStore = useOrderStore()

const isMobile = ref(window.innerWidth < 768)
const activeCategoryId = ref(1)
const showCartPanel = ref(false)
const showCheckoutDialog = ref(false)
const showSuccessDialog = ref(false)
const showDishDialog = ref(false)
const submitting = ref(false)
const selectedDish = ref(null)
const paymentMethod = ref('wechat')
const deliveryType = ref('takeout')
const pickupTime = ref('asap')
const deliveryTimeType = ref('asap')
const showAllAddresses = ref(false)
const orderNumber = ref('')
const lastOrderAmount = ref(0)
const packageFee = ref(2)
const discount = ref(0)
const selectedAddressId = ref(null)

const tabsContainer = ref(null)
const dishContainer = ref(null)
const categorySections = ref([])

const currentLocation = ref('北京市朝阳区')
const scheduledTime = ref(null)

// 搜索相关
const showSearchDialog = ref(false)
const searchKeyword = ref('')
const searchInputRef = ref(null)
const hotSearchTags = ref(['宫保鸡丁', '红烧肉', '蛋炒饭', '麻婆豆腐', '水煮鱼'])
const filteredSearchDishes = ref([])

const generateScheduleTimes = () => {
  const now = new Date()
  const hours = now.getHours()
  const minutes = now.getMinutes()
  
  const todayTimes = []
  const tomorrowTimes = []
  
  let startHour = hours
  let startMinute = Math.ceil(minutes / 30) * 30
  
  if (startMinute >= 60) {
    startMinute = 0
    startHour += 1
  }
  
  for (let h = startHour; h <= 22; h++) {
    const minStart = h === startHour ? startMinute : 0
    for (let m = minStart; m < 60; m += 30) {
      const hourStr = String(h).padStart(2, '0')
      const minStr = String(m).padStart(2, '0')
      todayTimes.push({
        label: `${hourStr}:${minStr}`,
        value: `today-${hourStr}${minStr}`
      })
    }
  }
  
  for (let h = 8; h <= 22; h++) {
    for (let m = 0; m < 60; m += 30) {
      const hourStr = String(h).padStart(2, '0')
      const minStr = String(m).padStart(2, '0')
      tomorrowTimes.push({
        label: `${hourStr}:${minStr}`,
        value: `tomorrow-${hourStr}${minStr}`
      })
    }
  }
  
  return [
    { label: '今天', times: todayTimes },
    { label: '明天', times: tomorrowTimes }
  ]
}

const scheduleTimeGroups = computed(() => generateScheduleTimes())

const defaultAddress = computed(() => {
  if (orderStore.addresses.length === 0) return null
  const defaultAddr = orderStore.addresses.find(a => a.isDefault)
  if (defaultAddr) return defaultAddr
  return orderStore.addresses[0]
})

const totalAmount = computed(() => {
  let total = cartStore.totalPrice
  if (deliveryType.value === 'takeout') {
    total += restaurantInfo.value.deliveryFee
  }
  total += packageFee.value
  total -= discount.value
  return Math.max(total, 0)
})

// 商家信息
const restaurantInfo = ref({
  name: '美味中餐厅',
  logo: 'https://picsum.photos/seed/restaurant-logo/200/200',
  rating: 4.8,
  sales: 2856,
  deliveryTime: 35,
  minDelivery: 20,
  deliveryFee: 5,
  isNew: true,
  promotions: [
    { type: 'new', label: '新', text: '新用户立减15元' },
    { type: 'full', label: '满', text: '满30减5' },
    { type: 'full', label: '满', text: '满50减10' },
    { type: 'discount', label: '折', text: '部分商品8折' }
  ]
})

// 菜品分类
const categories = ref([
  { id: 1, name: '热销推荐', desc: '大家都在点' },
  { id: 2, name: '主食', desc: '精选优质食材' },
  { id: 3, name: '热菜', desc: '大厨精心烹制' },
  { id: 4, name: '凉菜', desc: '清爽开胃' },
  { id: 5, name: '汤品', desc: '营养美味' },
  { id: 6, name: '饮品', desc: '冰爽解渴' },
  { id: 7, name: '甜点', desc: '甜蜜时光' }
])

// 菜品数据
const dishes = ref([
  // 热销推荐
  { id: 1, categoryId: 1, name: '宫保鸡丁', price: 28, originalPrice: 35, sales: 1256, description: '经典川菜，精选鸡胸肉，搭配花生米、干辣椒，鸡肉嫩滑，花生酥脆，麻辣鲜香', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20Kung%20Pao%20Chicken%20dish%20professional%20food%20photography%20chicken%20peanuts%20chili%20in%20white%20ceramic%20plate&image_size=square', isHot: true, tag: '招牌' },
  { id: 2, categoryId: 1, name: '红烧肉', price: 38, originalPrice: 48, sales: 892, description: '精选五花肉，采用传统工艺，肥而不腻，入口即化，经典家常菜', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20Braised%20Pork%20Belly%20professional%20food%20photography%20caramelized%20glaze%20in%20ceramic%20bowl%20gourmet%20presentation&image_size=square', isHot: true, tag: '必点' },
  { id: 3, categoryId: 1, name: '蛋炒饭', price: 12, sales: 2341, description: '粒粒分明，香气四溢，采用优质东北大米，搭配新鲜鸡蛋', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20egg%20fried%20rice%20professional%20food%20photography%20golden%20rice%20with%20green%20onions%20in%20white%20bowl&image_size=square', isHot: true },
  
  // 主食
  { id: 4, categoryId: 2, name: '白米饭', price: 2, sales: 5678, description: '优质东北大米，香软可口', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=bowl%20of%20white%20steamed%20rice%20professional%20food%20photography%20simple%20clean%20presentation&image_size=square' },
  { id: 5, categoryId: 2, name: '扬州炒饭', price: 18, sales: 1567, description: '配料丰富，色香味俱全，虾仁、火腿、鸡蛋、蔬菜', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Yangzhou%20fried%20rice%20professional%20food%20photography%20shrimp%20ham%20eggs%20vegetables%20in%20white%20plate%20gourmet&image_size=square', isNew: true },
  { id: 6, categoryId: 2, name: '牛肉拉面', price: 22, sales: 1234, description: '手工拉面，汤鲜面劲，大块牛肉', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Lanzhou%20beef%20noodle%20soup%20professional%20food%20photography%20sliced%20beef%20cilantro%20in%20bowl%20gourmet&image_size=square' },
  
  // 热菜
  { id: 7, categoryId: 3, name: '麻婆豆腐', price: 22, sales: 987, description: '麻辣鲜香，嫩而不碎，正宗川味', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Mapo%20Tofu%20Sichuan%20style%20professional%20food%20photography%20spicy%20minced%20meat%20tofu%20in%20white%20bowl&image_size=square', isHot: true },
  { id: 8, categoryId: 3, name: '糖醋里脊', price: 32, originalPrice: 38, sales: 765, description: '外酥里嫩，酸甜可口，经典鲁菜', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sweet%20and%20Sour%20Pork%20Tenderloin%20professional%20food%20photography%20red%20sauce%20in%20white%20plate%20gourmet&image_size=square', tag: '特价' },
  { id: 9, categoryId: 3, name: '水煮鱼', price: 48, sales: 543, description: '鱼肉鲜嫩，麻辣过瘾，精选草鱼', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sichuan%20Shui%20Zhu%20Yu%20fish%20fillet%20professional%20food%20photography%20hot%20chili%20oil%20soup%20gourmet&image_size=square' },
  
  // 凉菜
  { id: 10, categoryId: 4, name: '凉拌黄瓜', price: 12, sales: 654, description: '清爽开胃，下酒好菜，蒜香浓郁', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20cold%20cucumber%20salad%20professional%20food%20photography%20garlic%20vinegar%20sauce%20in%20white%20bowl&image_size=square' },
  { id: 11, categoryId: 4, name: '拍黄瓜', price: 10, sales: 876, description: '蒜香浓郁，酸辣爽口，开胃小菜', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20smashed%20cucumber%20salad%20professional%20food%20photography%20chili%20garlic%20sauce%20in%20white%20plate&image_size=square' },
  { id: 12, categoryId: 4, name: '凉拌木耳', price: 15, sales: 432, description: '营养丰富，口感爽脆，酸辣适中', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20cold%20wood%20ear%20mushroom%20salad%20professional%20food%20photography%20cilantro%20garlic%20sauce%20in%20white%20bowl&image_size=square' },
  
  // 汤品
  { id: 13, categoryId: 5, name: '紫菜蛋花汤', price: 8, sales: 1234, description: '营养美味，清淡可口，家常靓汤', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20seaweed%20egg%20drop%20soup%20professional%20food%20photography%20in%20white%20ceramic%20soup%20bowl&image_size=square' },
  { id: 14, categoryId: 5, name: '番茄鸡蛋汤', price: 10, sales: 987, description: '酸甜开胃，家常美味，营养丰富', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20tomato%20egg%20soup%20professional%20food%20photography%20fresh%20tomatoes%20eggs%20in%20white%20bowl&image_size=square' },
  { id: 15, categoryId: 5, name: '酸辣汤', price: 12, sales: 654, description: '酸辣开胃，暖身暖胃，配料丰富', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20hot%20and%20sour%20soup%20professional%20food%20photography%20tofu%20mushroom%20egg%20in%20white%20bowl&image_size=square' },
  
  // 饮品
  { id: 16, categoryId: 6, name: '可乐', price: 5, sales: 2345, description: '冰爽可乐，经典口味', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=coca%20cola%20glass%20with%20ice%20cubes%20professional%20product%20photography%20simple%20clean%20background&image_size=square' },
  { id: 17, categoryId: 6, name: '雪碧', price: 5, sales: 1876, description: '清新柠檬味，冰爽解渴', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=sprite%20glass%20with%20ice%20cubes%20lemon%20slice%20professional%20product%20photography&image_size=square' },
  { id: 18, categoryId: 6, name: '鲜榨橙汁', price: 12, sales: 987, description: '新鲜橙子现榨，维C满满', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20orange%20juice%20in%20glass%20with%20orange%20slice%20and%20ice%20professional%20food%20photography&image_size=square' },
  
  // 甜点
  { id: 19, categoryId: 7, name: '芒果布丁', price: 15, sales: 765, description: '香甜可口，入口即化，新鲜芒果', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=mango%20pudding%20in%20small%20glass%20cup%20topped%20with%20fresh%20mango%20slice%20professional%20food%20photography&image_size=square' },
  { id: 20, categoryId: 7, name: '双皮奶', price: 12, sales: 543, description: '奶香浓郁，口感细腻，经典港式', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20double%20skin%20milk%20pudding%20in%20white%20bowl%20smooth%20creamy%20professional%20food%20photography&image_size=square' },
  { id: 21, categoryId: 7, name: '杨枝甘露', price: 18, sales: 321, description: '经典港式甜品，芒果、西柚、西米', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Hong%20Kong%20style%20mango%20pomelo%20sago%20dessert%20in%20glass%20bowl%20professional%20food%20photography&image_size=square' },
  
  // 更多热销推荐
  { id: 22, categoryId: 1, name: '鱼香肉丝', price: 32, originalPrice: 38, sales: 756, description: '经典川菜，肉丝嫩滑，鱼香味浓郁，下饭神器', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20Yuxiang%20Shredded%20Pork%20with%20wood%20ear%20mushroom%20bamboo%20shoot%20professional%20food%20photography&image_size=square', isHot: true },
  { id: 23, categoryId: 1, name: '回锅肉', price: 35, originalPrice: 42, sales: 623, description: '四川名菜，五花肉肥而不腻，蒜苗飘香，经典下饭菜', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20Huiguorou%20twice%20cooked%20pork%20with%20garlic%20sprouts%20in%20white%20plate%20professional%20food%20photography&image_size=square', isHot: true, tag: '人气' },
  { id: 24, categoryId: 1, name: '剁椒鱼头', price: 68, originalPrice: 88, sales: 345, description: '湖南名菜，鱼头鲜嫩，剁椒香辣，汤汁浓郁', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20Duo%20Jiao%20Yu%20Tou%20steamed%20fish%20head%20with%20chopped%20red%20chili%20in%20large%20ceramic%20plate%20professional%20food%20photography&image_size=square', tag: '招牌' },
  
  // 更多主食
  { id: 25, categoryId: 2, name: '葱油拌面', price: 15, sales: 1876, description: '上海风味，葱油香浓，面条劲道', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20Scallion%20Oil%20Noodles%20Shanghai%20style%20with%20green%20onion%20in%20white%20bowl%20professional%20food%20photography&image_size=square', isNew: true },
  { id: 26, categoryId: 2, name: '炒河粉', price: 16, sales: 1456, description: '广东风味，河粉爽滑，蛋香浓郁', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20Stir%20Fried%20Rice%20Noodles%20Guangdong%20style%20with%20egg%20bean%20sprouts%20in%20white%20plate%20professional%20food%20photography&image_size=square' },
  { id: 27, categoryId: 2, name: '小笼包', price: 22, sales: 2345, description: '上海小笼包，皮薄馅大，汤汁鲜美', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20Xiaolongbao%20soup%20dumplings%20in%20bamboo%20steamer%20with%20vinegar%20dipping%20sauce%20professional%20food%20photography&image_size=square', isHot: true, tag: '人气' },
  
  // 更多热菜
  { id: 28, categoryId: 3, name: '干煸四季豆', price: 26, sales: 567, description: '经典川菜，四季豆干香，肉末酥脆', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20Dry%20Fried%20Green%20Beans%20Sichuan%20style%20with%20minced%20pork%20preserved%20vegetable%20in%20white%20plate%20professional%20food%20photography&image_size=square' },
  { id: 29, categoryId: 3, name: '宫保虾球', price: 48, originalPrice: 58, sales: 432, description: '创新川菜，大虾饱满，花生酥脆，酸甜微辣', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20Kung%20Pao%20Shrimp%20with%20peanuts%20dried%20chili%20in%20white%20ceramic%20bowl%20professional%20food%20photography&image_size=square', tag: '新品' },
  { id: 30, categoryId: 3, name: '蒜蓉粉丝蒸虾', price: 58, originalPrice: 68, sales: 321, description: '大虾开背，蒜蓉飘香，粉丝入味', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20Steamed%20Shrimp%20with%20Garlic%20and%20Vermicelli%20in%20large%20ceramic%20plate%20professional%20food%20photography&image_size=square', isNew: true },
  
  // 更多饮品
  { id: 31, categoryId: 6, name: '珍珠奶茶', price: 15, sales: 2567, description: '香浓奶茶，Q弹珍珠，经典口味', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Taiwanese%20bubble%20milk%20tea%20with%20tapioca%20pearls%20in%20plastic%20cup%20with%20straw%20professional%20product%20photography&image_size=square', isHot: true },
  { id: 32, categoryId: 6, name: '柠檬茶', price: 10, sales: 1876, description: '新鲜柠檬，茶香浓郁，冰爽解渴', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20lemon%20tea%20with%20fresh%20lemon%20slices%20ice%20cubes%20in%20glass%20professional%20product%20photography&image_size=square' },
  { id: 33, categoryId: 6, name: '酸梅汤', price: 8, sales: 1234, description: '传统配方，酸甜可口，消暑解渴', image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20sour%20plum%20drink%20Suantang%20in%20glass%20cup%20with%20ice%20and%20plum%20decoration%20professional%20product%20photography&image_size=square' }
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
  // 滚动到对应分类
  if (categorySections.value && categorySections.value.length > 0) {
    const section = categorySections.value.find((el, index) => {
      return categories.value[index].id === categoryId
    })
    if (section && dishContainer.value) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }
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
  if (cartStore.totalCount > 0 && cartStore.totalPrice >= restaurantInfo.value.minDelivery) {
    showCartPanel.value = false
    // 初始化选中地址
    const defaultAddress = orderStore.getDefaultAddress()
    selectedAddressId.value = defaultAddress ? defaultAddress.id : null
    showCheckoutDialog.value = true
  }
}

// 选择地址
const selectAddress = (addressId) => {
  selectedAddressId.value = addressId
}

// 跳转到地址管理
const goToAddresses = () => {
  router.push('/addresses')
}

// 获取支付方式文本
const getPaymentMethodText = (method) => {
  const map = {
    wechat: '微信支付',
    alipay: '支付宝',
    cash: '到店支付'
  }
  return map[method] || method
}

// 提交订单
const handleSubmitOrder = () => {
  // 验证
  if (deliveryType.value === 'takeout' && !selectedAddressId.value && orderStore.addresses.length > 0) {
    ElMessage.warning('请选择收货地址')
    return
  }
  
  submitting.value = true
  
  setTimeout(() => {
    submitting.value = false
    showCheckoutDialog.value = false
    
    // 生成订单号
    const timestamp = Date.now().toString()
    orderNumber.value = 'ORD' + timestamp.slice(-10)
    lastOrderAmount.value = totalAmount.value
    
    // 获取选中的地址
    const selectedAddress = orderStore.addresses.find(a => a.id === selectedAddressId.value)
    
    // 创建订单
    orderStore.createOrder({
      id: orderNumber.value,
      restaurantName: restaurantInfo.value.name,
      restaurantLogo: restaurantInfo.value.logo,
      items: [...cartStore.cartItems],
      totalAmount: totalAmount.value,
      subtotal: cartStore.totalPrice,
      deliveryFee: deliveryType.value === 'takeout' ? restaurantInfo.value.deliveryFee : 0,
      packageFee: packageFee.value,
      discount: discount.value,
      deliveryType: deliveryType.value,
      address: selectedAddress,
      paymentMethod: paymentMethod.value,
      pickupTime: deliveryType.value === 'pickup' ? pickupTime.value : null,
      createTime: new Date().toISOString(),
      status: 'paid'
    })
    
    // 清空购物车
    cartStore.clearCart()
    showCartPanel.value = false
    
    // 显示成功弹窗
    showSuccessDialog.value = true
  }, 1000)
}

// 查看订单
const viewOrders = () => {
  showSuccessDialog.value = false
  router.push('/orders')
}

// 继续购物
const continueShopping = () => {
  showSuccessDialog.value = false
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

// 显示菜品详情
const showDishDetail = (dish) => {
  selectedDish.value = dish
  showDishDialog.value = true
  if (showSearchDialog.value) {
    hideSearchModal()
  }
}

// 显示搜索弹窗
const showSearchModal = () => {
  showSearchDialog.value = true
  searchKeyword.value = ''
  filteredSearchDishes.value = []
  nextTick(() => {
    if (searchInputRef.value) {
      searchInputRef.value.focus()
    }
  })
}

// 隐藏搜索弹窗
const hideSearchModal = () => {
  showSearchDialog.value = false
}

// 处理搜索
const handleSearch = () => {
  if (!searchKeyword.value) {
    filteredSearchDishes.value = []
    return
  }
  
  const keyword = searchKeyword.value.toLowerCase()
  const allDishes = []
  
  categories.value.forEach(category => {
    category.dishes.forEach(dish => {
      if (dish.name.toLowerCase().includes(keyword) || 
          (dish.description && dish.description.toLowerCase().includes(keyword))) {
        allDishes.push(dish)
      }
    })
  })
  
  filteredSearchDishes.value = allDishes
}

// 清除搜索
const clearSearch = () => {
  searchKeyword.value = ''
  filteredSearchDishes.value = []
}

// 清除历史
const clearHistory = () => {
  ElMessage.info('搜索历史已清空')
}

// 显示定位提示
const showLocationTip = () => {
  ElMessage.info('定位功能开发中')
}

// 窗口大小变化监听
const handleResize = () => {
  isMobile.value = window.innerWidth < 768
}

window.addEventListener('resize', handleResize)

// 生成稳定的菜品图片URL（使用picsum.photos服务，以菜品ID为种子）
const getStableDishImage = (dishId) => {
  return `https://picsum.photos/seed/dish-${dishId}/300/300`
}

// 检查登录状态
onMounted(() => {
  userStore.checkLoginStatus()
  orderStore.loadAddresses()
  
  // 使用稳定的图片服务替换所有菜品图片
  dishes.value.forEach(dish => {
    dish.image = getStableDishImage(dish.id)
  })
})
</script>

<style scoped>
.restaurant-container {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 130px;
  position: relative;
}

/* 定位栏 */
.location-bar {
  display: flex;
  align-items: center;
  padding: 12px 15px;
  background: #fff;
  position: sticky;
  top: 0;
  z-index: 100;
  cursor: pointer;
}

.location-icon {
  font-size: 18px;
  color: #ff6b00;
}

.location-text {
  flex: 1;
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-left: 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.arrow-icon {
  font-size: 12px;
  color: #999;
  margin-right: 15px;
}

.search-bar {
  display: flex;
  align-items: center;
  flex: 1;
  max-width: 200px;
  padding: 8px 12px;
  background: #f5f5f5;
  border-radius: 20px;
}

.search-icon {
  font-size: 14px;
  color: #999;
}

.search-placeholder {
  font-size: 13px;
  color: #999;
  margin-left: 6px;
}

/* 商家信息 */
.restaurant-info {
  position: relative;
}

.restaurant-banner {
  position: relative;
  overflow: hidden;
}

.banner-img {
  height: 180px;
  background: linear-gradient(135deg, #ff6b00 0%, #ff8c33 30%, #ffa85c 60%, #ffc170 100%);
  position: relative;
  overflow: hidden;
}

.banner-pattern {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: 
    radial-gradient(circle at 20% 80%, rgba(255, 255, 255, 0.15) 0%, transparent 50%),
    radial-gradient(circle at 80% 20%, rgba(255, 255, 255, 0.1) 0%, transparent 40%),
    radial-gradient(circle at 50% 50%, rgba(255, 200, 100, 0.1) 0%, transparent 60%);
}

.banner-decoration {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.deco-circle {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  animation: float 6s ease-in-out infinite;
}

.deco-circle.deco-1 {
  width: 120px;
  height: 120px;
  top: -40px;
  right: -30px;
  animation-delay: 0s;
}

.deco-circle.deco-2 {
  width: 80px;
  height: 80px;
  top: 50%;
  right: 20%;
  animation-delay: 2s;
}

.deco-circle.deco-3 {
  width: 60px;
  height: 60px;
  bottom: -20px;
  left: 10%;
  animation-delay: 4s;
}

.deco-food {
  position: absolute;
  font-size: 28px;
  opacity: 0.3;
  animation: bounce 4s ease-in-out infinite;
}

.deco-food.food-1 {
  top: 20%;
  left: 10%;
  animation-delay: 0s;
}

.deco-food.food-2 {
  top: 30%;
  right: 15%;
  animation-delay: 1.5s;
}

.deco-food.food-3 {
  bottom: 40%;
  left: 25%;
  animation-delay: 3s;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-15px) rotate(5deg);
  }
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0) scale(1);
  }
  50% {
    transform: translateY(-10px) scale(1.1);
  }
}

.banner-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(to bottom, transparent 50%, rgba(0, 0, 0, 0.4) 100%);
}

.restaurant-detail {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 15px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-wrapper {
  position: relative;
}

.restaurant-logo {
  width: 64px;
  height: 64px;
  border-radius: 12px;
  object-fit: cover;
  border: 3px solid #fff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.brand-badge {
  position: absolute;
  bottom: -8px;
  left: 50%;
  transform: translateX(-50%);
  padding: 2px 8px;
  background: linear-gradient(135deg, #ff6b00, #ff8c33);
  color: #fff;
  font-size: 10px;
  border-radius: 10px;
  font-weight: 500;
}

.restaurant-text {
  flex: 1;
  color: #fff;
}

.restaurant-name {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 6px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.rating-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
}

.rating {
  display: flex;
  align-items: center;
  gap: 2px;
  font-size: 14px;
  color: #ffd700;
  font-weight: 500;
}

.rating .el-icon {
  font-size: 14px;
}

.score-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
}

.month-sales {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
}

.divider {
  color: rgba(255, 255, 255, 0.5);
}

.delivery-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.9);
}

.delivery-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.delivery-label {
  color: rgba(255, 255, 255, 0.7);
}

.promo-tags {
  margin-top: 8px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.promo-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
}

.promo-label {
  padding: 1px 4px;
  border-radius: 3px;
  font-weight: 500;
}

.promo-label.new {
  background: #ff6b00;
  color: #fff;
}

.promo-label.full {
  background: #ff4757;
  color: #fff;
}

.promo-label.discount {
  background: #ffa502;
  color: #fff;
}

.promo-text {
  color: rgba(255, 255, 255, 0.9);
}

.more-promo {
  color: rgba(255, 255, 255, 0.8);
  padding: 0;
}

/* 广告条 */
.ad-banner {
  background: linear-gradient(135deg, #fff5e6, #ffe4cc);
  margin: 10px 15px;
  padding: 10px 15px;
  border-radius: 8px;
  display: flex;
  align-items: center;
}

.ad-content {
  display: flex;
  align-items: center;
  gap: 8px;
}

.ad-content .el-icon {
  font-size: 16px;
  color: #ff6b00;
}

.ad-text {
  font-size: 13px;
  color: #ff6b00;
  font-weight: 500;
}

/* 分类Tab栏 */
.category-tabs {
  background: #fff;
  position: sticky;
  top: 45px;
  z-index: 99;
  border-bottom: 1px solid #f0f0f0;
}

.tabs-wrapper {
  display: flex;
  overflow-x: auto;
  padding: 0 10px;
  scrollbar-width: none;
}

.tabs-wrapper::-webkit-scrollbar {
  display: none;
}

.tab-item {
  flex-shrink: 0;
  padding: 12px 16px;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  position: relative;
  transition: all 0.3s;
}

.tab-item.active {
  color: #ff6b00;
  font-weight: 600;
}

.tab-indicator {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 24px;
  height: 3px;
  background: linear-gradient(135deg, #ff6b00, #ff8c33);
  border-radius: 2px;
}

.tab-badge {
  position: absolute;
  top: 8px;
  right: 4px;
}

/* 主要内容 */
.main-content {
  padding: 10px 15px;
}

.content-wrapper {
  display: flex;
  background-color: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

/* 左侧分类菜单（PC端） */
.category-sidebar {
  width: 100px;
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
  font-size: 13px;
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
  width: 3px;
  height: 16px;
  background: linear-gradient(135deg, #ff6b00, #ff8c33);
  border-radius: 0 2px 2px 0;
}

.category-name {
  display: block;
}

.category-badge {
  position: absolute;
  right: 5px;
  top: 8px;
}

/* 右侧菜品列表 */
.dish-list-container {
  flex: 1;
  padding: 10px;
  max-height: calc(100vh - 400px);
  overflow-y: auto;
}

.dish-category {
  margin-bottom: 15px;
}

.category-title-bar {
  display: flex;
  flex-direction: column;
  padding: 8px 0;
  margin-bottom: 10px;
  border-bottom: 1px solid #f5f5f5;
}

.category-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.category-desc {
  font-size: 12px;
  color: #999;
  margin-top: 2px;
}

.dish-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.dish-card {
  display: flex;
  gap: 12px;
  padding: 10px;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.dish-card:hover {
  background-color: #fafafa;
}

.dish-img-wrapper {
  position: relative;
  flex-shrink: 0;
}

.dish-image {
  width: 96px;
  height: 96px;
  border-radius: 8px;
  object-fit: cover;
}

.dish-badge {
  position: absolute;
  top: 6px;
  left: 6px;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 2px 6px;
  background: linear-gradient(135deg, #ff6b00, #ff4757);
  color: #fff;
  font-size: 10px;
  border-radius: 4px;
  font-weight: 500;
}

.dish-badge.new {
  background: linear-gradient(135deg, #ffa502, #ff6348);
}

.dish-tag {
  position: absolute;
  top: 6px;
  right: 6px;
  padding: 2px 6px;
  background: rgba(255, 107, 0, 0.9);
  color: #fff;
  font-size: 10px;
  border-radius: 4px;
  font-weight: 500;
}

.dish-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.dish-name {
  font-size: 15px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.dish-description {
  font-size: 12px;
  color: #999;
  margin-bottom: 4px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.dish-sales {
  font-size: 11px;
  color: #bbb;
}

.dish-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price-wrapper {
  display: flex;
  align-items: baseline;
  gap: 6px;
}

.current-price {
  display: flex;
  align-items: baseline;
}

.price-symbol {
  font-size: 12px;
  color: #ff6b00;
  font-weight: 600;
}

.price-value {
  font-size: 18px;
  font-weight: 600;
  color: #ff6b00;
}

.original-price {
  font-size: 12px;
  color: #ccc;
  text-decoration: line-through;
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
  color: #333;
}

.action-btn {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: all 0.3s;
  padding: 0;
}

.plus-btn {
  background: linear-gradient(135deg, #ff6b00, #ff8c33);
  border: none;
  color: #fff;
  box-shadow: 0 2px 8px rgba(255, 107, 0, 0.3);
}

.plus-btn:hover {
  transform: scale(1.1);
  box-shadow: 0 4px 12px rgba(255, 107, 0, 0.4);
}

.minus-btn {
  background: #fff;
  border: 1px solid #ddd;
  color: #666;
}

.minus-btn:hover {
  border-color: #ff6b00;
  color: #ff6b00;
}

/* 底部购物车栏 */
.cart-bar {
  position: fixed;
  bottom: 60px;
  left: 0;
  right: 0;
  background: #fff;
  box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.1);
  z-index: 1000;
}

.cart-wrapper {
  max-width: 1200px;
  margin: 0 auto;
  padding: 10px 15px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.cart-left {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  flex: 1;
}

.cart-icon-wrapper {
  position: relative;
  width: 48px;
  height: 48px;
  background: #ccc;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: all 0.3s;
  margin-top: -20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.cart-icon-wrapper.has-items {
  background: linear-gradient(135deg, #ff6b00, #ff8c33);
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

.cart-price-wrapper {
  display: flex;
  flex-direction: column;
}

.cart-price {
  display: flex;
  align-items: baseline;
}

.cart-price .price-symbol {
  font-size: 12px;
  color: #ff6b00;
  font-weight: 600;
}

.cart-price .price-value {
  font-size: 22px;
  font-weight: 600;
  color: #ff6b00;
}

.delivery-tip {
  font-size: 11px;
  color: #999;
}

.cart-right {
  display: flex;
  align-items: center;
}

.checkout-btn {
  height: 40px;
  padding: 0 24px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
  border: none;
  transition: all 0.3s;
}

.checkout-btn.disabled {
  background: #ddd;
  color: #999;
  cursor: not-allowed;
}

.checkout-btn.can-checkout {
  background: linear-gradient(135deg, #ff6b00, #ff8c33);
  color: #fff;
  box-shadow: 0 4px 15px rgba(255, 107, 0, 0.3);
}

.checkout-btn.can-checkout:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(255, 107, 0, 0.4);
}

.cart-panel {
  position: fixed;
  bottom: 120px;
  left: 0;
  right: 0;
  max-height: 50vh;
  background: #fff;
  border-radius: 16px 16px 0 0;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.1);
  z-index: 999;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.cart-panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid #f0f0f0;
  flex-shrink: 0;
}

.cart-panel-title {
  font-size: 15px;
  font-weight: 600;
  color: #333;
}

.clear-btn {
  font-size: 13px;
  color: #999;
  display: flex;
  align-items: center;
  gap: 4px;
}

.clear-btn:hover {
  color: #ff6b00;
}

.cart-panel-content {
  flex: 1;
  overflow-y: auto;
  padding: 10px 20px;
}

.cart-item {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f5f5f5;
}

.cart-item:last-child {
  border-bottom: none;
}

.cart-item-img {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  object-fit: cover;
  flex-shrink: 0;
}

.cart-item-info {
  flex: 1;
  margin-left: 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.cart-item-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.cart-item-price {
  font-size: 14px;
  font-weight: 600;
  color: #ff6b00;
}

.cart-item-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.cart-item-actions .quantity {
  min-width: 24px;
  text-align: center;
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.cart-item-actions .action-btn {
  width: 26px;
  height: 26px;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 50%;
  padding: 0;
}

.cart-item-actions .action-btn.plus {
  background: linear-gradient(135deg, #ff6b00, #ff8c33);
  border: none;
  color: #fff;
}

.overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 998;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.cart-panel-enter-active,
.cart-panel-leave-active {
  transition: all 0.3s ease;
}

.cart-panel-enter-from,
.cart-panel-leave-to {
  transform: translateY(100%);
  opacity: 0;
}

.dish-detail-dialog :deep(.el-dialog) {
  border-radius: 16px;
  overflow: hidden;
}

.dish-detail-dialog :deep(.el-dialog__header) {
  display: none;
}

.dish-detail-dialog :deep(.el-dialog__body) {
  padding: 0;
}

.dish-detail-content {
  display: flex;
  flex-direction: column;
}

.detail-img-wrapper {
  position: relative;
  width: 100%;
  height: 250px;
  flex-shrink: 0;
}

.detail-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.detail-close {
  position: absolute;
  top: 15px;
  right: 15px;
  width: 36px;
  height: 36px;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #fff;
  cursor: pointer;
  transition: all 0.3s;
}

.detail-close:hover {
  background: rgba(0, 0, 0, 0.7);
  transform: scale(1.1);
}

.detail-badges {
  position: absolute;
  left: 15px;
  top: 15px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.badge-item {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 4px 10px;
  background: linear-gradient(135deg, #ff6b00, #ff4757);
  color: #fff;
  font-size: 12px;
  border-radius: 4px;
  font-weight: 500;
}

.badge-item.new {
  background: linear-gradient(135deg, #ffa502, #ff6348);
}

.detail-info {
  padding: 20px;
  flex: 1;
}

.detail-name {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.detail-desc {
  font-size: 13px;
  color: #666;
  line-height: 1.6;
  margin-bottom: 12px;
}

.detail-meta {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
}

.meta-item {
  font-size: 12px;
  color: #999;
}

.detail-price-wrapper {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 20px;
}

.detail-current-price {
  display: flex;
  align-items: baseline;
}

.detail-current-price .symbol {
  font-size: 14px;
  color: #ff6b00;
  font-weight: 600;
}

.detail-current-price .value {
  font-size: 28px;
  font-weight: 600;
  color: #ff6b00;
}

.detail-original-price {
  font-size: 14px;
  color: #ccc;
  text-decoration: line-through;
}

.detail-action {
  display: flex;
  justify-content: flex-end;
}

.action-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.detail-action-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 0;
}

.detail-action-btn.minus {
  background: #fff;
  border: 1px solid #ddd;
  color: #666;
}

.detail-action-btn.plus {
  background: linear-gradient(135deg, #ff6b00, #ff8c33);
  border: none;
  color: #fff;
  box-shadow: 0 4px 12px rgba(255, 107, 0, 0.3);
}

.detail-quantity {
  min-width: 28px;
  text-align: center;
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.checkout-dialog :deep(.el-dialog) {
  border-radius: 16px;
  overflow: hidden;
}

.checkout-dialog :deep(.el-dialog__header) {
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
}

.checkout-dialog :deep(.el-dialog__title) {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.checkout-dialog :deep(.el-dialog__body) {
  padding: 15px 20px;
  max-height: 60vh;
  overflow-y: auto;
}

.checkout-dialog :deep(.el-dialog__footer) {
  padding: 15px 20px;
  border-top: 1px solid #f0f0f0;
}

.checkout-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 配送方式标签页样式 */
.delivery-tabs-wrapper {
  margin: -15px -20px 15px -20px;
  background: #fff;
  border-bottom: 1px solid #f0f0f0;
}

.delivery-tabs {
  display: flex;
}

.delivery-tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 16px 12px;
  cursor: pointer;
  position: relative;
  transition: all 0.3s ease;
}

.delivery-tab-item::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 3px;
  background: linear-gradient(90deg, #ff6b00, #ff8c33);
  border-radius: 2px 2px 0 0;
  transition: all 0.3s ease;
}

.delivery-tab-item.active {
  background: linear-gradient(180deg, rgba(255, 107, 0, 0.05), transparent);
}

.delivery-tab-item.active::after {
  width: 60%;
}

.delivery-tab-item.active.pickup::after {
  background: linear-gradient(90deg, #67c23a, #85ce61);
}

.delivery-tab-item.active.pickup {
  background: linear-gradient(180deg, rgba(103, 194, 58, 0.05), transparent);
}

.tab-icon {
  font-size: 24px;
  color: #999;
  margin-bottom: 6px;
  transition: all 0.3s ease;
}

.delivery-tab-item.active .tab-icon {
  color: #ff6b00;
}

.delivery-tab-item.active.pickup .tab-icon {
  color: #67c23a;
}

.tab-text {
  font-size: 14px;
  font-weight: 600;
  color: #666;
  margin-bottom: 2px;
  transition: all 0.3s ease;
}

.delivery-tab-item.active .tab-text {
  color: #ff6b00;
}

.delivery-tab-item.active.pickup .tab-text {
  color: #67c23a;
}

.tab-desc {
  font-size: 11px;
  color: #999;
}

/* 到店自取内容样式 */
.pickup-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.pickup-info-card {
  background: linear-gradient(135deg, #f8fff8, #f0fff0);
  border-radius: 12px;
  padding: 16px;
  border: 1px solid #e8f5e8;
}

.pickup-location {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-bottom: 16px;
  border-bottom: 1px dashed #e0e0e0;
  margin-bottom: 16px;
}

.shop-logo {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  object-fit: cover;
  border: 2px solid #e8f5e8;
  flex-shrink: 0;
}

.location-icon-wrapper {
  width: 44px;
  height: 44px;
  background: linear-gradient(135deg, #67c23a, #85ce61);
  border-radius: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-shrink: 0;
}

.location-icon-wrapper .location-icon {
  font-size: 22px;
  color: #fff;
}

.location-detail {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.shop-name {
  font-size: 15px;
  font-weight: 600;
  color: #333;
}

.shop-address {
  font-size: 12px;
  color: #666;
}

.location-distance {
  flex-shrink: 0;
}

.distance {
  display: inline-block;
  padding: 4px 10px;
  background: linear-gradient(135deg, #67c23a, #85ce61);
  color: #fff;
  font-size: 11px;
  border-radius: 12px;
  font-weight: 500;
}

.pickup-time-section {
  margin-top: 0;
}

.pickup-time-options {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.time-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 14px 10px;
  background: #fff;
  border-radius: 10px;
  cursor: pointer;
  border: 2px solid #e0e0e0;
  transition: all 0.3s ease;
}

.time-option:hover {
  border-color: #85ce61;
  background: #f8fff8;
}

.time-option.active {
  border-color: #67c23a;
  background: linear-gradient(135deg, #f0fff0, #f8fff8);
  box-shadow: 0 2px 8px rgba(103, 194, 58, 0.2);
}

.time-option-text {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 2px;
}

.time-option.active .time-option-text {
  color: #67c23a;
}

.time-option-desc {
  font-size: 11px;
  color: #999;
}

/* 支付方式标签 */
.payment-tag {
  display: inline-block;
  padding: 2px 6px;
  background: linear-gradient(135deg, #ff6b00, #ff8c33);
  color: #fff;
  font-size: 10px;
  border-radius: 4px;
  margin-left: 8px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.manage-btn {
  font-size: 12px;
  color: #ff6b00;
}

.delivery-type-list {
  display: flex;
  gap: 12px;
}

.delivery-type-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px 12px;
  background: #fff;
  border-radius: 12px;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.delivery-type-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(255, 107, 0, 0.05), rgba(255, 140, 51, 0.05));
  opacity: 0;
  transition: opacity 0.3s ease;
}

.delivery-type-item:hover::before {
  opacity: 1;
}

.delivery-type-item.active {
  border-color: #ff6b00;
  background: linear-gradient(135deg, #fff5f0, #ffffff);
  box-shadow: 0 4px 20px rgba(255, 107, 0, 0.15);
  transform: translateY(-2px);
}

.delivery-type-item.active::before {
  opacity: 1;
  background: linear-gradient(135deg, rgba(255, 107, 0, 0.08), rgba(255, 140, 51, 0.03));
}

.delivery-type-item.active.pickup {
  border-color: #67c23a;
  box-shadow: 0 4px 20px rgba(103, 194, 58, 0.15);
}

.delivery-type-item.active.pickup::before {
  background: linear-gradient(135deg, rgba(103, 194, 58, 0.08), rgba(133, 206, 97, 0.03));
}

.type-icon-wrapper {
  width: 52px;
  height: 52px;
  background: linear-gradient(135deg, #ff6b00, #ff8c33);
  border-radius: 14px;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 10px;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(255, 107, 0, 0.3);
}

.delivery-type-item:hover .type-icon-wrapper {
  transform: scale(1.08);
}

.delivery-type-item.active .type-icon-wrapper {
  transform: scale(1.1);
  box-shadow: 0 6px 16px rgba(255, 107, 0, 0.4);
}

.type-icon-wrapper.pickup {
  background: linear-gradient(135deg, #67c23a, #85ce61);
  box-shadow: 0 4px 12px rgba(103, 194, 58, 0.3);
}

.delivery-type-item.active .type-icon-wrapper.pickup {
  box-shadow: 0 6px 16px rgba(103, 194, 58, 0.4);
}

.type-icon {
  font-size: 24px;
  color: #fff;
}

.type-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.type-name {
  font-size: 15px;
  font-weight: 600;
  color: #333;
}

.delivery-type-item.active .type-name {
  color: #ff6b00;
}

.delivery-type-item.active.pickup .type-name {
  color: #67c23a;
}

.type-desc {
  font-size: 12px;
  color: #999;
}

.type-radio {
  position: absolute;
  top: 10px;
  right: 10px;
}

@media (max-width: 480px) {
  .delivery-type-list {
    gap: 8px;
  }
  
  .delivery-type-item {
    padding: 16px 8px;
  }
  
  .type-icon-wrapper {
    width: 44px;
    height: 44px;
  }
  
  .type-icon {
    font-size: 20px;
  }
  
  .type-name {
    font-size: 13px;
  }
  
  .type-desc {
    font-size: 11px;
  }
}

.address-section {
  background: #fafafa;
  border-radius: 12px;
  padding: 15px;
}

.address-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.add-address-card {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: #fff;
  border-radius: 8px;
  border: 2px dashed #ddd;
  cursor: pointer;
  transition: all 0.3s;
  gap: 8px;
}

.add-address-card:hover {
  border-color: #ff6b00;
  background: #fff5f0;
}

.add-icon {
  font-size: 18px;
  color: #999;
}

.add-text {
  font-size: 14px;
  color: #666;
}

.address-item {
  display: flex;
  align-items: flex-start;
  padding: 12px;
  background: #fff;
  border-radius: 8px;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.3s;
}

.address-item.selected {
  border-color: #ff6b00;
  background: #fff5f0;
}

.address-content {
  flex: 1;
}

.address-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
  flex-wrap: wrap;
}

.address-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.address-phone {
  font-size: 14px;
  color: #666;
}

.address-detail {
  font-size: 12px;
  color: #999;
  line-height: 1.5;
}

.address-radio {
  margin-left: 10px;
  margin-top: 4px;
}

.pickup-section {
  background: #fafafa;
  border-radius: 12px;
  padding: 15px;
}

.pickup-info-card {
  background: #fff;
  border-radius: 8px;
  padding: 12px;
}

.pickup-location {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.pickup-location .location-icon {
  font-size: 18px;
  color: #ff6b00;
  margin-top: 2px;
}

.location-detail {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.shop-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.shop-address {
  font-size: 12px;
  color: #999;
}

.pickup-time {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fafafa;
  padding: 12px;
  border-radius: 8px;
}

.time-label {
  font-size: 13px;
  color: #666;
}

.pickup-time :deep(.el-select) {
  width: 140px;
}

.pickup-time :deep(.el-input__wrapper) {
  background: #fff;
  border-radius: 8px;
}

.toggle-address-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px;
  background: #fff;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  color: #999;
  font-size: 12px;
}

.toggle-address-btn:hover {
  color: #ff6b00;
  background: #fff5f0;
}

.toggle-address-btn .rotated {
  transform: rotate(180deg);
}

.toggle-address-btn .el-icon {
  transition: transform 0.3s;
}

.delivery-time-section {
  background: #fafafa;
  border-radius: 12px;
  padding: 15px;
}

.delivery-time-tabs {
  display: flex;
  gap: 12px;
}

.time-tab-item {
  flex: 1;
  padding: 16px;
  background: #fff;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  border: 2px solid transparent;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.time-tab-item:hover {
  background: #fff5f0;
}

.time-tab-item.active {
  border-color: #ff6b00;
  background: #fff5f0;
}

.time-tab-text {
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.time-tab-item.active .time-tab-text {
  color: #ff6b00;
}

.time-tab-desc {
  font-size: 11px;
  color: #999;
}

.schedule-time-wrapper {
  margin-top: 15px;
  padding: 12px;
  background: #fff;
  border-radius: 8px;
}

.schedule-time-wrapper :deep(.el-select) {
  width: 100%;
}

.schedule-time-wrapper :deep(.el-input__wrapper) {
  border-radius: 8px;
  background: #fafafa;
}

.order-goods-section {
  background: #fafafa;
  border-radius: 12px;
  padding: 15px;
}

.goods-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.goods-item {
  display: flex;
  align-items: center;
  padding: 10px;
  background: #fff;
  border-radius: 8px;
}

.goods-img {
  width: 50px;
  height: 50px;
  border-radius: 6px;
  object-fit: cover;
  flex-shrink: 0;
}

.goods-info {
  flex: 1;
  margin-left: 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.goods-name {
  font-size: 13px;
  font-weight: 500;
  color: #333;
}

.goods-price {
  font-size: 12px;
  color: #ff6b00;
  font-weight: 500;
}

.goods-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}

.goods-quantity {
  font-size: 12px;
  color: #999;
}

.goods-subtotal {
  font-size: 13px;
  font-weight: 600;
  color: #333;
}

.fee-section {
  background: #fafafa;
  border-radius: 12px;
  padding: 15px;
}

.fee-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.fee-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
}

.fee-label {
  color: #666;
}

.fee-value {
  color: #333;
  font-weight: 500;
}

.fee-row.discount .fee-value {
  color: #ff6b00;
}

.fee-row.total {
  padding-top: 10px;
  border-top: 1px solid #e0e0e0;
  margin-top: 5px;
}

.fee-row.total .fee-label {
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.total-value {
  font-size: 16px;
  font-weight: 600;
  color: #ff6b00;
}

.payment-section {
  background: #fafafa;
  border-radius: 12px;
  padding: 15px;
}

.payment-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.payment-item {
  display: flex;
  align-items: center;
  padding: 12px;
  background: #fff;
  border-radius: 8px;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.3s;
}

.payment-item.selected {
  border-color: #ff6b00;
  background: #fff5f0;
}

.payment-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-right: 12px;
}

.payment-icon.wechat {
  background: #07c160;
  color: #fff;
}

.payment-icon.alipay {
  background: #1677ff;
  color: #fff;
}

.payment-icon.cash {
  background: #67c23a;
  color: #fff;
}

.payment-name {
  flex: 1;
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.payment-radio {
  margin-left: 10px;
}

.dialog-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
}

.footer-price {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.footer-label {
  font-size: 13px;
  color: #666;
}

.footer-value {
  font-size: 20px;
  font-weight: 600;
  color: #ff6b00;
}

.cancel-btn {
  padding: 10px 24px;
  border-radius: 8px;
  font-size: 14px;
  border: 1px solid #ddd;
  color: #666;
}

.submit-btn {
  padding: 10px 24px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  background: linear-gradient(135deg, #ff6b00, #ff8c33);
  border: none;
  color: #fff;
  box-shadow: 0 4px 15px rgba(255, 107, 0, 0.3);
}

.submit-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(255, 107, 0, 0.4);
}

.success-dialog :deep(.el-dialog) {
  border-radius: 16px;
  overflow: hidden;
}

.success-dialog :deep(.el-dialog__header) {
  display: none;
}

.success-dialog :deep(.el-dialog__body) {
  padding: 30px 25px;
}

.success-content {
  text-align: center;
}

.success-icon-wrapper {
  margin-bottom: 20px;
}

.success-icon {
  animation: pulse 0.5s ease-in-out;
}

@keyframes pulse {
  0% {
    transform: scale(0.5);
    opacity: 0;
  }
  50% {
    transform: scale(1.2);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

.success-title {
  font-size: 22px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.success-text {
  font-size: 13px;
  color: #999;
  margin-bottom: 25px;
}

.order-info-card {
  background: #fafafa;
  border-radius: 12px;
  padding: 15px;
  margin-bottom: 20px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  font-size: 13px;
  color: #666;
}

.info-value {
  font-size: 13px;
  color: #333;
  font-weight: 500;
}

.info-value.price {
  color: #ff6b00;
  font-size: 16px;
}

.success-footer {
  display: flex;
  justify-content: center;
  gap: 15px;
  padding-top: 10px;
}

.view-btn {
  padding: 10px 28px;
  border-radius: 8px;
  font-size: 14px;
  border: 1px solid #ddd;
  color: #666;
}

.continue-btn {
  padding: 10px 28px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  background: linear-gradient(135deg, #ff6b00, #ff8c33);
  border: none;
  color: #fff;
  box-shadow: 0 4px 15px rgba(255, 107, 0, 0.3);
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
  padding: 5px 20px;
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

@media (min-width: 768px) {
  .restaurant-container {
    padding-bottom: 70px;
  }
  
  .category-tabs {
    display: none;
  }
  
  .main-content {
    padding: 15px;
  }
  
  .content-wrapper {
    max-width: 1200px;
    margin: 0 auto;
  }
  
  .dish-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 15px;
  }
  
  .dish-card {
    flex-direction: column;
    padding: 0;
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  }
  
  .dish-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  }
  
  .dish-img-wrapper {
    width: 100%;
    height: 160px;
  }
  
  .dish-image {
    width: 100%;
    height: 100%;
    border-radius: 0;
  }
  
  .dish-info {
    padding: 12px;
  }
  
  .dish-name {
    font-size: 14px;
  }
  
  .dish-description {
    font-size: 11px;
  }
  
  .dish-bottom {
    margin-top: 8px;
  }
  
  .price-value {
    font-size: 16px;
  }
  
  .cart-bar {
    bottom: 0;
  }
  
  .cart-wrapper {
    max-width: 1200px;
  }
  
  .cart-panel {
    bottom: 60px;
    left: 50%;
    transform: translateX(-50%);
    width: 100%;
    max-width: 800px;
    border-radius: 16px;
  }
  
  .bottom-nav {
    display: none;
  }
}

/* 搜索弹窗样式 */
.search-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 9999;
  display: flex;
  align-items: flex-start;
  justify-content: center;
}

.search-modal {
  width: 100%;
  max-width: 500px;
  background: #fff;
  min-height: 100vh;
  max-height: 100vh;
  display: flex;
  flex-direction: column;
  animation: slideDown 0.3s ease;
}

@keyframes slideDown {
  from {
    transform: translateY(-100%);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.search-modal-header {
  padding: 12px 15px;
  background: #fff;
  border-bottom: 1px solid #f0f0f0;
  position: sticky;
  top: 0;
  z-index: 1;
}

.search-input-wrapper {
  display: flex;
  align-items: center;
  gap: 10px;
}

.search-modal-icon {
  position: absolute;
  left: 25px;
  font-size: 16px;
  color: #999;
  z-index: 1;
}

.search-modal-input {
  flex: 1;
}

.search-modal-input :deep(.el-input__wrapper) {
  padding-left: 38px;
  background: #f5f5f5;
  box-shadow: none;
  border-radius: 20px;
}

.cancel-search-btn {
  font-size: 14px;
  color: #666;
  padding: 0;
  margin-left: 5px;
}

.search-modal-content {
  flex: 1;
  overflow-y: auto;
  padding: 15px;
}

.search-empty {
  text-align: center;
  padding: 60px 20px;
  color: #999;
}

.search-results {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.search-result-item {
  display: flex;
  align-items: center;
  padding: 12px;
  background: #fafafa;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.search-result-item:hover {
  background: #f0f0f0;
}

.search-dish-img {
  width: 70px;
  height: 70px;
  border-radius: 8px;
  object-fit: cover;
  flex-shrink: 0;
}

.search-dish-info {
  flex: 1;
  margin-left: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.search-dish-name {
  font-size: 15px;
  font-weight: 500;
  color: #333;
}

.search-dish-price {
  font-size: 15px;
  font-weight: 600;
  color: #ff6b00;
}

.search-history {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.search-history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-history-title {
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.search-history-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.search-tag {
  padding: 6px 14px;
  background: #f5f5f5;
  border-radius: 16px;
  font-size: 13px;
  color: #666;
  cursor: pointer;
  transition: all 0.3s;
}

.search-tag:hover {
  background: #fff5f0;
  color: #ff6b00;
}

/* 定位栏优化 */
.location-section {
  display: flex;
  align-items: center;
  cursor: pointer;
  flex-shrink: 0;
}

.location-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 15px;
  background: #fff;
  position: sticky;
  top: 0;
  z-index: 100;
}
</style>
