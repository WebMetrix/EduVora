import React from 'react';
import { AccessMappingFormModal } from './AccessMappingFormModal';

export function CreateAccessMappingModal({ isOpen, onClose, onSave }) {
  return (
    <AccessMappingFormModal
      isOpen={isOpen}
      onClose={onClose}
      initialMapping={null}
      onSave={onSave}
    />
  );
}

export default CreateAccessMappingModal;
