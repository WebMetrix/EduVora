import React from 'react';
import { MappingFormModal } from './MappingFormModal';

export function EditMappingModal({
  mapping,
  isOpen,
  onClose,
  allMappings = [],
  onSave,
}) {
  return (
    <MappingFormModal
      isOpen={isOpen}
      onClose={onClose}
      initialMapping={mapping}
      allMappings={allMappings}
      onSave={onSave}
    />
  );
}

export default EditMappingModal;
