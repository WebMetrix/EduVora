import React from 'react';
import { MappingFormModal } from './MappingFormModal';

export function CreateMappingModal({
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
      initialMapping={null}
      allMappings={allMappings}
      packages={packages}
      pairedProducts={pairedProducts}
      onSave={onSave}
    />
  );
}

export default CreateMappingModal;
