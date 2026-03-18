import axios from 'axios'
import type { Device } from '@/types/device'

// 创建axios实例
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// 请求拦截器
apiClient.interceptors.request.use(
  (config) => {
    // 可以在这里添加认证token
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
apiClient.interceptors.response.use(
  (response) => {
    // 处理标准响应格式
    if (response.data && response.data.code === 200) {
      return response.data.data
    }
    return response.data
  },
  (error) => {
    // 统一错误处理
    console.error('API Error:', error.response?.data || error.message)
    
    if (error.response?.status === 401) {
      // 未授权，跳转到登录页
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    
    return Promise.reject(error.response?.data || error.message)
  }
)

// 设备API
export const deviceApi = {
  // 获取设备列表
  getDevices: (params?: {
    room?: string
    type?: string
    status?: string
    page?: number
    limit?: number
  }) => {
    return apiClient.get('/devices', { params })
  },
  
  // 获取单个设备
  getDevice: (id: string) => {
    return apiClient.get(`/devices/${id}`)
  },
  
  // 创建设备
  createDevice: (data: Partial<Device>) => {
    return apiClient.post('/devices', data)
  },
  
  // 更新设备
  updateDevice: (id: string, data: Partial<Device>) => {
    return apiClient.put(`/devices/${id}`, data)
  },
  
  // 删除设备
  deleteDevice: (id: string) => {
    return apiClient.delete(`/devices/${id}`)
  },
  
  // 控制设备开关
  toggleDevice: (id: string, action: 'toggle' | 'on' | 'off' = 'toggle') => {
    return apiClient.post(`/devices/${id}/toggle`, { action })
  },
  
  // 调整设备数值
  adjustDevice: (id: string, value: number, unit?: string) => {
    return apiClient.post(`/devices/${id}/adjust`, { value, unit })
  },
  
  // 切换设备模式
  changeDeviceMode: (id: string, mode: string) => {
    return apiClient.post(`/devices/${id}/mode`, { mode })
  },
  
  // 批量控制设备
  batchControl: (deviceIds: string[], action: string, value?: any) => {
    return apiClient.post('/devices/batch-control', { deviceIds, action, value })
  },
  
  // 获取设备统计
  getDeviceStats: () => {
    return apiClient.get('/devices/stats')
  },
}

// 房间API
export const roomApi = {
  // 获取房间列表
  getRooms: () => {
    return apiClient.get('/rooms')
  },
  
  // 获取房间详情
  getRoom: (id: string) => {
    return apiClient.get(`/rooms/${id}`)
  },
  
  // 创建房间
  createRoom: (data: { name: string; description?: string }) => {
    return apiClient.post('/rooms', data)
  },
  
  // 更新房间
  updateRoom: (id: string, data: Partial<{ name: string; description: string }>) => {
    return apiClient.put(`/rooms/${id}`, data)
  },
  
  // 删除房间
  deleteRoom: (id: string) => {
    return apiClient.delete(`/rooms/${id}`)
  },
}

// 认证API
export const authApi = {
  // 用户登录
  login: (username: string, password: string) => {
    return apiClient.post('/auth/login', { username, password })
  },
  
  // 用户登出
  logout: () => {
    return apiClient.post('/auth/logout')
  },
  
  // 获取当前用户信息
  getCurrentUser: () => {
    return apiClient.get('/auth/me')
  },
}

// 统计API
export const statsApi = {
  // 获取系统统计
  getSystemStats: () => {
    return apiClient.get('/stats')
  },
  
  // 获取能耗趋势
  getEnergyTrend: (period: string = 'week', startDate?: string, endDate?: string) => {
    return apiClient.get('/stats/energy/trend', {
      params: { period, startDate, endDate }
    })
  },
}

export default apiClient