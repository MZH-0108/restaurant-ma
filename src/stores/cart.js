import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useCartStore = defineStore('cart', () => {
  const cartItems = ref([])

  const totalCount = computed(() => {
    return cartItems.value.reduce((sum, item) => sum + item.quantity, 0)
  })

  const totalPrice = computed(() => {
    return cartItems.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
  })

  const addToCart = (dish) => {
    const existingItem = cartItems.value.find(item => item.id === dish.id)
    if (existingItem) {
      existingItem.quantity++
    } else {
      cartItems.value.push({
        ...dish,
        quantity: 1
      })
    }
  }

  const removeFromCart = (dishId) => {
    const index = cartItems.value.findIndex(item => item.id === dishId)
    if (index > -1) {
      const item = cartItems.value[index]
      if (item.quantity > 1) {
        item.quantity--
      } else {
        cartItems.value.splice(index, 1)
      }
    }
  }

  const updateQuantity = (dishId, quantity) => {
    const item = cartItems.value.find(item => item.id === dishId)
    if (item) {
      if (quantity <= 0) {
        removeFromCart(dishId)
      } else {
        item.quantity = quantity
      }
    }
  }

  const clearCart = () => {
    cartItems.value = []
  }

  const getCartItem = (dishId) => {
    return cartItems.value.find(item => item.id === dishId)
  }

  return {
    cartItems,
    totalCount,
    totalPrice,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartItem
  }
})