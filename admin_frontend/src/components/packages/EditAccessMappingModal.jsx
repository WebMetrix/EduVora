import React from 'react';
import { AccessMappingFormModal } from './AccessMappingFormModal';

export function EditAccessMappingModal({ mapping, isOpen, onClose, onSave }) {
  return (
    <AccessMappingFormModal
      isOpen={isOpen}
      onClose={onClose}
      initialMapping={mapping}
      onSave={onSave}
    />
  );
}

export default EditAccessMappingModal;
