import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { User, Plus } from 'lucide-react';
import SelectUserRoleCard from '../components/user-management/SelectUserRoleCard';
import PersonalInformationCard from '../components/user-management/PersonalInformationCard';
import AccountReferralCard from '../components/user-management/AccountReferralCard';
import SecurityCard from '../components/user-management/SecurityCard';
import RoleRequirementsSidebar from '../components/user-management/RoleRequirementsSidebar';
import { fetchUserLookups, createUserAccount, clearUserError } from '../redux/slices/userSlice';

const INITIAL_FORM = {
  fullName: '',
  email: '',
  mobile: '',
  dob: '',
  gender: '',
  address: '',
  packageId: '',
  referralId: '',
  tempPassword: '',
  confirmPassword: '',
  sendWelcomeEmail: true,
};

export default function AddUser() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { lookups, submittingUser } = useSelector((state) => state.user);

  // RoleID from Tb_RoleTypeDesc: 3 = User (default), 2 = Support, 1 = Admin
  const [selectedRoleId, setSelectedRoleId] = useState(3);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    dispatch(fetchUserLookups());
    return () => {
      dispatch(clearUserError());
    };
  }, [dispatch]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) newErrors.fullName = 'Full Name is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Enter a valid email address';
    }
    if (!formData.mobile.trim()) newErrors.mobile = 'Mobile number is required';

    if (Number(selectedRoleId) === 3) {
      if (!formData.packageId) newErrors.packageId = 'Please select a package';
      if (!formData.referralId.trim()) newErrors.referralId = 'Please select or enter a referral ID';
    }

    if (!formData.tempPassword) {
      newErrors.tempPassword = 'Temporary password is required';
    } else if (formData.tempPassword.length < 6) {
      newErrors.tempPassword = 'Password must be at least 6 characters';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Confirm your password';
    } else if (formData.tempPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const res = await dispatch(
      createUserAccount({
        roleId: selectedRoleId,
        fullName: formData.fullName,
        email: formData.email,
        mobile: formData.mobile,
        dob: formData.dob,
        gender: formData.gender,
        address: formData.address,
        packageId: formData.packageId ? Number(formData.packageId) : null,
        referralId: formData.referralId,
        tempPassword: formData.tempPassword,
        sendWelcomeEmail: formData.sendWelcomeEmail,
      })
    );

    if (createUserAccount.fulfilled.match(res)) {
      toast.success(res.payload?.message || 'User created successfully!');
      setFormData(INITIAL_FORM);
    } else {
      const msg =
        typeof res.payload === 'string'
          ? res.payload
          : res.payload?.message || 'Failed to create user';
      toast.error(msg);
      dispatch(clearUserError());
    }
  };

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-1 sm:pb-2">
      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            Add User
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            Create a new user account on the EduVora platform.
          </p>
        </div>

        <nav className="hidden sm:flex items-center gap-1.5 sm:gap-2 text-[11.5px] sm:text-[12.5px] font-medium text-slate-500 flex-wrap">
          <Link to="/dashboard" className="hover:text-indigo-600 transition-colors">
            Dashboard
          </Link>
          <span className="text-slate-300">/</span>
          <span>User Management</span>
          <span className="text-slate-300">/</span>
          <span className="text-indigo-600 font-bold">Add User</span>
        </nav>
      </div>

      {/* Main Grid */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 flex flex-col gap-4 sm:gap-5">
          <div className="relative z-30">
            <SelectUserRoleCard
              roles={lookups.roles}
              selectedRoleId={selectedRoleId}
              onSelectRole={(roleId) => {
                setSelectedRoleId(roleId);
                setErrors((prev) => ({ ...prev, packageId: '', referralId: '' }));
              }}
            />
          </div>

          <div className="border-b border-slate-200/90 pt-1 relative z-10">
            <div className="inline-flex items-center gap-2 pb-2.5 border-b-2 border-indigo-600 text-indigo-600 font-extrabold text-[13.5px]">
              <div className="w-5 h-5 rounded-full border border-indigo-200 bg-indigo-50 flex items-center justify-center">
                <User className="w-3.5 h-3.5 text-indigo-600" />
              </div>
              <span>User Details</span>
            </div>
          </div>

          <div className="relative z-10">
            <PersonalInformationCard
              formData={formData}
              genders={lookups.genders}
              onChange={handleInputChange}
              errors={errors}
            />
          </div>

          <div className="relative z-10">
            <AccountReferralCard
              formData={formData}
              packages={lookups.packages}
              sponsors={lookups.directory}
              onChange={handleInputChange}
              selectedRoleId={selectedRoleId}
              errors={errors}
            />
          </div>

          <div className="relative z-10">
            <SecurityCard
              formData={formData}
              onChange={handleInputChange}
              errors={errors}
            />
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
              disabled={submittingUser}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-[13px] shadow-md shadow-indigo-600/20 transition-all cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed text-center"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>{submittingUser ? 'Creating User...' : 'Create User'}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-4">
          <div className="sticky top-4">
            <RoleRequirementsSidebar
              roles={lookups.roles}
              selectedRoleId={selectedRoleId}
              onSelectRole={setSelectedRoleId}
            />
          </div>
        </div>
      </form>
    </div>
  );
}
