import { useCallback, useState } from 'react'

export default function ImageUpload({ onImageSelected, isLoading }) {
  const [dragging, setDragging] = useState(false)
  const [preview, setPreview] = useState(null)
  const [fileName, setFileName] = useState('')

  const handleFile = useCallback(
    (file) => {
      if (!file || !file.type.startsWith('image/')) return
      setFileName(file.name)
      const url = URL.createObjectURL(file)
      setPreview(url)
      onImageSelected(file, url)
    },
    [onImageSelected]
  )

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }

  return (
    <div className="card h-full flex flex-col gap-4">
      <h2 className="section-title">Upload Image</h2>
      <p className="section-sub">Upload a bridge photo to analyse rust presence</p>

      {/* Drop zone */}
      <label
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-8 cursor-pointer transition-all
          ${dragging
            ? 'border-brand-blue bg-brand-blueSoft'
            : 'border-brand-border hover:border-brand-blue hover:bg-brand-blueSoft/50'
          }`}
      >
        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFile(e.target.files[0])} />
        <span className="text-5xl mb-3">📸</span>
        <p className="text-brand-text font-medium text-center">
          Drag &amp; drop or{' '}
          <span className="text-brand-blue underline">click to select</span>
        </p>
        <p className="text-brand-muted text-xs mt-1">JPG, PNG, BMP, WEBP supported</p>
      </label>

      {/* Filename */}
      {fileName && (
        <p className="text-xs text-brand-muted text-center truncate">
          📎 {fileName}
        </p>
      )}

      {/* Preview */}
      {preview && (
        <div className="rounded-xl overflow-hidden border border-brand-border shadow-sm">
          <img src={preview} alt="preview" className="w-full object-cover max-h-56" />
        </div>
      )}

      {/* Analyse button */}
      <button
        disabled={!preview || isLoading}
        onClick={() => onImageSelected(null, null, true)}
        className="btn-primary w-full mt-auto flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <>
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
            </svg>
            Analysing…
          </>
        ) : '🔍 Analyse for Rust'}
      </button>
    </div>
  )
}
