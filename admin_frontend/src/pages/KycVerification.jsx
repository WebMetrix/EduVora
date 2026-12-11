import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import KycStatsCards from '../components/user-management/KycStatsCards';
import KycFiltersCard from '../components/user-management/KycFiltersCard';
import KycSubmissionsTable from '../components/user-management/KycSubmissionsTable';
import KycSubmissionDetailsModal from '../components/user-management/KycSubmissionDetailsModal';
import {
  fetchKycSubmissions,
  updateKycDecision,
  exportUsersOrKycCsv,
  clearUserError,
} from '../redux/slices/userSlice';

const DEFAULT_DATE_RANGE = {
  preset: 'all',
  label: 'All Time',
  startDate: null,
  endDate: null,
};

const INITIAL_FILTERS = {
  search: '',
  statusId: 'all',
  proofTypeId: 'all',
  dateRange: DEFAULT_DATE_RANGE,
};

export default function KycVerification() {
  const dispatch = useDispatch();
  const {
    kycSubmissions,
    kycStats,
    kycPagination,
    lookups,
    loadingKyc,
    updatingKyc,
    exporting,
    error,
  } = useSelector((state) => state.user);

  const [draftFilters, setDraftFilters] = useState(INITIAL_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(INITIAL_FILTERS);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [selectedKycUser, setSelectedKycUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadKyc = useCallback(
    (filtersToUse = appliedFilters, pageToUse = page, limitToUse = pageSize) => {
      dispatch(
        fetchKycSubmissions({
          ...filtersToUse,
          page: pageToUse,
          limit: limitToUse,
        })
      );
    },
    [dispatch, appliedFilters, page, pageSize]
  );

  useEffect(() => {
    loadKyc(appliedFilters, page, pageSize);
  }, [loadKyc, appliedFilters, page, pageSize]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearUserError());
    }
  }, [error, dispatch]);

  const handleFilterChange = (field, value) => {
    setDraftFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleApplyFilters = (e) => {
    e?.preventDefault?.();
    setPage(1);
    setAppliedFilters(draftFilters);
  };

  const handleResetFilters = () => {
    setDraftFilters(INITIAL_FILTERS);
    setAppliedFilters(INITIAL_FILTERS);
    setPage(1);
  };

  const handleViewKyc = (submission) => {
    setSelectedKycUser(submission);
    setIsModalOpen(true);
  };

  const handleStatusUpdate = async (uuid, kycStatusId, rejectionReasonId, remarks) => {
    const res = await dispatch(
      updateKycDecision({
        uuid,
        kycStatusId,
        rejectionReasonId,
        remarks,
      })
    );

    if (updateKycDecision.fulfilled.match(res)) {
      if (kycStatusId === 2) toast.success(res.payload?.message || 'KYC approved successfully');
      else if (kycStatusId === 3) toast.info(res.payload?.message || 'KYC rejected');
      else toast.info(res.payload?.message || 'KYC resubmission requested');

      setIsModalOpen(false);
      loadKyc(appliedFilters, page, pageSize);
    } else {
      toast.error(res.payload || 'Failed to update KYC status');
    }
  };

  const handleExport = async (selectedUuids = []) => {
    const res = await dispatch(
      exportUsersOrKycCsv({
        tabMode: 2,
        uuids: selectedUuids,
        ...appliedFilters,
        filename: 'eduvora_kyc_submissions.csv',
      })
    );
    if (exportUsersOrKycCsv.fulfilled.match(res)) {
      toast.success('KYC submissions exported successfully');
    } else {
      toast.error(res.payload || 'Failed to export KYC submissions');
    }
  };

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-1 sm:pb-2">
      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            KYC Verification
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            Review and verify user KYC documents.
          </p>
        </div>

        <nav className="flex items-center gap-1.5 sm:gap-2 text-[11.5px] sm:text-[12.5px] font-medium text-slate-500 flex-wrap">
          <Link to="/dashboard" className="hover:text-indigo-600 transition-colors">
            Dashboard
          </Link>
          <span className="text-slate-300">/</span>
          <span>User Management</span>
          <span className="text-slate-300">/</span>
          <span className="text-indigo-600 font-bold">KYC Verification</span>
        </nav>
      </div>

      {/* Stat Cards */}
      <KycStatsCards stats={kycStats} loading={loadingKyc} />

      {/* Filters */}
      <KycFiltersCard
        filters={draftFilters}
        kycStatuses={lookups.kycStatuses}
        identityTypes={lookups.identityTypes}
        onChange={handleFilterChange}
        onApply={handleApplyFilters}
        onReset={handleResetFilters}
      />

      {/* Submissions Table */}
      <KycSubmissionsTable
        submissions={kycSubmissions}
        onViewKyc={handleViewKyc}
        onExport={handleExport}
        exporting={exporting}
        loading={loadingKyc}
        pageSize={pageSize}
        onPageSizeChange={(newSize) => {
          setPageSize(newSize);
          setPage(1);
        }}
        currentPage={kycPagination.page || page}
        onPageChange={setPage}
        totalSubmissions={kycPagination.total || 0}
        totalPages={kycPagination.totalPages || 1}
      />

      {/* Details & Decision Modal */}
      {isModalOpen && selectedKycUser && (
        <KycSubmissionDetailsModal
          submission={selectedKycUser}
          rejectionReasons={lookups.rejectionReasons}
          submitting={updatingKyc}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onStatusUpdate={handleStatusUpdate}
        />
      )}
    </div>
  );
}
