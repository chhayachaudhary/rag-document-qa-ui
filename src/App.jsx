import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Ask from './pages/Ask'

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'))

  return (
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<Navigate to={token ? '/chat' : '/login'} />} />
        <Route path='/login' element={<Login setToken={setToken} />} />
        <Route path='/register' element={<Register />} />
        <Route path='/chat' element={token ? <Ask /> : <Navigate to='/login' />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
