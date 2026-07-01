'use client';

import { useState, useRef, useEffect } from 'react';
import { renameDocument } from '@/app/dashboard/documents/actions';

interface EditableFilenameProps {
  documentId: string;
  initialFilename: string;
  textClassName?: string;
}

export default function EditableFilename({ 
  documentId, 
  initialFilename,
  textClassName = "font-medium text-[13px] text-foreground max-w-[200px] truncate block"
}: EditableFilenameProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [filename, setFilename] = useState(initialFilename);
  const [isSaving, setIsSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Split filename and extension
  const lastDotIndex = filename.lastIndexOf('.');
  const hasExtension = lastDotIndex !== -1 && lastDotIndex !== 0;
  
  const baseName = hasExtension ? filename.substring(0, lastDotIndex) : filename;
  const extension = hasExtension ? filename.substring(lastDotIndex) : '';

  const [editValue, setEditValue] = useState(baseName);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleSave = async () => {
    if (!editValue.trim() || editValue === baseName) {
      setIsEditing(false);
      setEditValue(baseName); // Reset
      return;
    }

    const newFilename = `${editValue.trim()}${extension}`;
    
    setIsSaving(true);
    try {
      await renameDocument(documentId, newFilename);
      setFilename(newFilename);
    } catch (error) {
      console.error('Failed to rename:', error);
      setEditValue(baseName); // Revert on error
    } finally {
      setIsSaving(false);
      setIsEditing(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
      setEditValue(baseName);
    }
  };

  if (isEditing) {
    return (
      <div className="flex items-center gap-0 max-w-[200px]" onClick={(e) => e.preventDefault()}>
        <input
          ref={inputRef}
          type="text"
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={handleSave}
          onKeyDown={handleKeyDown}
          disabled={isSaving}
          className={`flex-1 min-w-0 bg-background border border-[#9CA3AF] text-foreground text-[13px] rounded px-1.5 py-0.5 focus:outline-none focus:ring-1 focus:ring-ring ${isSaving ? 'opacity-50' : ''}`}
        />
        <span className="text-[13px] text-muted-foreground shrink-0 ml-0.5">{extension}</span>
      </div>
    );
  }

  return (
    <span 
      className={`cursor-text hover:text-primary transition-colors ${textClassName} ${isSaving ? 'opacity-50' : ''}`}
      title={filename}
      onClick={(e) => e.preventDefault()}
      onDoubleClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsEditing(true);
      }}
    >
      {filename}
    </span>
  );
}
