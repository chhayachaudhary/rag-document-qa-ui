import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { uploadDocument } from '../api'

export default function Upload() {
    const [file, setFile] = useState(null)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()

    const handleUpload = async (e) => {
        e.preventDefault()
        if (!file) return setError('Please select a PDF file')
        setError('')
        setSuccess('')
        setLoading(true)
        try {
            const res = await uploadDocument(file)
            setSuccess(`"${res.data.filename}" uploaded — ${res.data.chunks_created} chunks created`)
            setTimeout(() => navigate('/ask', { state: { filename: res.data.filename } }), 1500)
        } catch (err) {
            setError(err.response?.data?.detail || 'Upload failed')
        } finally {
            setLoading(false)
        }
    }

    const handleLogout = () => {
        localStorage.removeItem('token')
        navigate('/login')
    }

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center">
            <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-gray-800">Upload Document</h1>
                    <button onClick={handleLogout} className="text-sm text-red-500 hover:underline">Logout</button>
                </div>
                <form onSubmit={handleUpload} className="space-y-4">
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                        <input
                            type="file"
                            accept=".pdf"
                            onChange={(e) => setFile(e.target.files[0])}
                            className="hidden"
                            id="file-input"
                        />
                        <label htmlFor="file-input" className="cursor-pointer text-blue-600 hover:underline">
                            {file ? file.name : 'Click to select a PDF file'}
                        </label>
                    </div>
                    {error && <p className="text-red-500 text-sm">{error}</p>}
                    {success && <p className="text-green-500 text-sm">{success}</p>}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                    >
                        {loading ? 'Uploading...' : 'Upload'}
                    </button>
                </form>
            </div>
        </div>
    )
}
