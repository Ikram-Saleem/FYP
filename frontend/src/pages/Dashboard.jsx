import { useState, useCallback } from 'react'
import ImageUpload from '../components/ImageUpload'
import ResultsCard from '../components/ResultsCard'
import { detectRust } from '../api/rustApi'

export default function Dashboard() {
  const [selectedFile, setSelectedFile] = useState(null)
  const [originalPreview, setOriginalPreview] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleImageSelected = useCallback(
    async (file, url, analyse = false) => {
      if (analyse) {
        if (!selectedFile) return
        setError('')
        setLoading(true)
        try {
          const data = await detectRust(selectedFile)
          setResult(data)
        } catch (err) {
          // Extract error message from backend (AI Gatekeeper or validation error)
          const errorMessage = err.message || 'Detection failed. Please ensure the backend is running on port 8000.'
          setError(errorMessage)
          // Clear the selected file so user can try again
          setSelectedFile(null)
          setOriginalPreview(null)
          setResult(null)
        } finally {
          setLoading(false)
        }
      } else {
        setSelectedFile(file)
        setOriginalPreview(url)
        setResult(null)
        setError('')
      }
    },
    [selectedFile]
  )

  return (
    <main className="bg-brand-bg min-h-[calc(100vh-64px)]">
      <div className="max-w-7xl mx-auto px-6 py-10">

        {/* Page header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-brand-navy">Rust Detection Dashboard</h1>
          <p className="text-brand-muted mt-1 text-sm">
            Upload a bridge photograph — the AI will highlight rust regions and calculate coverage percentage.
          </p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-500 rounded-lg px-5 py-4 text-sm shadow-sm">
            <div className="flex items-start gap-3">
              <span className="text-xl flex-shrink-0">⚠️</span>
              <div className="flex-1">
                <p className="font-semibold text-red-700 mb-1">Image Rejected by AI Validation</p>
                <p className="text-red-600">{error}</p>
              </div>
              <button
                onClick={() => setError('')}
                className="flex-shrink-0 text-red-500 hover:text-red-700 transition-colors"
                aria-label="Close error"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left – upload */}
          <div className="lg:col-span-1">
            <ImageUpload onImageSelected={handleImageSelected} isLoading={loading} />
          </div>

          {/* Right – results */}
          <div className="lg:col-span-2">
            <ResultsCard result={result} originalImage={originalPreview} />
          </div>
        </div>
      </div>
    </main>
  )
}
