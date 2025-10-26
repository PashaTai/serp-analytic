'use client';

import { useRef } from 'react';

interface FileUploadProps {
  label: string;
  onFileLoaded: (content: string) => void;
  icon: string;
}

export default function FileUpload({ label, onFileLoaded, icon }: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const arrayBuffer = event.target?.result as ArrayBuffer;
      
      // Пробуем разные кодировки
      let content = '';
      try {
        // Пробуем UTF-8
        const decoder = new TextDecoder('utf-8');
        content = decoder.decode(arrayBuffer);
        
        // Проверяем на наличие знаков вопроса (признак неправильной кодировки)
        if (content.includes('�')) {
          // Пробуем Windows-1251 (русская кодировка)
          const decoder1251 = new TextDecoder('windows-1251');
          content = decoder1251.decode(arrayBuffer);
        }
      } catch (error) {
        console.error('Ошибка декодирования:', error);
        // Fallback на UTF-8
        const decoder = new TextDecoder('utf-8');
        content = decoder.decode(arrayBuffer);
      }
      
      onFileLoaded(content);
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        onChange={handleFileChange}
        className="hidden"
      />
      <button
        onClick={() => inputRef.current?.click()}
        className="flex items-center gap-2 px-6 py-3 bg-white border-2 border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
      >
        <span className="text-2xl">{icon}</span>
        <span className="font-medium text-gray-700">{label}</span>
      </button>
    </div>
  );
}

