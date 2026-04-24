import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

const api = axios.create({ baseURL: BASE_URL })

/**
 * POST /detect-rust
 * Sends an image file and returns rust detection results.
 * Throws an error with the backend's detail message if image is rejected by AI Gatekeeper.
 * @param {File} imageFile
 */
export async function detectRust(imageFile) {
  const formData = new FormData()
  formData.append('file', imageFile)
  try {
    const response = await api.post('/detect-rust', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return response.data
  } catch (error) {
    // Extract detail message from backend error response (AI Gatekeeper or other validation)
    if (error.response?.data?.detail) {
      throw new Error(error.response.data.detail)
    }
    throw error
  }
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
