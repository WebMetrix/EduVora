import React from 'react';
import { OfferFormModal } from './OfferFormModal';

export function EditOfferModal({ offer, isOpen, onClose, onSave }) {
  return (
    <OfferFormModal
      isOpen={isOpen}
      onClose={onClose}
      initialOffer={offer}
      onSave={onSave}
    />
  );
}

export default EditOfferModal;
