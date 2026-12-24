import React from 'react';
import { AudioBookFormModal } from './AudioBookFormModal';

export function CreateAudioBookModal({ isOpen, onClose, onSave, ebooks = [] }) {
  return (
    <AudioBookFormModal
      isOpen={isOpen}
      onClose={onClose}
      initialBook={null}
      ebooks={ebooks}
      onSave={onSave}
    />
  );
}

export default CreateAudioBookModal;
