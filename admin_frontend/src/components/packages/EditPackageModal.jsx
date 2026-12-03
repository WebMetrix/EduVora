import React from 'react';
import { PackageFormModal } from './PackageFormModal';

export function EditPackageModal({ pkg, isOpen, onClose, onSave, onDelete }) {
  return (
    <PackageFormModal
      isOpen={isOpen}
      onClose={onClose}
      initialPackage={pkg}
      onSave={onSave}
      onDelete={onDelete}
    />
  );
}

export default EditPackageModal;
