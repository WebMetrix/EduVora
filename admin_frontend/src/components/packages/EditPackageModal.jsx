import React from 'react';
import { PackageFormModal } from './PackageFormModal';

export function EditPackageModal({ pkg, isOpen, onClose, onSave, onDelete, catalog }) {
  return (
    <PackageFormModal
      isOpen={isOpen}
      onClose={onClose}
      initialPackage={pkg}
      catalog={catalog}
      onSave={onSave}
      onDelete={onDelete}
    />
  );
}

export default EditPackageModal;
