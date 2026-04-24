import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

const api = axios.create({ baseURL: BASE_URL })

/**
 * POST /detect-rust
 * Sends an image file and returns rust detection results.
 * @param {File} imageFile
 */
export async function detectRust(imageFile) {
  const formData = new FormData()
  formData.append('file', imageFile)
  const response = await api.post('/detect-rust', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return response.data
}

/**
 * POST /predict-rust
 * Sends environmental factors and returns predicted rust growth.
 * @param {{ humidity, temperature, age, pollution_index, distance_from_sea }} payload
 */
export async function predictRust(payload) {
  const response = await api.post('/predict-rust', payload)
  return response.data
}
