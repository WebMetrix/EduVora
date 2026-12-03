import React from 'react';
import { EbookFormModal } from './EbookFormModal';

export function CreateEbookModal({ isOpen, onClose, onSave }) {
  return (
    <EbookFormModal
      isOpen={isOpen}
      onClose={onClose}
      initialBook={null}
      onSave={onSave}
    />
  );
}

export default CreateEbookModal;
