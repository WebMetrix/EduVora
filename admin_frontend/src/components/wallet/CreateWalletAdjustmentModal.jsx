import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSelector } from 'react-redux';
import {
  SlidersHorizontal,
  PlusCircle,
  AlertCircle,
  User,
  Wallet,
  ArrowUp,
  ArrowDown,
  Paperclip,
  Hash,
  X,
} from 'lucide-react';
import ModalShell from '../common/ModalShell';
import CustomSelect from '../common/CustomSelect';
import { formatDisplayDate } from '../../utils/dateFilterUtils';

const SOURCE_OPTIONS = [
  { label: 'Admin', value: 'Admin' },
  { label: 'Campaign', value: 'Campaign' },
  { label: 'Support', value: 'Support' },
  { label: 'System Correction', value: 'System Correction' },
];

const formatINR = (num) =>
  `₹ ${Number(num || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function CreateWalletAdjustmentModal({ isOpen, onClose, onCreate }) {
  const members = useSelector((state) => state.wallet?.userWallets?.items || []);
  const fileInputRef = useRef(null);

  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [adjustmentType, setAdjustmentType] = useState('Credit');
  const [walletSource, setWalletSource] = useState('Admin');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [referenceId, setReferenceId] = useState('');
  const [attachment, setAttachment] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setError('');
      if (!selectedMemberId && members.length > 0) {
        setSelectedMemberId(members[0].memberId);
      }
    }
  }, [isOpen, members, selectedMemberId]);

  const memberOptions = useMemo(
    () =>
      members.map((m) => ({
        label: `${m.memberId} – ${m.name}`,
        value: m.memberId,
      })),
    [members]
  );

  const selectedMember = useMemo(
    () => members.find((m) => m.memberId === selectedMemberId) || null,
    [members, selectedMemberId]
  );

  const numericAmount = useMemo(() => {
    const cleaned = Number(String(amount).replace(/[^0-9.]/g, ''));
    return Number.isFinite(cleaned) && cleaned > 0 ? cleaned : 0;
  }, [amount]);

  const currentBalance = Number(selectedMember?.availableBalance ?? 0);
  const afterAdjustmentBalance = useMemo(() => {
    if (!selectedMember) return 0;
    return adjustmentType === 'Credit'
      ? currentBalance + numericAmount
      : currentBalance - numericAmount;
  }, [selectedMember, adjustmentType, currentBalance, numericAmount]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Attachment size must not exceed 5 MB.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    setError('');
    setAttachment(file);
  };

  const handleClearFile = () => {
    setAttachment(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedMember) {
      setError('Please select a member for this adjustment.');
      return;
    }
    if (!numericAmount || numericAmount <= 0) {
      setError('Please enter a valid positive adjustment amount.');
      return;
    }
    if (!reason.trim()) {
      setError('Please provide a reason / remarks for this adjustment.');
      return;
    }
    if (adjustmentType === 'Debit' && afterAdjustmentBalance < 0) {
      setError('Debit amount cannot exceed the member’s current available wallet balance.');
      return;
    }

    const now = new Date();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const adjustedOn = `${String(now.getDate()).padStart(2, '0')} ${months[now.getMonth()]} ${now.getFullYear()}, ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    onCreate?.({
      adjustmentId: `ADJ${String(Math.floor(100000 + Math.random() * 899999))}`,
      memberId: selectedMember.memberId,
      memberName: selectedMember.name,
      email: selectedMember.email,
      initials: selectedMember.initials,
      avatarBg: selectedMember.avatarBg,
      adjustmentType,
      amount: numericAmount,
      walletSource,
      reason: reason.trim(),
      referenceId: referenceId.trim(),
      attachmentName: attachment?.name || '',
      adjustedBy: 'Admin User',
      adjustedOn,
      status: 'Completed',
    });

    setAmount('');
    setReason('');
    setReferenceId('');
    handleClearFile();
    setError('');
    onClose?.();
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={handleSubmit}
      title="Create Wallet Adjustment"
      subtitle="Add a manual credit or debit adjustment to a user's wallet."
      icon={SlidersHorizontal}
      size="large"
      zIndexClass="z-[10000]"
      footer={
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-[12.5px] font-bold hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-[12.5px] font-bold shadow-sm shadow-indigo-600/20 transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create Adjustment</span>
          </button>
        </div>
      }
    >
      <div className="space-y-3 text-[12px]">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-rose-700 font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Left Form Column */}
          <div className="lg:col-span-8 space-y-3.5 bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-4 shadow-2xs">
            {/* Row 1: Member & Adjustment Type */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Member <span className="text-rose-500">*</span>
                </label>
                <div className="relative flex items-center gap-1.5">
                  <div className="flex-1 min-w-0">
                    <CustomSelect
                      options={memberOptions}
                      value={selectedMemberId}
                      placeholder="Select member"
                      leftIcon={<User className="w-3.5 h-3.5 text-slate-400" />}
                      onChange={(val) => {
                        setSelectedMemberId(val);
                        if (error) setError('');
                      }}
                      buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
                      textClassName="text-[12px] font-bold text-slate-800 truncate"
                      iconClassName="w-3.5 h-3.5 text-slate-400"
                    />
                  </div>
                  {selectedMemberId && (
                    <button
                      type="button"
                      onClick={() => setSelectedMemberId('')}
                      title="Clear selected member"
                      aria-label="Clear selected member"
                      className="h-10 w-9 rounded-xl border border-slate-200/90 bg-white hover:bg-rose-50 hover:border-rose-200 text-slate-400 hover:text-rose-600 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Adjustment Type <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2 h-10">
                  <button
                    type="button"
                    onClick={() => setAdjustmentType('Credit')}
                    className={`flex items-center justify-center gap-2 px-3 rounded-xl border text-[12px] font-bold transition-all cursor-pointer ${
                      adjustmentType === 'Credit'
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-700 shadow-2xs'
                        : 'bg-white border-slate-200/90 text-slate-600 hover:border-emerald-200'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        adjustmentType === 'Credit'
                          ? 'border-indigo-600 bg-indigo-600'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {adjustmentType === 'Credit' && (
                        <span className="w-1.5 h-1.5 rounded-full bg-white" />
                      )}
                    </span>
                    <span>Credit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAdjustmentType('Debit')}
                    className={`flex items-center justify-center gap-2 px-3 rounded-xl border text-[12px] font-bold transition-all cursor-pointer ${
                      adjustmentType === 'Debit'
                        ? 'bg-rose-50 border-rose-300 text-rose-600 shadow-2xs'
                        : 'bg-white border-slate-200/90 text-slate-600 hover:border-rose-200'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        adjustmentType === 'Debit'
                          ? 'border-rose-500 bg-rose-500'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {adjustmentType === 'Debit' && (
                        <span className="w-1.5 h-1.5 rounded-full bg-white" />
                      )}
                    </span>
                    <span>Debit</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Row 2: Amount & Wallet Source */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Amount (₹) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[13px] font-extrabold text-slate-700 pointer-events-none">
                    ₹
                  </span>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    value={amount}
                    onChange={(e) => {
                      setAmount(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="2,500.00"
                    className="w-full h-10 pl-8 pr-3 rounded-xl border border-slate-200/90 bg-white font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Wallet Source <span className="text-rose-500">*</span>
                </label>
                <CustomSelect
                  options={SOURCE_OPTIONS}
                  value={walletSource}
                  onChange={setWalletSource}
                  buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
                  textClassName="text-[12px] font-bold text-slate-800"
                  iconClassName="w-3.5 h-3.5 text-slate-400"
                />
              </div>
            </div>

            {/* Row 3: Reason / Remarks */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Reason / Remarks <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={3}
                maxLength={250}
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Goodwill credit for campaign participation."
                className="w-full p-3 rounded-xl border border-slate-200/90 bg-white font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 resize-none transition-all"
              />
              <div className="flex justify-end mt-1">
                <span className="text-[11px] font-semibold text-slate-400 tabular-nums">
                  {reason.length} / 250
                </span>
              </div>
            </div>

            {/* Row 4: Reference ID (Optional) */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Reference ID (Optional)
              </label>
              <div className="relative">
                <Hash className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={referenceId}
                  onChange={(e) => setReferenceId(e.target.value)}
                  placeholder="Enter reference ID (e.g. CAMPAIGN001)"
                  className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-200/90 bg-white font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all"
                />
              </div>
            </div>

            {/* Row 5: Attachment (Optional) */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Attachment (Optional)
              </label>
              <div className="min-h-10 rounded-xl border border-slate-200/90 bg-slate-50/40 px-3 py-1.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <Paperclip className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/80 text-indigo-700 font-bold text-[11px] transition-colors cursor-pointer shrink-0"
                  >
                    Choose File
                  </button>
                  <span className="text-[11.5px] font-medium text-slate-600 truncate">
                    {attachment ? attachment.name : 'No file chosen'}
                  </span>
                  {attachment && (
                    <button
                      type="button"
                      onClick={handleClearFile}
                      className="p-0.5 rounded text-slate-400 hover:text-rose-500 cursor-pointer shrink-0"
                      title="Remove attachment"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
                <span className="text-[10.5px] font-medium text-slate-400 shrink-0">
                  Max size: 5 MB (PDF, JPG, PNG)
                </span>
              </div>
            </div>
          </div>

          {/* Right Member Summary Column */}
          <div className="lg:col-span-4 relative overflow-hidden rounded-2xl bg-linear-to-br from-white/95 to-indigo-50/50 backdrop-blur-xl border border-indigo-100/80 p-4 shadow-[0_6px_24px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between gap-3">
            <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-400/10 rounded-full blur-[60px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

            <div className="relative z-10 flex flex-col gap-3 flex-1">
              <h3 className="text-[14px] font-black text-slate-900 tracking-tight">
                Member Summary
              </h3>

              {selectedMember ? (
                <div className="flex flex-col gap-3 flex-1 justify-between">
                  {/* Member Identity Block */}
                  <div className="flex items-center gap-3 pb-3 border-b border-slate-200/70">
                    <div
                      className={`w-12 h-12 rounded-full border font-extrabold text-[14px] flex items-center justify-center shrink-0 shadow-xs ${selectedMember.avatarBg}`}
                    >
                      {selectedMember.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[14px] font-black text-slate-900 truncate">
                        {selectedMember.name}
                      </p>
                      <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
                        Member ID: {selectedMember.memberId}
                      </p>
                      <p className="text-[11px] font-semibold text-slate-500">
                        Package: {selectedMember.packageName}
                      </p>
                      <p className="text-[11px] font-semibold text-slate-400">
                        Joined: {formatDisplayDate(selectedMember.joinedDate) || selectedMember.joinedDate}
                      </p>
                    </div>
                  </div>

                  {/* Current Wallet Balance */}
                  <div className="rounded-xl bg-white/90 border border-indigo-100/80 p-3 flex items-center gap-3 shadow-2xs hover:border-indigo-200 transition-colors">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                      <Wallet className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-slate-500">
                        Current Wallet Balance
                      </p>
                      <p className="text-[17px] font-black text-slate-900 tracking-tight tabular-nums mt-0.5">
                        {formatINR(currentBalance)}
                      </p>
                    </div>
                  </div>

                  {/* After Adjustment Live Calculation */}
                  <div
                    className={`rounded-xl border p-3 flex items-center gap-3 shadow-2xs transition-colors ${
                      adjustmentType === 'Credit'
                        ? 'bg-emerald-50/70 border-emerald-200/70'
                        : afterAdjustmentBalance < 0
                        ? 'bg-rose-50 border-rose-300'
                        : 'bg-rose-50/60 border-rose-200/70'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        adjustmentType === 'Credit'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-rose-100 text-rose-600'
                      }`}
                    >
                      {adjustmentType === 'Credit' ? (
                        <ArrowUp className="w-5 h-5" />
                      ) : (
                        <ArrowDown className="w-5 h-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p
                        className={`text-[11px] font-bold ${
                          adjustmentType === 'Credit' ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        After Adjustment ({adjustmentType})
                      </p>
                      <p
                        className={`text-[17px] font-black tracking-tight tabular-nums mt-0.5 ${
                          adjustmentType === 'Credit' ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {formatINR(afterAdjustmentBalance)}
                      </p>
                    </div>
                  </div>

                  {/* Adjustment Impact Strip */}
                  <div className="rounded-xl bg-slate-50/90 border border-slate-200/70 px-3 py-2.5 flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-500">Adjustment Impact</span>
                    <span
                      className={`font-black tabular-nums ${
                        adjustmentType === 'Credit' ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {adjustmentType === 'Credit' ? '+ ' : '- '}
                      {formatINR(numericAmount)}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-8 px-2 text-slate-400 gap-2">
                  <User className="w-8 h-8 text-slate-300" />
                  <p className="text-[12px] font-semibold">
                    Select a member to preview their current wallet balance and adjustment impact.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}
