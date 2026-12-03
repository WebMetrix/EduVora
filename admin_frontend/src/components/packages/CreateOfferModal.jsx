import React from 'react';
import { OfferFormModal } from './OfferFormModal';

export function CreateOfferModal({ isOpen, onClose, onSave }) {
  return (
    <OfferFormModal
      isOpen={isOpen}
      onClose={onClose}
      initialOffer={null}
      onSave={onSave}
    />
  );
}

export default CreateOfferModal;
