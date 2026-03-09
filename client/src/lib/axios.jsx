import axios from 'axios'

const isProduction = import.meta.env.VITE_NODE_ENV === 'production'

console.log('Axios base URL:', isProduction )

export const axiosInstance = axios.create({
  baseURL: isProduction ? '/api' : 'http://localhost:5000/api',
  withCredentials: true,
})