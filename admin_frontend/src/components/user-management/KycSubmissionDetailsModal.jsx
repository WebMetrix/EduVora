import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useDispatch } from 'react-redux';
import {
  X,
  FileText,
  User,
  Search,
  Check,
  RotateCw,
  AlertCircle,
  ExternalLink,
  FileWarning,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import { fetchKycDocumentPreview } from '../../redux/slices/userSlice';

export default function KycSubmissionDetailsModal({
  submission,
  rejectionReasons = [],
  submitting = false,
  isOpen,
  onClose,
  onStatusUpdate,
}) {
  const dispatch = useDispatch();
  const [rejectionReasonId, setRejectionReasonId] = useState('');
  const [internalRemarks, setInternalRemarks] = useState('');
  const [remarksError, setRemarksError] = useState('');
  const [activePreviewDoc, setActivePreviewDoc] = useState(null);
  const [avatarFailed, setAvatarFailed] = useState(false);

  // Blob cache for front, back & pan previews
  const [docPreviews, setDocPreviews] = useState({});
  const objectUrlsRef = useRef([]);
  const remarksInputRef = useRef(null);

  const reasonOptions = useMemo(
    () => [
      { label: 'Select predefined rejection reason (optional)...', value: '' },
      ...rejectionReasons.map((r) => ({
        label: `${r.text} (${r.type})`,
        value: String(r.id),
      })),
    ],
    [rejectionReasons]
  );

  // Clean up allocated object URLs on submission switch or unmount
  const revokeAllUrls = () => {
    objectUrlsRef.current.forEach((url) => window.URL.revokeObjectURL(url));
    objectUrlsRef.current = [];
  };

  useEffect(() => {
    if (!isOpen || !submission) return;
    setAvatarFailed(false);
    setRejectionReasonId(submission.rejectionReasonId ? String(submission.rejectionReasonId) : '');
    setInternalRemarks(submission.remarks && submission.remarks !== '-' ? submission.remarks : '');
    setRemarksError('');
    setActivePreviewDoc(null);
    revokeAllUrls();
    setDocPreviews({});

    const docsToFetch = [
      { key: 'front', present: submission.hasFrontDoc },
      { key: 'back', present: submission.hasBackDoc },
      { key: 'pan', present: submission.hasPanDoc },
    ].filter((d) => d.present);

    let active = true;
    docsToFetch.forEach(async (doc) => {
      setDocPreviews((prev) => ({ ...prev, [doc.key]: { loading: true } }));
      const res = await dispatch(fetchKycDocumentPreview({ uuid: submission.uuid, docType: doc.key }));
      if (!active) return;
      if (fetchKycDocumentPreview.fulfilled.match(res)) {
        objectUrlsRef.current.push(res.payload.url);
        setDocPreviews((prev) => ({
          ...prev,
          [doc.key]: { loading: false, url: res.payload.url, isPdf: res.payload.isPdf },
        }));
      } else {
        setDocPreviews((prev) => ({
          ...prev,
          [doc.key]: { loading: false, error: res.payload || 'Document unavailable on storage share' },
        }));
      }
    });

    return () => {
      active = false;
      revokeAllUrls();
    };
  }, [isOpen, submission, dispatch]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (activePreviewDoc) setActivePreviewDoc(null);
        else onClose();
      }
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, activePreviewDoc, onClose]);

  if (!isOpen || !submission) return null;

  const isApproved = submission.kycStatusId === 2;
  const isPending = submission.kycStatusId === 1;

  // INT Status IDs matching Tb_KYCStatusMaster: 2=Verified/Approve, 3=Rejected, 1=Pending/Resubmit
  const handleDecision = async (kycStatusId) => {
    const trimmedRemarks = internalRemarks.trim();
    const requiresReasonOrRemarks = kycStatusId === 3 || kycStatusId === 1;

    if (requiresReasonOrRemarks && !trimmedRemarks && !rejectionReasonId) {
      setRemarksError(
        kycStatusId === 3
          ? 'Please select a rejection reason or enter remarks.'
          : 'Please specify what needs to be resubmitted.'
      );
      remarksInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      remarksInputRef.current?.focus();
      return;
    }

    setRemarksError('');
    if (onStatusUpdate) {
      await onStatusUpdate(
        submission.uuid,
        kycStatusId,
        rejectionReasonId ? Number(rejectionReasonId) : null,
        trimmedRemarks
      );
    }
  };

  const renderDocBox = (docKey, title, subNumberLabel, hasPath) => {
    const state = docPreviews[docKey];

    return (
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10.5px] sm:text-[11px] font-bold text-slate-700">{title}</span>
          {subNumberLabel && (
            <span className="text-[10px] font-mono font-bold text-slate-500">{subNumberLabel}</span>
          )}
        </div>

        <div className="aspect-16/10 rounded-xl bg-slate-100/70 border border-slate-200 flex items-center justify-center relative overflow-hidden group/img">
          {!hasPath ? (
            <div className="text-center px-3 text-slate-400 flex flex-col items-center gap-1">
              <FileWarning className="w-5 h-5 text-slate-300" />
              <span className="text-[10.5px] font-semibold">Not Uploaded</span>
            </div>
          ) : state?.loading ? (
            <span className="text-[11px] font-semibold text-slate-400">Loading preview...</span>
          ) : state?.error ? (
            <div className="text-center px-3 text-slate-500 flex flex-col items-center gap-1">
              <FileWarning className="w-5 h-5 text-amber-400" />
              <span className="text-[10.5px] font-semibold leading-snug">{state.error}</span>
            </div>
          ) : state?.url ? (
            state.isPdf ? (
              <div className="flex flex-col items-center justify-center gap-1.5 text-indigo-700 p-2">
                <FileText className="w-7 h-7" />
                <span className="text-[11px] font-bold">PDF Document Ready</span>
              </div>
            ) : (
              <img
                src={state.url}
                alt={title}
                onClick={() => setActivePreviewDoc({ key: docKey, title, ...state })}
                className="w-full h-full object-cover cursor-pointer"
              />
            )
          ) : null}

          {state?.url && (
            <button
              type="button"
              onClick={() => setActivePreviewDoc({ key: docKey, title, ...state })}
              className="absolute inset-0 bg-indigo-950/35 backdrop-blur-2xs opacity-0 group-hover/img:opacity-100 flex items-center justify-center transition-opacity text-white text-[11px] font-bold gap-1 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span>{state.isPdf ? 'Open PDF' : 'Enlarge'}</span>
            </button>
          )}
        </div>

        {state?.url && (
          <button
            type="button"
            onClick={() => setActivePreviewDoc({ key: docKey, title, ...state })}
            className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-700 font-bold text-[11px] transition-colors cursor-pointer shadow-2xs"
          >
            <Search className="w-3 h-3 stroke-[2.2]" />
            <span>View {title}</span>
          </button>
        )}
      </div>
    );
  };

  const modalContent = (
    <div className="fixed inset-0 z-[10000] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="w-full h-[90vh] sm:h-[86vh] sm:max-h-[86vh] sm:max-w-[880px] bg-white rounded-t-3xl sm:rounded-[22px] flex flex-col shadow-2xl relative mt-auto sm:mt-0 overflow-hidden z-10 border border-slate-200/90">
        <div
          onClick={onClose}
          className="w-full flex justify-center pt-2.5 pb-1 sm:hidden bg-white shrink-0 cursor-pointer"
        >
          <div className="w-10 h-1 bg-slate-200 rounded-full" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-3.5 sm:px-5 py-2.5 border-b border-slate-100 bg-white shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded-lg bg-indigo-50 border border-indigo-100/80 flex items-center justify-center text-indigo-600 shrink-0">
              <FileText className="w-3.5 h-3.5 text-indigo-600" />
            </div>
            <h2 className="text-[14px] sm:text-[15px] font-bold text-slate-900 truncate">
              KYC Submission Details
            </h2>
            {submission.applicationId && (
              <span className="text-[11px] text-slate-400 font-semibold hidden sm:inline">
                • {submission.applicationId}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 transition-colors text-slate-500 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar overscroll-contain p-3 sm:p-4 space-y-3 bg-slate-50/30">
          {/* 1. User Info */}
          <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-2xs">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100 mb-3 text-indigo-600">
              <User className="w-3.5 h-3.5 stroke-[2.2]" />
              <h3 className="text-[13px] font-extrabold text-slate-900">User Information</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-7 flex items-start sm:items-center gap-3.5">
                {submission.avatar && !avatarFailed ? (
                  <img
                    src={submission.avatar}
                    alt={submission.name}
                    onError={() => setAvatarFailed(true)}
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover border-2 border-indigo-100 shrink-0"
                  />
                ) : (
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-purple-100 text-purple-700 border-2 border-purple-200 font-black text-lg flex items-center justify-center shrink-0">
                    {submission.initials || submission.name?.slice(0, 2).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0 space-y-1 text-[11.5px] sm:text-[12px] flex-1">
                  <h4 className="text-[15px] sm:text-[16px] font-black text-slate-900 truncate">
                    {submission.name}
                  </h4>
                  <div className="grid grid-cols-12 gap-1 text-slate-600">
                    <span className="col-span-4 text-slate-500 font-medium">User ID</span>
                    <span className="col-span-1 text-center">:</span>
                    <span className="col-span-7 font-bold text-slate-900 truncate">{submission.userId}</span>
                  </div>
                  <div className="grid grid-cols-12 gap-1 text-slate-600">
                    <span className="col-span-4 text-slate-500 font-medium">Email</span>
                    <span className="col-span-1 text-center">:</span>
                    <span className="col-span-7 font-medium text-slate-800 truncate">{submission.email}</span>
                  </div>
                  <div className="grid grid-cols-12 gap-1 text-slate-600">
                    <span className="col-span-4 text-slate-500 font-medium">Mobile</span>
                    <span className="col-span-1 text-center">:</span>
                    <span className="col-span-7 font-semibold text-slate-800">{submission.mobile}</span>
                  </div>
                  <div className="grid grid-cols-12 gap-1 text-slate-600">
                    <span className="col-span-4 text-slate-500 font-medium">Registered</span>
                    <span className="col-span-1 text-center">:</span>
                    <span className="col-span-7 text-slate-700 truncate">{submission.registeredOn}</span>
                  </div>
                </div>
              </div>

              <div className="md:col-span-5 pt-2.5 border-t border-slate-100 md:pt-0 md:border-t-0 md:border-l md:border-slate-200 md:pl-4 space-y-1.5 text-[11.5px] sm:text-[12px]">
                <div className="grid grid-cols-12 gap-1 items-center">
                  <span className="col-span-5 text-slate-500 font-medium">KYC Status</span>
                  <span className="col-span-1 text-center">:</span>
                  <div className="col-span-6">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        isApproved
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : isPending
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {submission.status}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-12 gap-1">
                  <span className="col-span-5 text-slate-500 font-medium">Submitted</span>
                  <span className="col-span-1 text-center">:</span>
                  <span className="col-span-6 font-semibold text-slate-800 truncate">{submission.submissionDate}</span>
                </div>

                <div className="grid grid-cols-12 gap-1">
                  <span className="col-span-5 text-slate-500 font-medium">Proof Type</span>
                  <span className="col-span-1 text-center">:</span>
                  <span className="col-span-6 font-bold text-slate-900 truncate">{submission.proofType}</span>
                </div>

                <div className="grid grid-cols-12 gap-1">
                  <span className="col-span-5 text-slate-500 font-medium">ID Number</span>
                  <span className="col-span-1 text-center">:</span>
                  <span className="col-span-6 font-mono font-bold text-slate-800 truncate">{submission.documentNumber}</span>
                </div>

                <div className="grid grid-cols-12 gap-1">
                  <span className="col-span-5 text-slate-500 font-medium">PAN Number</span>
                  <span className="col-span-1 text-center">:</span>
                  <span className="col-span-6 font-mono font-bold text-slate-800 truncate">{submission.panNumber}</span>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Real KYC Documents */}
          <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-2xs">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100 mb-3 text-indigo-600">
              <FileText className="w-3.5 h-3.5 stroke-[2.2]" />
              <h3 className="text-[13px] font-extrabold text-slate-900">KYC Documents</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {renderDocBox('front', `${submission.proofType} (Front)`, submission.documentNumber, submission.hasFrontDoc)}
              {renderDocBox('back', `${submission.proofType} (Back)`, null, submission.hasBackDoc)}
              {renderDocBox('pan', 'PAN Card', submission.panNumber, submission.hasPanDoc)}
            </div>
          </div>

          {/* 3. Verification Details & Reason */}
          <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-2xs space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100 text-indigo-600">
              <FileText className="w-3.5 h-3.5 stroke-[2.2]" />
              <h3 className="text-[13px] font-extrabold text-slate-900">Verification Decision &amp; Remarks</h3>
            </div>

            <div>
              <label className="block text-[11px] sm:text-[11.5px] font-bold text-slate-700 mb-1">
                Rejection / Resubmission Reason
              </label>
              <CustomSelect
                options={reasonOptions}
                value={rejectionReasonId}
                placement="down"
                onChange={(val) => {
                  setRejectionReasonId(val);
                  if (remarksError && val) setRemarksError('');
                }}
                buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-slate-50/70 hover:bg-white border border-slate-200/90 rounded-xl shadow-2xs"
                textClassName="text-[12px] font-medium text-slate-800"
                iconClassName="w-4 h-4 text-slate-400"
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
                <label className="block text-[11px] sm:text-[11.5px] font-bold text-slate-700">
                  Internal Remarks
                </label>
                <span className="text-[10.5px] font-medium text-slate-400">
                  Used in rejection / resubmission email notification
                </span>
              </div>
              <textarea
                ref={remarksInputRef}
                value={internalRemarks}
                onChange={(e) => {
                  const val = e.target.value.slice(0, 500);
                  setInternalRemarks(val);
                  if (remarksError && val.trim()) setRemarksError('');
                }}
                rows={2}
                placeholder="Enter verification notes or specific details for the user..."
                className={`w-full rounded-xl px-3 py-2 text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none transition-all resize-none border ${
                  remarksError ? 'bg-rose-50/40 border-rose-400' : 'bg-white border-slate-200/90 focus:border-indigo-500'
                }`}
              />
              {remarksError && (
                <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 mt-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{remarksError}</span>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-3.5 sm:px-5 py-3 border-t border-slate-100 bg-white shrink-0 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-[12px] shadow-2xs cursor-pointer"
          >
            Close
          </button>

          <div className="flex items-center gap-2 flex-wrap justify-end">
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleDecision(3)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-300 bg-white hover:bg-rose-50 text-rose-600 font-bold text-[12px] shadow-2xs cursor-pointer disabled:opacity-60"
            >
              <X className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Reject</span>
            </button>

            <button
              type="button"
              disabled={submitting}
              onClick={() => handleDecision(1)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-indigo-300 bg-white hover:bg-indigo-50 text-indigo-700 font-bold text-[12px] shadow-2xs cursor-pointer disabled:opacity-60"
            >
              <RotateCw className="w-3.5 h-3.5 stroke-[2.2]" />
              <span>Request Resubmission</span>
            </button>

            <button
              type="button"
              disabled={submitting}
              onClick={() => handleDecision(2)}
              className="flex items-center gap-1.5 px-4.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[12px] shadow-sm shadow-emerald-600/20 cursor-pointer disabled:opacity-60"
            >
              <Check className="w-3.5 h-3.5 stroke-[3]" />
              <span>{submitting ? 'Saving...' : 'Approve'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Lightbox Document Preview */}
      {activePreviewDoc && (
        <div className="fixed inset-0 z-[10002] flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="relative max-w-3xl w-full bg-white rounded-2xl p-3.5 sm:p-4 shadow-2xl flex flex-col gap-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-[13px] sm:text-[14px] truncate">
                Document Preview: {activePreviewDoc.title}
              </h3>
              <div className="flex items-center gap-2">
                <a
                  href={activePreviewDoc.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:text-indigo-800 px-2 py-1 rounded-lg bg-indigo-50"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Tab</span>
                </a>
                <button
                  type="button"
                  onClick={() => setActivePreviewDoc(null)}
                  className="p-1 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="h-[65vh] rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center">
              {activePreviewDoc.isPdf ? (
                <iframe
                  src={activePreviewDoc.url}
                  title={activePreviewDoc.title}
                  className="w-full h-full border-0"
                />
              ) : (
                <img
                  src={activePreviewDoc.url}
                  alt={activePreviewDoc.title}
                  className="max-w-full max-h-full object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : null;
}
