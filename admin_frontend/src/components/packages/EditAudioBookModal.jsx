import React from 'react';
import { AudioBookFormModal } from './AudioBookFormModal';

export function EditAudioBookModal({ book, isOpen, onClose, onSave }) {
  return (
    <AudioBookFormModal
      isOpen={isOpen}
      onClose={onClose}
      initialBook={book}
      onSave={onSave}
    />
  );
}

export default EditAudioBookModal;
