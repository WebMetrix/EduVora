import React from 'react';
import { AudioBookFormModal } from './AudioBookFormModal';

export function EditAudioBookModal({ book, isOpen, onClose, onSave, ebooks = [] }) {
  return (
    <AudioBookFormModal
      isOpen={isOpen}
      onClose={onClose}
      initialBook={book}
      ebooks={ebooks}
      onSave={onSave}
    />
  );
}

export default EditAudioBookModal;
