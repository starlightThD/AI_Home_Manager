import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Device } from '@/types/device'
import { deviceApi } from '@/services/api/deviceApi'
export const useDeviceStore = defineStore('device', () => {
  const devices = ref<Device[]>([])
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  // 计算属性保持不变
  const onlineDevices = computed(() => devices.value.filter(d => d.status === 'online'))
  const offlineDevices = computed(() => devices.value.filter(d => d.status === 'offline'))
  const deviceCountByRoom = computed(() => {
    const countMap: Record<string, number> = {}
    devices.value.forEach(device => {
      countMap[device.room] = (countMap[device.room] || 0) + 1
    })
    return countMap
  })

  // 动作：使用 deviceApi
  const fetchDevices = async () => {
    isLoading.value = true
    error.value = null
    try {
      // 调用真实 API，拦截器已处理返回数据格式，直接赋值给 devices
      devices.value = await deviceApi.getDevices()
    } catch (err) {
      error.value = err instanceof Error ? err.message : '获取设备列表失败'
      console.error('Failed to fetch devices:', err)
    } finally {
      isLoading.value = false
    }
  }

  const toggleDevice = async (id: string) => {
    try {
      // 调用真实 API，默认 action 为 'toggle'
      await deviceApi.toggleDevice(id)
      // 手动更新本地设备状态（保证 UI 即时响应）
      const device = devices.value.find(d => d.id === id)
      if (device) {
        device.isOn = !device.isOn
        device.lastUpdated = new Date().toISOString()
      }
    } catch (err) {
      console.error('Failed to toggle device:', err)
      throw err
    }
  }

  const updateDevice = async (id: string, updates: Partial<Device>) => {
    try {
      // 调用真实 API，假设返回更新后的设备对象
      const updatedDevice = await deviceApi.updateDevice(id, updates)
      const index = devices.value.findIndex(d => d.id === id)
      if (index !== -1) {
        devices.value[index] = updatedDevice
      }
      return updatedDevice
    } catch (err) {
      console.error('Failed to update device:', err)
      throw err
    }
  }

  const getDeviceById = (id: string) => {
    return devices.value.find(d => d.id === id)
  }

  return {
    devices,
    isLoading,
    error,
    onlineDevices,
    offlineDevices,
    deviceCountByRoom,
    fetchDevices,
    toggleDevice,
    updateDevice,
    getDeviceById,
  }
})