import React from 'react';
import { OfferFormModal } from './OfferFormModal';

export function CreateOfferModal({ isOpen, onClose, onSave, packages = [] }) {
  return (
    <OfferFormModal
      isOpen={isOpen}
      onClose={onClose}
      initialOffer={null}
      packages={packages}
      onSave={onSave}
    />
  );
}

export default CreateOfferModal;
