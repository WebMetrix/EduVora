import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { UserPlus } from 'lucide-react';
import UserStatsCards from '../components/user-management/UserStatsCards';
import UserFiltersCard from '../components/user-management/UserFiltersCard';
import UsersTable from '../components/user-management/UsersTable';
import UserDetailsSidePanel from '../components/user-management/UserDetailsSidePanel';
import {
  fetchUsersList,
  fetchUserDetails,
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
  roleId: 'all',
  statusCode: 'all',
  packageId: 'all',
  dateRange: DEFAULT_DATE_RANGE,
};

export default function ViewUsers() {
  const dispatch = useDispatch();
  const {
    users,
    userStats,
    usersPagination,
    selectedUserDetails,
    lookups,
    loadingUsers,
    loadingDetails,
    exporting,
    error,
  } = useSelector((state) => state.user);

  const [draftFilters, setDraftFilters] = useState(INITIAL_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(INITIAL_FILTERS);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [selectedUserUuid, setSelectedUserUuid] = useState(null);
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(true);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  const loadUsers = useCallback(
    (filtersToUse = appliedFilters, pageToUse = page, limitToUse = pageSize) => {
      dispatch(
        fetchUsersList({
          ...filtersToUse,
          page: pageToUse,
          limit: limitToUse,
        })
      );
    },
    [dispatch, appliedFilters, page, pageSize]
  );

  useEffect(() => {
    loadUsers(appliedFilters, page, pageSize);
  }, [loadUsers, appliedFilters, page, pageSize]);

  useEffect(() => {
    if (error) {
      const msg = typeof error === 'string' ? error : error?.message || 'Operation failed';
      toast.error(msg);
      dispatch(clearUserError());
    }
  }, [error, dispatch]);

  // Select the first user automatically on desktop load if none selected
  useEffect(() => {
    if (users.length > 0 && !selectedUserUuid) {
      const firstUuid = users[0].uuid;
      setSelectedUserUuid(firstUuid);
      dispatch(fetchUserDetails(firstUuid));
    }
  }, [users, selectedUserUuid, dispatch]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsMobileDrawerOpen(false);
    };
    if (isMobileDrawerOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileDrawerOpen]);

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

  const handleSelectUser = (user) => {
    setSelectedUserUuid(user.uuid);
    setIsSidePanelOpen(true);
    if (window.innerWidth < 1024) {
      setIsMobileDrawerOpen(true);
    }
    dispatch(fetchUserDetails(user.uuid));
  };

  const handleExport = async () => {
    const res = await dispatch(
      exportUsersOrKycCsv({
        tabMode: 1,
        ...appliedFilters,
        filename: 'eduvora_users_export.csv',
      })
    );
    if (exportUsersOrKycCsv.fulfilled.match(res)) {
      toast.success('Users CSV exported successfully');
    }
    // Rejection sets state.users.error which is handled cleanly by the error effect
  };

  const activeUserForPanel =
    selectedUserDetails && selectedUserDetails.uuid === selectedUserUuid
      ? selectedUserDetails
      : users.find((u) => u.uuid === selectedUserUuid) || null;

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-1 sm:pb-2">
      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            View Users
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            View all registered users on the EduVora platform.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <nav className="hidden sm:flex items-center gap-1.5 sm:gap-2 text-[11.5px] sm:text-[12.5px] font-medium text-slate-500 flex-wrap">
            <Link to="/dashboard" className="hover:text-indigo-600 transition-colors">
              Dashboard
            </Link>
            <span className="text-slate-300">/</span>
            <span>User Management</span>
            <span className="text-slate-300">/</span>
            <span className="text-indigo-600 font-bold">View Users</span>
          </nav>

          <Link
            to="/users/add"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-sm shadow-indigo-600/20 transition-all"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Add User</span>
          </Link>
        </div>
      </div>

      {/* 4 Stat Counter Cards */}
      <UserStatsCards stats={userStats} loading={loadingUsers} />

      {/* Main Grid: Filters & Table + Details Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div
          className={`${
            isSidePanelOpen && activeUserForPanel ? 'lg:col-span-8' : 'lg:col-span-12'
          } flex flex-col gap-4 sm:gap-5 transition-all duration-300`}
        >
          <UserFiltersCard
            filters={draftFilters}
            roles={lookups.roles}
            packages={lookups.packages}
            onChange={handleFilterChange}
            onApply={handleApplyFilters}
            onReset={handleResetFilters}
          />

          <UsersTable
            users={users}
            selectedUserUuid={selectedUserUuid}
            onSelectUser={handleSelectUser}
            onExport={handleExport}
            exporting={exporting}
            loading={loadingUsers}
            pageSize={pageSize}
            onPageSizeChange={(newSize) => {
              setPageSize(newSize);
              setPage(1);
            }}
            currentPage={usersPagination.page || page}
            onPageChange={setPage}
            totalUsers={usersPagination.total || 0}
            totalPages={usersPagination.totalPages || 1}
          />
        </div>

        {/* Desktop Details Side Panel */}
        {isSidePanelOpen && activeUserForPanel && (
          <div className="hidden lg:block lg:col-span-4">
            <div className="sticky top-4">
              <UserDetailsSidePanel
                user={activeUserForPanel}
                loading={loadingDetails}
                onClose={() => setIsSidePanelOpen(false)}
              />
            </div>
          </div>
        )}
      </div>

      {/* Mobile Drawer */}
      {isMobileDrawerOpen &&
        activeUserForPanel &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 z-[10000] lg:hidden flex items-end justify-center">
            <div
              onClick={() => setIsMobileDrawerOpen(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            />
            <div className="relative z-10 w-full h-[90vh] max-h-[90vh] bg-white rounded-t-3xl border-t border-slate-200 shadow-2xl flex flex-col overflow-hidden pb-safe">
              <div
                onClick={() => setIsMobileDrawerOpen(false)}
                className="w-full flex justify-center py-2.5 bg-white shrink-0 cursor-pointer"
              >
                <div className="w-12 h-1.5 bg-slate-300 rounded-full" />
              </div>
              <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
                <UserDetailsSidePanel
                  user={activeUserForPanel}
                  loading={loadingDetails}
                  onClose={() => setIsMobileDrawerOpen(false)}
                  isDrawer={true}
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
