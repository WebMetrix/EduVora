import React from 'react';
import { OfferFormModal } from './OfferFormModal';

export function EditOfferModal({ offer, isOpen, onClose, onSave, packages = [] }) {
  return (
    <OfferFormModal
      isOpen={isOpen}
      onClose={onClose}
      initialOffer={offer}
      packages={packages}
      onSave={onSave}
    />
  );
}

export default EditOfferModal;
