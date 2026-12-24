import React from 'react';
import { AccessMappingFormModal } from './AccessMappingFormModal';

export function EditAccessMappingModal({ mapping, isOpen, onClose, onSave, packages = [] }) {
  return (
    <AccessMappingFormModal
      isOpen={isOpen}
      onClose={onClose}
      initialMapping={mapping}
      packages={packages}
      onSave={onSave}
    />
  );
}

export default EditAccessMappingModal;
