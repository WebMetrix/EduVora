import React from 'react';
import { PackageFormModal } from './PackageFormModal';

export function CreatePackageModal({ isOpen, onClose, onSave }) {
  return (
    <PackageFormModal
      isOpen={isOpen}
      onClose={onClose}
      initialPackage={null}
      onSave={onSave}
    />
  );
}

export default CreatePackageModal;
