import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { askQuestion, uploadDocument } from '../api'

export default function Ask() {
    const navigate = useNavigate()
    const [question, setQuestion] = useState('')
    const [messages, setMessages] = useState([])
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [attachedFiles, setAttachedFiles] = useState([])
    const [filenames, setFilenames] = useState([])
    const [uploading, setUploading] = useState(false)
    const bottomRef = useRef(null)
    const fileInputRef = useRef(null)

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages, loading])

    const handleFileSelect = async (e) => {
        const file = e.target.files[0]
        if (!file) return
        if (attachedFiles.find(f => f.name === file.name)) {
            setError(`"${file.name}" is already uploaded`)
            e.target.value = ''
            return
        }
        setUploading(true)
        setError('')
        try {
            const res = await uploadDocument(file)
            setAttachedFiles((prev) => [...prev, file])
            setFilenames((prev) => [...prev, res.data.filename])
            setMessages((prev) => [...prev, {
                role: 'ai',
                text: `📄 "${res.data.filename}" uploaded successfully — ${res.data.chunks_created} chunks created.`
            }])
        } catch (err) {
            setError('Upload failed. Please try again.')
        } finally {
            setUploading(false)
            e.target.value = ''
        }
    }

    const removeFile = (index) => {
        setAttachedFiles((prev) => prev.filter((_, i) => i !== index))
        setFilenames((prev) => prev.filter((_, i) => i !== index))
    }

    const handleAsk = async (e) => {
        e.preventDefault()
        if (!question.trim()) return
        if (!filenames.length) return setError('Please upload at least one document using the + button')

        const userMessage = question.trim()
        setMessages((prev) => [...prev, { role: 'user', text: userMessage }])
        setQuestion('')
        setError('')
        setLoading(true)

        try {
            const res = await askQuestion(userMessage, filenames)
            setMessages((prev) => [...prev, { role: 'ai', text: res.data.answer }])
        } catch (err) {
            setMessages((prev) => [...prev, { role: 'ai', text: err.response?.data?.detail || 'Something went wrong.' }])
        } finally {
            setLoading(false)
        }
    }

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleAsk(e)
        }
    }

    const handleLogout = () => {
        localStorage.removeItem('token')
        navigate('/login')
    }

    return (
        <div className="flex flex-col h-screen bg-white">

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-3 border-b border-gray-200 bg-white shrink-0">
                <h1 className="text-lg font-semibold text-gray-800">📚 RAG Doc Q&A</h1>
                <div className="flex items-center gap-3">
                    {filenames.length > 0 && (
                        <span className="text-xs text-green-600 bg-green-50 border border-green-200 px-2 py-1 rounded-full">
                            📄 {filenames.length} document{filenames.length > 1 ? 's' : ''} loaded
                        </span>
                    )}
                    <button onClick={handleLogout} className="text-sm text-red-500 hover:underline">Logout</button>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto">
                <div className="max-w-3xl mx-auto w-full px-4 py-6 space-y-6">

                    {messages.length === 0 && (
                        <div className="flex flex-col items-center justify-center mt-[25vh] text-center">
                            <p className="text-5xl mb-4">📚</p>
                            <p className="text-xl font-semibold text-gray-700">RAG Doc Q&A</p>
                            <p className="text-sm text-gray-400 mt-2">Click the <span className="font-semibold text-gray-500">+</span> button to upload documents, then ask anything about them</p>
                        </div>
                    )}

                    {messages.map((msg, i) => (
                        <div key={i} className="flex items-start gap-3">
                            {msg.role === 'ai' ? (
                                <div className="w-8 h-8 rounded-md bg-green-600 text-white flex items-center justify-center text-xs font-bold shrink-0">AI</div>
                            ) : (
                                <div className="w-8 h-8 rounded-full bg-gray-700 text-white flex items-center justify-center text-xs font-bold shrink-0">You</div>
                            )}
                            <div className="flex-1 pt-1">
                                <p className="text-sm font-semibold text-gray-800 mb-1">{msg.role === 'ai' ? 'RAG Doc Q&A' : 'You'}</p>
                                <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                            </div>
                        </div>
                    ))}

                    {(loading || uploading) && (
                        <div className="flex items-start gap-3">
                            <div className="w-8 h-8 rounded-md bg-green-600 text-white flex items-center justify-center text-xs font-bold shrink-0">AI</div>
                            <div className="flex-1 pt-1">
                                <p className="text-sm font-semibold text-gray-800 mb-1">RAG Doc Q&A</p>
                                <div className="flex gap-1 items-center h-5">
                                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0ms]"></span>
                                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:150ms]"></span>
                                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:300ms]"></span>
                                </div>
                            </div>
                        </div>
                    )}

                    <div ref={bottomRef} />
                </div>
            </div>

            {/* Input bar */}
            <div className="shrink-0 bg-white px-4 pb-6 pt-2">
                <div className="max-w-3xl mx-auto w-full">
                    {error && <p className="text-red-500 text-xs mb-2 text-center">{error}</p>}

                    {/* File badges */}
                    {attachedFiles.length > 0 && (
                        <div className="flex items-center gap-2 flex-wrap mb-2 px-1">
                            {attachedFiles.map((file, i) => (
                                <span key={i} className="text-xs text-green-700 bg-green-50 border border-green-200 px-3 py-1 rounded-full flex items-center gap-1">
                                    📄 {file.name}
                                    <button onClick={() => removeFile(i)} className="ml-1 text-green-500 hover:text-red-500">✕</button>
                                </span>
                            ))}
                        </div>
                    )}

                    <form onSubmit={handleAsk} className="flex items-end gap-2 bg-gray-100 rounded-2xl px-3 py-3 border border-gray-300 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent">
                        <input
                            type="file"
                            accept=".pdf"
                            ref={fileInputRef}
                            onChange={handleFileSelect}
                            className="hidden"
                        />
                        <button
                            type="button"
                            onClick={() => fileInputRef.current.click()}
                            disabled={uploading}
                            className="w-8 h-8 rounded-full bg-white border border-gray-300 text-gray-500 hover:text-blue-600 hover:border-blue-400 flex items-center justify-center text-lg transition disabled:opacity-40 shrink-0"
                        >
                            +
                        </button>
                        <textarea
                            value={question}
                            onChange={(e) => setQuestion(e.target.value)}
                            onKeyDown={handleKeyDown}
                            rows={1}
                            placeholder={filenames.length ? 'Ask a question about your documents...' : 'Upload documents first using the + button...'}
                            className="flex-1 bg-transparent text-sm text-gray-800 placeholder-gray-400 focus:outline-none resize-none"
                        />
                        <button
                            type="submit"
                            disabled={loading || !question.trim()}
                            className="text-gray-400 hover:text-blue-600 disabled:opacity-30 transition shrink-0"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                            </svg>
                        </button>
                    </form>
                    <p className="text-xs text-center text-gray-400 mt-2">Press Enter to send · Shift+Enter for new line</p>
                </div>
            </div>
        </div>
    )
}
