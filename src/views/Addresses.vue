<template>
  <div class="addresses-container">
    <header class="page-header">
      <div class="header-left" @click="goBack">
        <el-icon><ArrowLeft /></el-icon>
      </div>
      <h1 class="page-title">收货地址</h1>
      <div class="header-right" @click="showAddDialog">
        <el-icon><Plus /></el-icon>
      </div>
    </header>

    <div class="addresses-content">
      <div v-if="orderStore.addresses.length === 0" class="empty-state">
        <div class="empty-icon">📍</div>
        <p class="empty-text">暂无收货地址</p>
        <el-button type="primary" class="add-btn" @click="showAddDialog">
          添加收货地址
        </el-button>
      </div>

      <div v-else class="address-list">
        <div
          v-for="address in orderStore.addresses"
          :key="address.id"
          class="address-card"
          :class="{ 'default-card': address.isDefault }"
        >
          <div class="address-info">
            <div class="address-header">
              <div class="user-info">
                <span class="user-name">{{ address.name }}</span>
                <span class="user-phone">{{ address.phone }}</span>
                <el-tag v-if="address.isDefault" size="small" type="danger">默认</el-tag>
              </div>
              <div class="address-actions">
                <el-button type="text" size="small" class="action-btn" @click="editAddress(address)">
                  编辑
                </el-button>
                <el-button type="text" size="small" class="action-btn delete" @click="deleteAddress(address)">
                  删除
                </el-button>
              </div>
            </div>
            <div class="address-detail">
              <span class="address-tag" v-if="address.tag">{{ address.tag }}</span>
              <span class="address-text">{{ address.province }}{{ address.city }}{{ address.district }}{{ address.detail }}</span>
            </div>
          </div>
          <div class="address-bottom" v-if="!address.isDefault" @click="setAsDefault(address)">
            <el-radio v-model="selectedDefault" :value="address.id" class="default-radio">
              设为默认
            </el-radio>
          </div>
          <div class="address-bottom default-bottom" v-else>
            <span class="default-text">默认地址</span>
          </div>
        </div>
      </div>
    </div>

    <div class="bottom-actions" v-if="orderStore.addresses.length > 0">
      <el-button type="primary" class="add-btn" @click="showAddDialog">
        <el-icon><Plus /></el-icon>
        添加新地址
      </el-button>
    </div>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑地址' : '新增地址'"
      width="90%"
      :close-on-click-modal="false"
      class="address-dialog"
    >
      <el-form
        ref="addressFormRef"
        :model="addressForm"
        :rules="addressRules"
        label-width="70px"
        class="address-form"
      >
        <el-form-item label="收货人" prop="name">
          <el-input v-model="addressForm.name" placeholder="请输入收货人姓名" />
        </el-form-item>
        
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="addressForm.phone" placeholder="请输入联系电话" maxlength="11" />
        </el-form-item>
        
        <el-form-item label="所在地区" prop="region">
          <el-cascader
            v-model="addressForm.region"
            :options="regionOptions"
            placeholder="请选择省/市/区"
            clearable
            @change="handleRegionChange"
          />
        </el-form-item>
        
        <el-form-item label="详细地址" prop="detail">
          <el-input
            v-model="addressForm.detail"
            type="textarea"
            :rows="2"
            placeholder="请输入详细地址，如街道、门牌号等"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item label="标签">
          <div class="tag-list">
            <div
              v-for="tag in tagOptions"
              :key="tag"
              class="tag-item"
              :class="{ active: addressForm.tag === tag }"
              @click="selectTag(tag)"
            >
              {{ tag }}
            </div>
          </div>
        </el-form-item>
        
        <el-form-item label="设为默认">
          <el-switch v-model="addressForm.isDefault" />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSave" :loading="saving">
            保存
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useOrderStore } from '@/stores/order'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()
const orderStore = useOrderStore()

const dialogVisible = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const selectedDefault = ref(null)
const addressFormRef = ref(null)

const addressForm = reactive({
  id: '',
  name: '',
  phone: '',
  province: '',
  city: '',
  district: '',
  detail: '',
  region: [],
  tag: '',
  isDefault: false
})

const addressRules = {
  name: [{ required: true, message: '请输入收货人姓名', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  region: [{ required: true, message: '请选择所在地区', trigger: 'change' }],
  detail: [{ required: true, message: '请输入详细地址', trigger: 'blur' }]
}

const regionOptions = ref([
  {
    value: '北京市',
    label: '北京市',
    children: [
      {
        value: '北京市',
        label: '北京市',
        children: [
          { value: '东城区', label: '东城区' },
          { value: '西城区', label: '西城区' },
          { value: '朝阳区', label: '朝阳区' },
          { value: '海淀区', label: '海淀区' },
          { value: '丰台区', label: '丰台区' },
          { value: '石景山区', label: '石景山区' },
          { value: '通州区', label: '通州区' },
          { value: '顺义区', label: '顺义区' }
        ]
      }
    ]
  },
  {
    value: '上海市',
    label: '上海市',
    children: [
      {
        value: '上海市',
        label: '上海市',
        children: [
          { value: '黄浦区', label: '黄浦区' },
          { value: '徐汇区', label: '徐汇区' },
          { value: '长宁区', label: '长宁区' },
          { value: '静安区', label: '静安区' },
          { value: '普陀区', label: '普陀区' },
          { value: '虹口区', label: '虹口区' },
          { value: '杨浦区', label: '杨浦区' },
          { value: '浦东新区', label: '浦东新区' }
        ]
      }
    ]
  },
  {
    value: '广东省',
    label: '广东省',
    children: [
      {
        value: '广州市',
        label: '广州市',
        children: [
          { value: '越秀区', label: '越秀区' },
          { value: '荔湾区', label: '荔湾区' },
          { value: '海珠区', label: '海珠区' },
          { value: '天河区', label: '天河区' },
          { value: '白云区', label: '白云区' }
        ]
      },
      {
        value: '深圳市',
        label: '深圳市',
        children: [
          { value: '福田区', label: '福田区' },
          { value: '罗湖区', label: '罗湖区' },
          { value: '南山区', label: '南山区' },
          { value: '宝安区', label: '宝安区' }
        ]
      }
    ]
  }
])

const tagOptions = ['家', '公司', '学校']

const handleRegionChange = (value) => {
  if (value && value.length === 3) {
    addressForm.province = value[0]
    addressForm.city = value[1]
    addressForm.district = value[2]
  }
}

const selectTag = (tag) => {
  addressForm.tag = addressForm.tag === tag ? '' : tag
}

const showAddDialog = () => {
  isEdit.value = false
  resetForm()
  dialogVisible.value = true
}

const editAddress = (address) => {
  isEdit.value = true
  resetForm()
  
  addressForm.id = address.id
  addressForm.name = address.name
  addressForm.phone = address.phone
  addressForm.province = address.province
  addressForm.city = address.city
  addressForm.district = address.district
  addressForm.detail = address.detail
  addressForm.region = [address.province, address.city, address.district]
  addressForm.tag = address.tag
  addressForm.isDefault = address.isDefault
  
  dialogVisible.value = true
}

const deleteAddress = (address) => {
  ElMessageBox.confirm('确定要删除该地址吗？', '提示', {
    confirmButtonText: '删除',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    orderStore.deleteAddress(address.id)
    ElMessage.success('删除成功')
  }).catch(() => {})
}

const setAsDefault = (address) => {
  orderStore.setDefaultAddress(address.id)
  ElMessage.success('已设为默认地址')
}

const resetForm = () => {
  addressForm.id = ''
  addressForm.name = ''
  addressForm.phone = ''
  addressForm.province = ''
  addressForm.city = ''
  addressForm.district = ''
  addressForm.detail = ''
  addressForm.region = []
  addressForm.tag = ''
  addressForm.isDefault = orderStore.addresses.length === 0
}

const handleSave = async () => {
  if (!addressFormRef.value) return
  
  await addressFormRef.value.validate(async (valid) => {
    if (valid) {
      saving.value = true
      
      setTimeout(() => {
        const addressData = {
          name: addressForm.name,
          phone: addressForm.phone,
          province: addressForm.province,
          city: addressForm.city,
          district: addressForm.district,
          detail: addressForm.detail,
          tag: addressForm.tag,
          isDefault: addressForm.isDefault
        }
        
        if (isEdit.value) {
          orderStore.updateAddress(addressForm.id, addressData)
          ElMessage.success('修改成功')
        } else {
          orderStore.addAddress(addressData)
          ElMessage.success('添加成功')
        }
        
        saving.value = false
        dialogVisible.value = false
      }, 300)
    }
  })
}

const goBack = () => {
  router.back()
}
</script>

<style scoped>
.addresses-container {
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
  font-size: 18px;
}

.page-title {
  font-size: 17px;
  font-weight: 600;
  color: #333;
}

.addresses-content {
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

.add-btn {
  background: linear-gradient(135deg, #ff6b00 0%, #ff8c33 100%);
  border: none;
  padding: 10px 30px;
  border-radius: 20px;
}

.address-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.address-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.address-card.default-card {
  border: 1px solid #ff6b00;
}

.address-info {
  padding: 15px;
}

.address-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 10px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-name {
  font-size: 15px;
  font-weight: 600;
  color: #333;
}

.user-phone {
  font-size: 14px;
  color: #666;
}

.address-actions {
  display: flex;
  gap: 5px;
}

.action-btn {
  color: #999;
  padding: 0;
}

.action-btn.delete {
  color: #f56c6c;
}

.address-detail {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding-top: 10px;
  border-top: 1px solid #f5f5f5;
}

.address-tag {
  flex-shrink: 0;
  padding: 2px 8px;
  background: #fff5f0;
  color: #ff6b00;
  font-size: 12px;
  border-radius: 4px;
}

.address-text {
  font-size: 13px;
  color: #666;
  line-height: 1.6;
}

.address-bottom {
  display: flex;
  align-items: center;
  padding: 10px 15px;
  background: #fafafa;
  border-top: 1px solid #f0f0f0;
  cursor: pointer;
}

.default-bottom {
  background: #fff5f0;
  cursor: default;
}

.default-radio {
  margin-right: 0;
}

.default-text {
  font-size: 13px;
  color: #ff6b00;
}

.bottom-actions {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 12px 15px;
  background: #fff;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
}

.bottom-actions .add-btn {
  width: 100%;
  height: 44px;
  border-radius: 22px;
  font-size: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}

.address-form {
  padding: 10px 0;
}

.tag-list {
  display: flex;
  gap: 10px;
}

.tag-item {
  padding: 6px 16px;
  border: 1px solid #e5e5e5;
  border-radius: 16px;
  font-size: 13px;
  color: #666;
  cursor: pointer;
  transition: all 0.3s;
}

.tag-item.active {
  background: #fff5f0;
  border-color: #ff6b00;
  color: #ff6b00;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>