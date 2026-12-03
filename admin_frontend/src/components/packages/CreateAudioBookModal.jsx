import React from 'react';
import { AudioBookFormModal } from './AudioBookFormModal';

export function CreateAudioBookModal({ isOpen, onClose, onSave }) {
  return (
    <AudioBookFormModal
      isOpen={isOpen}
      onClose={onClose}
      initialBook={null}
      onSave={onSave}
    />
  );
}

export default CreateAudioBookModal;
