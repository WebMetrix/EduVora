import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { Users } from 'lucide-react';
import UserOverviewBanner from '../components/user-management/UserOverviewBanner';
import BasicInformationCard from '../components/user-management/BasicInformationCard';
import AccountSettingsCard from '../components/user-management/AccountSettingsCard';
import PackageInformationCard from '../components/user-management/PackageInformationCard';
import ProfilePictureCard from '../components/user-management/ProfilePictureCard';
import ReferralInformationCard from '../components/user-management/ReferralInformationCard';
import AdditionalInformationCard from '../components/user-management/AdditionalInformationCard';
import CustomSelect from '../components/common/CustomSelect';
import {
  fetchUserLookups,
  fetchUserDetails,
  updateUserAccount,
  clearUserError,
} from '../redux/slices/userSlice';

export default function EditUser() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { lookups, selectedUserDetails, loadingDetails, submittingUser, error } = useSelector(
    (state) => state.user
  );

  const [activeIdentifier, setActiveIdentifier] = useState(id || '');
  const [avatarFile, setAvatarFile] = useState(null);
  const [clearAvatar, setClearAvatar] = useState(false);

  const [formData, setFormData] = useState({
    roleId: 3,
    fullName: '',
    email: '',
    mobile: '',
    dob: '',
    gender: '',
    address: '',
    statusCode: 1,
    emailVerified: true,
    kycStatusCode: 0,
    joinedDate: '',
    packageId: -1,
    packageStatusCode: 1,
    packagePurchaseDate: '-',
    notes: '',
    newPassword: '',
    avatarPreview: null,
  });

  useEffect(() => {
    dispatch(fetchUserLookups());
  }, [dispatch]);

  useEffect(() => {
    if (id) {
      setActiveIdentifier(id);
    }
  }, [id]);

  // Auto-select first user if /users/edit is opened directly without :id
  useEffect(() => {
    if (!id && !activeIdentifier && lookups.directory.length > 0) {
      setActiveIdentifier(lookups.directory[0].uuid);
    }
  }, [id, activeIdentifier, lookups.directory]);

  useEffect(() => {
    if (activeIdentifier) {
      dispatch(fetchUserDetails(activeIdentifier));
    }
  }, [activeIdentifier, dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearUserError());
    }
  }, [error, dispatch]);

  // Populate form state whenever selectedUserDetails loads or changes
  useEffect(() => {
    if (selectedUserDetails) {
      setFormData({
        roleId: selectedUserDetails.roleId || 3,
        fullName: selectedUserDetails.fullName || '',
        email: selectedUserDetails.email || '',
        mobile: selectedUserDetails.rawMobile || '',
        dob: selectedUserDetails.dobInput || '',
        gender: selectedUserDetails.rawGender || '',
        address: selectedUserDetails.addressLine1 || '',
        statusCode: selectedUserDetails.statusCode ?? 1,
        emailVerified: Boolean(selectedUserDetails.emailVerified),
        kycStatusCode: Number(selectedUserDetails.kycStatusCode || 0),
        joinedDate: selectedUserDetails.joinedDate || '-',
        packageId: selectedUserDetails.packageId || -1,
        packageStatusCode: selectedUserDetails.packageStatusCode ?? 1,
        packagePurchaseDate: selectedUserDetails.packagePurchaseDate || '-',
        notes: selectedUserDetails.notes || '',
        newPassword: '',
        avatarPreview: selectedUserDetails.avatar || null,
      });
      setAvatarFile(null);
      setClearAvatar(false);
    }
  }, [selectedUserDetails]);

  const userDirectoryOptions = useMemo(
    () =>
      lookups.directory.map((u) => ({
        label: `${u.name} (${u.userId}) — ${u.role}`,
        value: u.uuid,
      })),
    [lookups.directory]
  );

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAvatarChange = (previewUrl, file) => {
    setAvatarFile(file || null);
    setClearAvatar(false);
    setFormData((prev) => ({ ...prev, avatarPreview: previewUrl }));
  };

  const handleAvatarRemove = () => {
    setAvatarFile(null);
    setClearAvatar(true);
    setFormData((prev) => ({ ...prev, avatarPreview: null }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const targetId = selectedUserDetails?.uuid || activeIdentifier;
    if (!targetId) return;

    if (!formData.fullName.trim() || !formData.mobile.trim()) {
      toast.error('Full Name and Mobile Number are required');
      return;
    }

    if (formData.newPassword && formData.newPassword.trim().length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }

    let payloadData;
    if (avatarFile) {
      const fd = new FormData();
      fd.append('profileImage', avatarFile);
      fd.append('roleId', String(formData.roleId));
      fd.append('fullName', formData.fullName.trim());
      fd.append('mobile', formData.mobile.trim());
      fd.append('dob', formData.dob || '');
      fd.append('gender', formData.gender || '');
      fd.append('address', formData.address || '');
      fd.append('statusCode', String(formData.statusCode));
      fd.append('packageId', String(formData.packageId));
      fd.append('packageStatusCode', String(formData.packageStatusCode));
      fd.append('notes', formData.notes || '');
      if (formData.newPassword.trim()) fd.append('newPassword', formData.newPassword.trim());
      payloadData = fd;
    } else {
      payloadData = {
        roleId: formData.roleId,
        fullName: formData.fullName.trim(),
        mobile: formData.mobile.trim(),
        dob: formData.dob || null,
        gender: formData.gender || null,
        address: formData.address,
        statusCode: formData.statusCode,
        packageId: formData.packageId,
        packageStatusCode: formData.packageStatusCode,
        notes: formData.notes,
        newPassword: formData.newPassword.trim() || undefined,
        clearAvatar,
      };
    }

    const res = await dispatch(updateUserAccount({ identifier: targetId, data: payloadData }));
    if (updateUserAccount.fulfilled.match(res)) {
      toast.success(res.payload?.message || 'User updated successfully!');
      dispatch(fetchUserLookups());
    } else {
      toast.error(res.payload || 'Failed to update user');
    }
  };

  const selectedRoleLabel =
    lookups.roles.find((r) => Number(r.id) === Number(formData.roleId))?.name ||
    selectedUserDetails?.role ||
    'User';
  const selectedPkgLabel =
    lookups.packages.find((p) => Number(p.id) === Number(formData.packageId))?.name || '-';

  const bannerUser = selectedUserDetails
    ? {
        ...selectedUserDetails,
        fullName: formData.fullName || selectedUserDetails.fullName,
        role: selectedRoleLabel,
        package: Number(formData.packageId) > 0 ? selectedPkgLabel : '-',
        status: Number(formData.statusCode) === 1 ? 'Active' : 'Inactive',
        avatar: formData.avatarPreview,
      }
    : null;

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-1 sm:pb-2">
      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            Edit User
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            Update user information, package assignment, and account settings.
          </p>
        </div>

        <nav className="flex items-center gap-1.5 sm:gap-2 text-[11.5px] sm:text-[12.5px] font-medium text-slate-500 flex-wrap">
          <Link to="/dashboard" className="hover:text-indigo-600 transition-colors">
            Dashboard
          </Link>
          <span className="text-slate-300">/</span>
          <span>User Management</span>
          <span className="text-slate-300">/</span>
          <span className="text-indigo-600 font-bold">Edit User</span>
        </nav>
      </div>

      {/* Dynamic User Selector Card */}
      {userDirectoryOptions.length > 0 && (
        <div className="rounded-2xl bg-white/95 border border-slate-200/80 p-3.5 sm:p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-slate-800">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[12.5px] font-extrabold text-slate-900">Select User to Edit</p>
              <p className="text-[11px] text-slate-500 font-medium">Switch between platform accounts anytime</p>
            </div>
          </div>
          <div className="w-full sm:w-96">
            <CustomSelect
              options={userDirectoryOptions}
              value={selectedUserDetails?.uuid || activeIdentifier}
              onChange={(val) => navigate(`/users/edit/${encodeURIComponent(val)}`)}
              buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3.5 bg-slate-50/60 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs"
              textClassName="text-[12px] font-bold text-slate-800"
              iconClassName="w-4 h-4 text-slate-400"
            />
          </div>
        </div>
      )}

      {loadingDetails && !selectedUserDetails ? (
        <div className="rounded-2xl bg-white border border-slate-200/80 py-16 text-center text-[13px] font-semibold text-slate-400">
          Loading user profile...
        </div>
      ) : bannerUser ? (
        <>
          <UserOverviewBanner user={bannerUser} />

          <form onSubmit={handleSubmit} className="flex flex-col gap-4 sm:gap-5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-7 flex flex-col gap-4 sm:gap-5">
                <BasicInformationCard
                  formData={formData}
                  roles={lookups.roles}
                  genders={lookups.genders}
                  onChange={handleInputChange}
                />

                <AccountSettingsCard
                  formData={formData}
                  onChange={handleInputChange}
                />

                <PackageInformationCard
                  formData={formData}
                  packages={lookups.packages}
                  onChange={handleInputChange}
                />
              </div>

              <div className="lg:col-span-5 flex flex-col gap-4 sm:gap-5">
                <ProfilePictureCard
                  avatar={formData.avatarPreview}
                  fullName={formData.fullName}
                  initials={selectedUserDetails?.initials}
                  onAvatarChange={handleAvatarChange}
                  onAvatarRemove={handleAvatarRemove}
                />

                <ReferralInformationCard
                  referralData={{
                    userId: selectedUserDetails.userId,
                    referredBy: selectedUserDetails.referredBy,
                    referralLink: selectedUserDetails.referralLink,
                  }}
                />

                <AdditionalInformationCard
                  notes={formData.notes}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/users/view')}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-[13px] shadow-2xs transition-all cursor-pointer text-center"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submittingUser || loadingDetails}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-[13px] shadow-md shadow-indigo-600/20 transition-all cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed text-center"
              >
                <span>{submittingUser ? 'Updating User...' : 'Update User'}</span>
              </button>
            </div>
          </form>
        </>
      ) : null}
    </div>
  );
}
