import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, X, Image } from 'lucide-react';

export default function ImageDropzone({ files, onChange, maxFiles = 5, label = 'Upload Images' }) {
  const onDrop = useCallback(
    (accepted) => {
      const newFiles = [...files, ...accepted].slice(0, maxFiles);
      onChange(newFiles);
    },
    [files, onChange, maxFiles]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] },
    maxFiles,
    maxSize: 5 * 1024 * 1024,
  });

  const removeFile = (index) => {
    const newFiles = files.filter((_, i) => i !== index);
    onChange(newFiles);
  };

  return (
    <div>
      <label className="label">{label}</label>

      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors duration-200
          ${isDragActive
            ? 'border-primary-400 bg-primary-50'
            : 'border-slate-200 hover:border-primary-300 hover:bg-slate-50'
          }`}
      >
        <input {...getInputProps()} />
        <Upload size={22} className={`mx-auto mb-2 ${isDragActive ? 'text-primary-500' : 'text-slate-400'}`} />
        <p className="text-sm font-medium text-slate-600">
          {isDragActive ? 'Drop images here...' : 'Drag & drop images here'}
        </p>
        <p className="text-xs text-slate-400 mt-1">
          or <span className="text-primary-600 font-medium">browse</span> · JPG, PNG, WEBP up to 5MB · max {maxFiles} files
        </p>
      </div>

      {/* Preview grid */}
      {files.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mt-3">
          {files.map((file, i) => (
            <div key={i} className="relative group aspect-square rounded-lg overflow-hidden bg-slate-100">
              <img
                src={URL.createObjectURL(file)}
                alt=""
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => removeFile(i)}
                className="absolute top-1 right-1 w-6 h-6 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={12} className="text-white" />
              </button>
            </div>
          ))}
          {files.length < maxFiles && (
            <div
              {...getRootProps()}
              className="aspect-square rounded-lg border-2 border-dashed border-slate-200 flex items-center justify-center cursor-pointer hover:border-primary-300 transition-colors"
            >
              <input {...getInputProps()} />
              <Image size={18} className="text-slate-300" />
            </div>
          )}
        </div>
      )}

      <p className="text-xs text-slate-400 mt-2">{files.length}/{maxFiles} files selected</p>
    </div>
  );
}
