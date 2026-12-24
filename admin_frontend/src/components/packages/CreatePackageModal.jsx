import React from 'react';
import { PackageFormModal } from './PackageFormModal';

export function CreatePackageModal({ isOpen, onClose, onSave, catalog }) {
  return (
    <PackageFormModal
      isOpen={isOpen}
      onClose={onClose}
      initialPackage={null}
      catalog={catalog}
      onSave={onSave}
    />
  );
}

export default CreatePackageModal;
