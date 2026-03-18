<template>
  <div class="dashboard">
    <!-- 顶部导航 -->
    <el-header class="header">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-4">
          <el-icon size="24" color="#409eff"><House /></el-icon>
          <h1 class="text-xl font-semibold">智能家居系统</h1>
        </div>
        <div class="flex items-center gap-4">
          <el-button type="primary" @click="refreshDevices" :loading="isLoading">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
          <el-button @click="goToControl">
            <el-icon><Operation /></el-icon>
            控制面板
          </el-button>
        </div>
      </div>
    </el-header>

    <!-- 主要内容 -->
    <el-main class="main-content">
      <!-- 统计卡片 -->
      <div class="stats-grid mb-6">
        <el-card class="stat-card">
          <div class="flex items-center justify-between">
            <div>
              <div class="text-gray-500 text-sm">总设备数</div>
              <div class="text-2xl font-bold mt-2">{{ devices.length }}</div>
            </div>
            <el-icon size="32" color="#409eff"><Odometer /></el-icon>
          </div>
        </el-card>
        
        <el-card class="stat-card">
          <div class="flex items-center justify-between">
            <div>
              <div class="text-gray-500 text-sm">在线设备</div>
              <div class="text-2xl font-bold mt-2 text-green-600">{{ onlineDevices.length }}</div>
            </div>
            <el-icon size="32" color="#10b981"><SuccessFilled /></el-icon>
          </div>
        </el-card>
        
        <el-card class="stat-card">
          <div class="flex items-center justify-between">
            <div>
              <div class="text-gray-500 text-sm">离线设备</div>
              <div class="text-2xl font-bold mt-2 text-gray-500">{{ offlineDevices.length }}</div>
            </div>
            <el-icon size="32" color="#6b7280"><WarningFilled /></el-icon>
          </div>
        </el-card>
        
        <el-card class="stat-card">
          <div class="flex items-center justify-between">
            <div>
              <div class="text-gray-500 text-sm">房间数量</div>
              <div class="text-2xl font-bold mt-2">{{ Object.keys(deviceCountByRoom).length }}</div>
            </div>
            <el-icon size="32" color="#8b5cf6"><House /></el-icon>
          </div>
        </el-card>
      </div>

      <!-- 设备列表 -->
      <el-card class="device-list-card">
        <template #header>
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <el-icon><Menu /></el-icon>
              <span class="font-semibold">设备列表</span>
            </div>
            <div class="flex items-center gap-2">
              <el-input
                v-model="searchQuery"
                placeholder="搜索设备..."
                clearable
                style="width: 200px"
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
              <el-select v-model="filterRoom" placeholder="按房间筛选" clearable>
                <el-option
                  v-for="room in rooms"
                  :key="room"
                  :label="room"
                  :value="room"
                />
              </el-select>
            </div>
          </div>
        </template>

        <!-- 加载状态 -->
        <div v-if="isLoading" class="text-center p-8">
          <el-icon class="loading-spinner" size="32"><Loading /></el-icon>
          <div class="mt-4 text-gray-500">加载设备中...</div>
        </div>

        <!-- 错误状态 -->
        <div v-else-if="error" class="text-center p-8">
          <el-icon size="32" color="#ef4444"><Warning /></el-icon>
          <div class="mt-4 text-red-500">{{ error }}</div>
          <el-button class="mt-4" @click="fetchDevices">重试</el-button>
        </div>

        <!-- 设备网格 -->
        <div v-else class="device-grid">
          <div
            v-for="device in filteredDevices"
            :key="device.id"
            class="device-card"
            @click="goToDeviceControl(device.id)"
          >
            <el-card shadow="hover" class="h-full cursor-pointer">
              <div class="flex items-start justify-between">
                <div class="flex items-center gap-3">
                  <div :class="['status-indicator', `status-${device.status}`]"></div>
                  <el-icon size="24" :color="getDeviceIconColor(device)">
                    <component :is="device.icon || 'Setting'" />
                  </el-icon>
                  <div>
                    <div class="font-medium">{{ device.name }}</div>
                    <div class="text-sm text-gray-500">{{ device.room }}</div>
                  </div>
                </div>
                <el-switch
                  v-model="device.isOn"
                  :disabled="device.status !== 'online'"
                  @click.stop="toggleDevice(device.id)"
                />
              </div>

              <div class="mt-4">
                <div class="text-sm text-gray-500 mb-2">设备状态</div>
                <div class="flex items-center justify-between">
                  <div>
                    <div class="text-xs text-gray-500">状态</div>
                    <div :class="['text-sm font-medium', getStatusColor(device.status)]">
                      {{ getStatusText(device.status) }}
                    </div>
                  </div>
                  <div v-if="device.value !== undefined">
                    <div class="text-xs text-gray-500">数值</div>
                    <div class="text-sm font-medium">{{ device.value }}{{ getValueUnit(device.type) }}</div>
                  </div>
                  <div v-if="device.mode">
                    <div class="text-xs text-gray-500">模式</div>
                    <div class="text-sm font-medium">{{ device.mode }}</div>
                  </div>
                </div>
              </div>

              <div class="mt-4 pt-4 border-t border-gray-100">
                <div class="text-xs text-gray-500">
                  最后更新: {{ formatTime(device.lastUpdated) }}
                </div>
              </div>
            </el-card>
          </div>
        </div>

        <!-- 空状态 -->
        <div v-if="!isLoading && !error && filteredDevices.length === 0" class="text-center p-8">
          <el-icon size="48" color="#9ca3af"><Box /></el-icon>
          <div class="mt-4 text-gray-500">没有找到设备</div>
        </div>
      </el-card>
    </el-main>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useDeviceStore } from '@/stores/deviceStore'
import type { Device } from '@/types/device'
import dayjs from 'dayjs'

const router = useRouter()
const deviceStore = useDeviceStore()

const searchQuery = ref('')
const filterRoom = ref('')

const { devices, isLoading, error, onlineDevices, offlineDevices, deviceCountByRoom } = storeToRefs(deviceStore)
const { fetchDevices, toggleDevice, updateDevice, getDeviceById } = deviceStore

// 计算属性
const rooms = computed(() => {
  return Array.from(new Set(devices.value.map(d => d.room)))
})

const filteredDevices = computed(() => {
  // 确保 devices.value 是数组，否则返回空数组
  const devicesArray = devices.value ?? []
  let filtered = devicesArray

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(device => 
      device.name.toLowerCase().includes(query) ||
      device.room.toLowerCase().includes(query)
    )
  }

  if (filterRoom.value) {
    filtered = filtered.filter(device => device.room === filterRoom.value)
  }

  return filtered
})
// 方法
const refreshDevices = () => {
  fetchDevices()
}

const goToControl = () => {
  router.push('/control')
}

const goToDeviceControl = (deviceId: string) => {
  router.push(`/control/${deviceId}`)
}

const getDeviceIconColor = (device: Device) => {
  if (device.status === 'error') return '#ef4444'
  if (!device.isOn) return '#9ca3af'
  return '#409eff'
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

const getValueUnit = (type: string) => {
  const unitMap: Record<string, string> = {
    light: '%',
    thermostat: '°C',
    sensor: '%'
  }
  return unitMap[type] || ''
}

const formatTime = (time: string) => {
  return dayjs(time).format('YYYY-MM-DD HH:mm')
}

// 生命周期
onMounted(() => {
  fetchDevices()
})
</script>

<style scoped>
.dashboard {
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

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}

.stat-card {
  transition: all 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
}

.device-list-card {
  min-height: 500px;
}

.device-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
}

.device-card {
  transition: all 0.2s ease;
}

.device-card:hover {
  transform: translateY(-2px);
}

@media (max-width: 768px) {
  .device-grid {
    grid-template-columns: 1fr;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .header {
    padding: 0 16px;
  }
  
  .main-content {
    padding: 16px;
  }
}
</style>