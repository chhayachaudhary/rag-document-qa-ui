import axios from 'axios'

const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000',
})

// attach token to every request if it exists
API.interceptors.request.use((config) => {
    const token = localStorage.getItem('token')
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

export const registerUser = (email, password) =>
    API.post('/auth/register', { email, password })

export const loginUser = (email, password) =>
    API.post('/auth/login', { email, password })

export const uploadDocument = (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return API.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    })
}

export const askQuestion = (question, filenames) =>
    API.post('/qa/ask', { question, filenames })
