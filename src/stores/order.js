import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useOrderStore = defineStore('order', () => {
  const orders = ref([])
  const addresses = ref([])
  const currentAddress = ref(null)

  const orderStatusMap = {
    pending: { text: '待支付', color: '#ff6b00' },
    paid: { text: '已支付', color: '#67c23a' },
    preparing: { text: '备餐中', color: '#e6a23c' },
    delivering: { text: '配送中', color: '#409eff' },
    completed: { text: '已完成', color: '#909399' },
    cancelled: { text: '已取消', color: '#f56c6c' }
  }

  const createOrder = (orderData) => {
    const order = {
      id: 'ORD' + Date.now().toString(),
      ...orderData,
      status: 'paid',
      createTime: new Date().toISOString(),
      updateTime: new Date().toISOString()
    }
    orders.value.unshift(order)
    saveOrders()
    return order
  }

  const getOrders = () => {
    loadOrders()
    return orders.value
  }

  const getOrderById = (orderId) => {
    return orders.value.find(order => order.id === orderId)
  }

  const getOrdersByStatus = (status) => {
    return orders.value.filter(order => order.status === status)
  }

  const updateOrderStatus = (orderId, status) => {
    const order = orders.value.find(o => o.id === orderId)
    if (order) {
      order.status = status
      order.updateTime = new Date().toISOString()
      saveOrders()
    }
  }

  const saveOrders = () => {
    localStorage.setItem('orders', JSON.stringify(orders.value))
  }

  const loadOrders = () => {
    const savedOrders = localStorage.getItem('orders')
    if (savedOrders) {
      orders.value = JSON.parse(savedOrders)
    }
  }

  const addAddress = (address) => {
    const newAddress = {
      id: 'ADDR' + Date.now().toString(),
      ...address,
      isDefault: addresses.value.length === 0
    }
    addresses.value.push(newAddress)
    saveAddresses()
    return newAddress
  }

  const updateAddress = (addressId, addressData) => {
    const index = addresses.value.findIndex(a => a.id === addressId)
    if (index > -1) {
      addresses.value[index] = { ...addresses.value[index], ...addressData }
      saveAddresses()
    }
  }

  const deleteAddress = (addressId) => {
    const index = addresses.value.findIndex(a => a.id === addressId)
    if (index > -1) {
      const wasDefault = addresses.value[index].isDefault
      addresses.value.splice(index, 1)
      
      if (wasDefault && addresses.value.length > 0) {
        addresses.value[0].isDefault = true
      }
      
      saveAddresses()
    }
  }

  const setDefaultAddress = (addressId) => {
    addresses.value.forEach(addr => {
      addr.isDefault = addr.id === addressId
    })
    saveAddresses()
  }

  const getDefaultAddress = () => {
    return addresses.value.find(addr => addr.isDefault) || addresses.value[0] || null
  }

  const saveAddresses = () => {
    localStorage.setItem('addresses', JSON.stringify(addresses.value))
  }

  const loadAddresses = () => {
    const savedAddresses = localStorage.getItem('addresses')
    if (savedAddresses) {
      addresses.value = JSON.parse(savedAddresses)
    }
  }

  loadOrders()
  loadAddresses()

  return {
    orders,
    addresses,
    currentAddress,
    orderStatusMap,
    createOrder,
    getOrders,
    getOrderById,
    getOrdersByStatus,
    updateOrderStatus,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    getDefaultAddress,
    loadAddresses
  }
})