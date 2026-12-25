import React from 'react';
import { MappingFormModal } from './MappingFormModal';

export function EditMappingModal({
  mapping,
  isOpen,
  onClose,
  allMappings = [],
  packages = [],
  pairedProducts = [],
  onSave,
}) {
  return (
    <MappingFormModal
      isOpen={isOpen}
      onClose={onClose}
      initialMapping={mapping}
      allMappings={allMappings}
      packages={packages}
      pairedProducts={pairedProducts}
      onSave={onSave}
    />
  );
}

export default EditMappingModal;
