import React from 'react';
import { EbookFormModal } from './EbookFormModal';

export function EditEbookModal({ book, isOpen, onClose, onSave, courses = [] }) {
  return (
    <EbookFormModal
      isOpen={isOpen}
      onClose={onClose}
      initialBook={book}
      courses={courses}
      onSave={onSave}
    />
  );
}

export default EditEbookModal;
