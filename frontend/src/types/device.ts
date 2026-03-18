export type DeviceType = 
  | 'light' 
  | 'thermostat' 
  | 'camera' 
  | 'lock' 
  | 'sensor' 
  | 'outlet' 
  | 'fan' 
  | 'tv'

export type DeviceStatus = 'online' | 'offline' | 'error' | 'updating'

export interface Device {
  id: string
  name: string
  type: DeviceType
  status: DeviceStatus
  isOn: boolean
  room: string
  value?: number // 亮度(0-100)、温度(16-30)、湿度等
  mode?: string // 模式：自动、手动、节能、睡眠等
  lastUpdated: string
  powerConsumption?: number // 功耗，单位：瓦
  batteryLevel?: number // 电池电量，0-100
  icon?: string // 设备图标
  description?: string
}

export interface DeviceControl {
  deviceId: string
  action: 'toggle' | 'adjust' | 'mode'
  value?: any
  timestamp: string
}

export interface Room {
  id: string
  name: string
  deviceCount: number
  temperature?: number
  humidity?: number
}