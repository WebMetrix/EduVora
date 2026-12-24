import React from 'react';
import { EbookFormModal } from './EbookFormModal';

export function CreateEbookModal({ isOpen, onClose, onSave, courses = [] }) {
  return (
    <EbookFormModal
      isOpen={isOpen}
      onClose={onClose}
      initialBook={null}
      courses={courses}
      onSave={onSave}
    />
  );
}

export default CreateEbookModal;
