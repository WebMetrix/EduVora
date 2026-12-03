import React from 'react';
import { MappingFormModal } from './MappingFormModal';

export function CreateMappingModal({ isOpen, onClose, allMappings = [], onSave }) {
  return (
    <MappingFormModal
      isOpen={isOpen}
      onClose={onClose}
      initialMapping={null}
      allMappings={allMappings}
      onSave={onSave}
    />
  );
}

export default CreateMappingModal;
