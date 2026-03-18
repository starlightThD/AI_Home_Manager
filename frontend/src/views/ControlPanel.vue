<template>
  <div class="control-panel">
    <!-- 顶部导航 -->
    <el-header class="header">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-4">
          <el-button type="text" @click="goBack">
            <el-icon><ArrowLeft /></el-icon>
            返回仪表板
          </el-button>
          <div class="flex items-center gap-2">
            <el-icon size="24" color="#409eff"><Operation /></el-icon>
            <h1 class="text-xl font-semibold">设备控制面板</h1>
          </div>
        </div>
        <div class="flex items-center gap-4">
          <el-button @click="refreshDevice">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </div>
    </el-header>

    <el-main class="main-content">
      <!-- 设备选择 -->
      <el-card class="device-selector mb-6">
        <template #header>
          <div class="flex items-center gap-2">
            <el-icon><Menu /></el-icon>
            <span class="font-semibold">选择设备</span>
          </div>
        </template>
        
        <div class="flex items-center gap-4">
          <el-select
            v-model="selectedDeviceId"
            placeholder="选择要控制的设备"
            style="width: 300px"
            @change="onDeviceSelect"
          >
            <el-option
              v-for="device in devices"
              :key="device.id"
              :label="`${device.name} (${device.room})`"
              :value="device.id"
            >
              <div class="flex items-center gap-2">
                <div :class="['status-indicator', `status-${device.status}`]"></div>
                <span>{{ device.name }}</span>
                <span class="text-gray-500 text-sm">({{ device.room }})</span>
              </div>
            </el-option>
          </el-select>
          
          <div v-if="selectedDevice" class="flex items-center gap-4">
            <div :class="['status-indicator', `status-${selectedDevice.status}`]"></div>
            <span class="font-medium">{{ selectedDevice.name }}</span>
            <span class="text-gray-500">{{ selectedDevice.room }}</span>
          </div>
        </div>
      </el-card>

      <!-- 设备控制区域 -->
      <div v-if="selectedDevice" class="control-area">
        <el-row :gutter="24">
          <!-- 设备信息 -->
          <el-col :xs="24" :sm="12" :md="8">
            <el-card class="device-info-card">
              <template #header>
                <div class="flex items-center gap-2">
                  <el-icon><InfoFilled /></el-icon>
                  <span class="font-semibold">设备信息</span>
                </div>
              </template>
              
              <div class="space-y-4">
                <div class="flex items-center justify-between">
                  <span class="text-gray-500">设备ID:</span>
                  <span class="font-medium">{{ selectedDevice.id }}</span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-gray-500">设备类型:</span>
                  <span class="font-medium">{{ getDeviceTypeText(selectedDevice.type) }}</span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-gray-500">当前状态:</span>
                  <div class="flex items-center gap-2">
                    <div :class="['status-indicator', `status-${selectedDevice.status}`]"></div>
                    <span :class="getStatusColor(selectedDevice.status)">
                      {{ getStatusText(selectedDevice.status) }}
                    </span>
                  </div>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-gray-500">最后更新:</span>
                  <span class="font-medium">{{ formatTime(selectedDevice.lastUpdated) }}</span>
                </div>
                <div v-if="selectedDevice.description" class="flex items-start justify-between">
                  <span class="text-gray-500">描述:</span>
                  <span class="font-medium text-right">{{ selectedDevice.description }}</span>
                </div>
              </div>
            </el-card>
          </el-col>

          <!-- 基本控制 -->
          <el-col :xs="24" :sm="12" :md="8">
            <el-card class="basic-control-card">
              <template #header>
                <div class="flex items-center gap-2">
                  <el-icon><Setting /></el-icon>
                  <span class="font-semibold">基本控制</span>
                </div>
              </template>
              
              <div class="space-y-6">
                <!-- 电源开关 -->
                <div class="control-item">
                  <div class="flex items-center justify-between mb-4">
                    <div>
                      <div class="font-medium">电源开关</div>
                      <div class="text-sm text-gray-500">控制设备开关状态</div>
                    </div>
                    <el-switch
                      v-model="selectedDevice.isOn"
                      :disabled="selectedDevice.status !== 'online'"
                      @change="toggleDevicePower"
                    />
                  </div>
                  
                  <div class="flex gap-2">
                    <el-button
                      :disabled="selectedDevice.status !== 'online' || selectedDevice.isOn"
                      @click="setDevicePower(true)"
                    >
                      开启
                    </el-button>
                    <el-button
                      :disabled="selectedDevice.status !== 'online' || !selectedDevice.isOn"
                      @click="setDevicePower(false)"
                    >
                      关闭
                    </el-button>
                  </div>
                </div>

                <!-- 模式选择 -->
                <div v-if="selectedDevice.mode !== undefined" class="control-item">
                  <div class="mb-4">
                    <div class="font-medium">工作模式</div>
                    <div class="text-sm text-gray-500">选择设备工作模式</div>
                  </div>
                  
                  <el-select
                    v-model="selectedDevice.mode"
                    placeholder="选择模式"
                    style="width: 100%"
                    :disabled="selectedDevice.status !== 'online'"
                    @change="updateDeviceMode"
                  >
                    <el-option label="自动模式" value="auto" />
                    <el-option label="手动模式" value="manual" />
                    <el-option label="节能模式" value="eco" />
                    <el-option label="睡眠模式" value="sleep" />
                  </el-select>
                </div>
              </div>
            </el-card>
          </el-col>

          <!-- 高级控制 -->
          <el-col :xs="24" :sm="24" :md="8">
            <el-card class="advanced-control-card">
              <template #header>
                <div class="flex items-center gap-2">
                  <el-icon><MagicStick /></el-icon>
                  <span class="font-semibold">高级控制</span>
                </div>
              </template>
              
              <div class="space-y-6">
                <!-- 数值调节 -->
                <div v-if="selectedDevice.value !== undefined" class="control-item">
                  <div class="mb-4">
                    <div class="font-medium">数值调节</div>
                    <div class="text-sm text-gray-500">
                      {{ getValueLabel(selectedDevice.type) }}: {{ selectedDevice.value }}{{ getValueUnit(selectedDevice.type) }}
                    </div>
                  </div>
                  
                  <el-slider
                    v-model="selectedDevice.value"
                    :min="getValueMin(selectedDevice.type)"
                    :max="getValueMax(selectedDevice.type)"
                    :step="getValueStep(selectedDevice.type)"
                    :disabled="selectedDevice.status !== 'online'"
                    @change="updateDeviceValue"
                    show-input
                  />
                  
                  <div class="flex gap-2 mt-4">
                    <el-button
                      v-for="preset in getValuePresets(selectedDevice.type)"
                      :key="preset.value"
                      @click="setDeviceValue(preset.value)"
                      :disabled="selectedDevice.status !== 'online'"
                    >
                      {{ preset.label }}
                    </el-button>
                  </div>
                </div>

                <!-- 其他控制 -->
                <div class="control-item">
                  <div class="mb-4">
                    <div class="font-medium">其他操作</div>
                    <div class="text-sm text-gray-500">设备特定功能</div>
                  </div>
                  
                  <div class="flex flex-wrap gap-2">
                    <el-button
                      v-if="selectedDevice.type === 'camera'"
                      :disabled="selectedDevice.status !== 'online'"
                      @click="captureSnapshot"
                    >
                      <el-icon><Camera /></el-icon>
                      抓拍
                    </el-button>
                    
                    <el-button
                      v-if="selectedDevice.type === 'lock'"
                      :disabled="selectedDevice.status !== 'online'"
                      @click="toggleLock"
                    >
                      <el-icon><Lock /></el-icon>
                      {{ selectedDevice.isOn ? '解锁' : '上锁' }}
                    </el-button>
                    
                    <el-button
                      v-if="selectedDevice.type === 'thermostat'"
                      :disabled="selectedDevice.status !== 'online'"
                      @click="autoAdjustTemperature"
                    >
                      <el-icon><Sunny /></el-icon>
                      自动调节
                    </el-button>
                    
                    <el-button
                      :disabled="selectedDevice.status !== 'online'"
                      @click="showDeviceLogs"
                    >
                      <el-icon><Document /></el-icon>
                      查看日志
                    </el-button>
                  </div>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>

        <!-- 控制历史 -->
        <el-card class="mt-6">
          <template #header>
            <div class="flex items-center gap-2">
              <el-icon><Clock /></el-icon>
              <span class="font-semibold">控制历史</span>
            </div>
          </template>
          
          <el-table :data="controlHistory" style="width: 100%">
            <el-table-column prop="time" label="时间" width="180" />
            <el-table-column prop="action" label="操作" />
            <el-table-column prop="value" label="数值" width="120" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.success ? 'success' : 'danger'" size="small">
                  {{ row.success ? '成功' : '失败' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>

      <!-- 无设备选中状态 -->
      <div v-else class="empty-state">
        <el-card class="text-center p-12">
          <el-icon size="64" color="#9ca3af"><Operation /></el-icon>
          <div class="mt-6 text-xl font-medium">请选择要控制的设备</div>
          <div class="mt-2 text-gray-500">从下拉菜单中选择一个设备开始控制</div>
          <el-button class="mt-6" type="primary" @click="goBack">
            <el-icon><House /></el-icon>
            返回仪表板查看所有设备
          </el-button>
        </el-card>
      </div>
    </el-main>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDeviceStore } from '@/stores/deviceStore'
import type { Device } from '@/types/device'
import dayjs from 'dayjs'

const route = useRoute()
const router = useRouter()
const deviceStore = useDeviceStore()

const selectedDeviceId = ref<string>('')
const controlHistory = ref<any[]>([])
const isUpdating = ref(false)

const { devices, isLoading, error, onlineDevices, offlineDevices, deviceCountByRoom } = storeToRefs(deviceStore)
const { fetchDevices, toggleDevice, updateDevice } = deviceStore

// 计算属性
const selectedDevice = computed(() => {
  return devices.value.find(d => d.id === selectedDeviceId.value)
})

// 方法
const goBack = () => {
  router.push('/')
}

const refreshDevice = () => {
  if (selectedDeviceId.value) {
    fetchDevices()
    addHistory('刷新设备', '手动刷新', true)
  }
}

const onDeviceSelect = (deviceId: string) => {
  if (deviceId) {
    addHistory('选择设备', `选择了设备 ${deviceId}`, true)
  }
}

const toggleDevicePower = async (isOn: boolean) => {
  if (!selectedDevice.value) return
  
  try {
    isUpdating.value = true
    await toggleDevice(selectedDevice.value.id)
    addHistory('开关控制', isOn ? '开启设备' : '关闭设备', true)
  } catch (error) {
    addHistory('开关控制', '操作失败', false)
    console.error('Failed to toggle device:', error)
  } finally {
    isUpdating.value = false
  }
}

const setDevicePower = async (isOn: boolean) => {
  if (!selectedDevice.value) return
  
  try {
    isUpdating.value = true
    await updateDevice(selectedDevice.value.id, { isOn })
    addHistory('开关控制', isOn ? '开启设备' : '关闭设备', true)
  } catch (error) {
    addHistory('开关控制', '操作失败', false)
    console.error('Failed to set device power:', error)
  } finally {
    isUpdating.value = false
  }
}

const updateDeviceMode = async (mode: string) => {
  if (!selectedDevice.value) return
  
  try {
    isUpdating.value = true
    await updateDevice(selectedDevice.value.id, { mode })
    addHistory('模式切换', `切换到${mode}模式`, true)
  } catch (error) {
    addHistory('模式切换', '操作失败', false)
    console.error('Failed to update device mode:', error)
  } finally {
    isUpdating.value = false
  }
}

const updateDeviceValue = async (value: number) => {
  if (!selectedDevice.value) return
  
  try {
    isUpdating.value = true
    await updateDevice(selectedDevice.value.id, { value })
    addHistory('数值调节', `设置为${value}${getValueUnit(selectedDevice.value.type)}`, true)
  } catch (error) {
    addHistory('数值调节', '操作失败', false)
    console.error('Failed to update device value:', error)
  } finally {
    isUpdating.value = false
  }
}

const setDeviceValue = (value: number) => {
  if (selectedDevice.value) {
    selectedDevice.value.value = value
    updateDeviceValue(value)
  }
}

const captureSnapshot = () => {
  addHistory('摄像头操作', '抓拍快照', true)
  ElMessage.success('快照已保存')
}

const toggleLock = () => {
  if (selectedDevice.value) {
    setDevicePower(!selectedDevice.value.isOn)
  }
}

const autoAdjustTemperature = () => {
  if (selectedDevice.value) {
    const optimalTemp = 24
    setDeviceValue(optimalTemp)
    addHistory('温度调节', `自动调节到${optimalTemp}°C`, true)
  }
}

const showDeviceLogs = () => {
  ElMessage.info('设备日志功能开发中')
}

const addHistory = (action: string, detail: string, success: boolean) => {
  controlHistory.value.unshift({
    time: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    action,
    value: detail,
    success
  })
  
  // 保持最近10条记录
  if (controlHistory.value.length > 10) {
    controlHistory.value = controlHistory.value.slice(0, 10)
  }
}

const getDeviceTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    light: '智能灯',
    thermostat: '空调',
    camera: '摄像头',
    lock: '智能锁',
    sensor: '传感器',
    outlet: '智能插座',
    fan: '风扇',
    tv: '电视'
  }
  return typeMap[type] || type
}

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    online: '在线',
    offline: '离线',
    error: '故障',
    updating: '更新中'
  }
  return statusMap[status] || status
}

const getStatusColor = (status: string) => {
  const colorMap: Record<string, string> = {
    online: 'text-green-600',
    offline: 'text-gray-500',
    error: 'text-red-500',
    updating: 'text-blue-500'
  }
  return colorMap[status] || 'text-gray-500'
}

const getValueLabel = (type: string) => {
  const labelMap: Record<string, string> = {
    light: '亮度',
    thermostat: '温度',
    sensor: '数值'
  }
  return labelMap[type] || '数值'
}

const getValueUnit = (type: string) => {
  const unitMap: Record<string, string> = {
    light: '%',
    thermostat: '°C',
    sensor: '%'
  }
  return unitMap[type] || ''
}

const getValueMin = (type: string) => {
  const minMap: Record<string, number> = {
    light: 0,
    thermostat: 16,
    sensor: 0
  }
  return minMap[type] || 0
}

const getValueMax = (type: string) => {
  const maxMap: Record<string, number> = {
    light: 100,
    thermostat: 30,
    sensor: 100
  }
  return maxMap[type] || 100
}

const getValueStep = (type: string) => {
  const stepMap: Record<string, number> = {
    light: 1,
    thermostat: 0.5,
    sensor: 1
  }
  return stepMap[type] || 1
}

const getValuePresets = (type: string) => {
  if (type === 'light') {
    return [
      { label: '25%', value: 25 },
      { label: '50%', value: 50 },
      { label: '75%', value: 75 },
      { label: '100%', value: 100 }
    ]
  } else if (type === 'thermostat') {
    return [
      { label: '20°C', value: 20 },
      { label: '22°C', value: 22 },
      { label: '24°C', value: 24 },
      { label: '26°C', value: 26 }
    ]
  }
  return []
}

const formatTime = (time: string) => {
  return dayjs(time).format('YYYY-MM-DD HH:mm:ss')
}

// 生命周期
onMounted(() => {
  fetchDevices()
  
  // 如果有路由参数，设置选中的设备
  if (route.params.id) {
    selectedDeviceId.value = route.params.id as string
    addHistory('路由跳转', `进入设备 ${route.params.id} 控制页面`, true)
  }
  
  // 初始化一些历史记录
  addHistory('页面加载', '进入控制面板', true)
})

// 监听设备变化
watch(selectedDevice, (newDevice) => {
  if (newDevice) {
    // 可以在这里添加设备特定的初始化逻辑
  }
})
</script>

<style scoped>
.control-panel {
  min-height: 100vh;
  background-color: #f5f7fa;
}

.header {
  background: white;
  border-bottom: 1px solid #e5e7eb;
  padding: 0 24px;
  height: 64px;
  display: flex;
  align-items: center;
}

.main-content {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
}

.device-selector {
  background: white;
}

.control-area {
  animation: fadeIn 0.3s ease;
}

.device-info-card,
.basic-control-card,
.advanced-control-card {
  height: 100%;
  transition: all 0.2s ease;
}

.device-info-card:hover,
.basic-control-card:hover,
.advanced-control-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
}

.control-item {
  padding: 16px;
  border-radius: 8px;
  background-color: #f9fafb;
  border: 1px solid #e5e7eb;
}

.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 768px) {
  .header {
    padding: 0 16px;
  }
  
  .main-content {
    padding: 16px;
  }
  
  .device-selector {
    margin-bottom: 16px;
  }
}
</style>