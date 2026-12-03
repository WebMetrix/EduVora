import React from 'react';
import { EbookFormModal } from './EbookFormModal';

export function EditEbookModal({ book, isOpen, onClose, onSave }) {
  return (
    <EbookFormModal
      isOpen={isOpen}
      onClose={onClose}
      initialBook={book}
      onSave={onSave}
    />
  );
}

export default EditEbookModal;
