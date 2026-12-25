import React from 'react';
import { AccessMappingFormModal } from './AccessMappingFormModal';

export function CreateAccessMappingModal({ isOpen, onClose, onSave, packages = [] }) {
  return (
    <AccessMappingFormModal
      isOpen={isOpen}
      onClose={onClose}
      initialMapping={null}
      packages={packages}
      onSave={onSave}
    />
  );
}

export default CreateAccessMappingModal;
