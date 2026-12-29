import React, { useState, useRef, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ZoomIn, ZoomOut, Maximize2, Minimize2, User, AlertCircle } from 'lucide-react';
import GenealogyStatsCards from '../../components/network/GenealogyStatsCards';
import GenealogyControlsBar from '../../components/network/GenealogyControlsBar';
import GenealogyTreeCanvas from '../../components/network/GenealogyTreeCanvas';
import MemberDetailsPanel from '../../components/network/MemberDetailsPanel';
import { fetchGenealogyTree } from '../../redux/slices/networkSlice';

const normalizeTreeNode = (node) => {
  if (!node) return null;
  const children = (node.children || []).map(normalizeTreeNode).filter(Boolean);
  return {
    ...node,
    id: node.id || node.userId,
    package: node.packageName || 'No Package',
    registrationDate: node.joinDateTime || node.joinDate || '-',
    joinedShort: node.joinDate || '-',
    sponsor: node.sponsorId
      ? `${node.sponsorId}${node.sponsorName ? ` (${node.sponsorName})` : ''}`
      : 'System Root',
    referralCode: node.id || node.userId,
    directReferrals: node.directCount ?? children.length,
    indirectReferrals: node.indirectCount ?? 0,
    totalReferrals: (node.directCount ?? children.length) + (node.indirectCount ?? 0),
    children,
  };
};

const flattenNodesToMap = (root, map = new Map()) => {
  if (!root) return map;
  map.set(root.id, root);
  for (const child of root.children || []) {
    flattenNodesToMap(child, map);
  }
  return map;
};

export default function GenealogyTree() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const transformComponentRef = useRef(null);

  const { tree, loadingTree, error } = useSelector((state) => state.network);

  const urlParams = new URLSearchParams(location.search);
  const initialMemberParam = location.state?.memberId || urlParams.get('memberId') || null;

  const [rootMemberId, setRootMemberId] = useState(initialMemberParam);
  const [selectedMember, setSelectedMember] = useState(null);
  const [isDetailsOpenDesktop, setIsDetailsOpenDesktop] = useState(true);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState(initialMemberParam || '');
  const [searchFeedback, setSearchFeedback] = useState(null);
  const [viewType, setViewType] = useState('downline');
  const [displayLevels, setDisplayLevels] = useState('1-2');
  const [isAllExpanded, setIsAllExpanded] = useState(true);
  const [zoomScale, setZoomScale] = useState(0.85);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    dispatch(fetchGenealogyTree({ memberId: rootMemberId || undefined }));
  }, [dispatch, rootMemberId]);

  const activeRoot = useMemo(() => normalizeTreeNode(tree.rootNode), [tree.rootNode]);

  const registry = useMemo(() => {
    const map = flattenNodesToMap(activeRoot);
    for (const u of tree.uplineChain || []) {
      const normalizedU = normalizeTreeNode(u);
      if (normalizedU && !map.has(normalizedU.id)) {
        map.set(normalizedU.id, normalizedU);
      }
    }
    return map;
  }, [activeRoot, tree.uplineChain]);

  const uplineChain = useMemo(() => {
    const ancestors = (tree.uplineChain || []).map((u) => normalizeTreeNode(u));
    if (activeRoot) {
      return [...ancestors, activeRoot];
    }
    return ancestors;
  }, [tree.uplineChain, activeRoot]);

  const activeUpline = useMemo(() => {
    if (!tree.uplineChain || tree.uplineChain.length === 0) return null;
    const directParent = tree.uplineChain.find((u) => u.stepUp === 1) || tree.uplineChain[tree.uplineChain.length - 1];
    return normalizeTreeNode(directParent);
  }, [tree.uplineChain]);

  // Keep selectedMember synced when tree reloads
  useEffect(() => {
    if (activeRoot) {
      setSelectedMember((prev) => {
        if (prev && registry.has(prev.id)) {
          return registry.get(prev.id);
        }
        return activeRoot;
      });
    } else {
      setSelectedMember(null);
    }
  }, [activeRoot, registry]);

  // Lock body scroll and close drawers on Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsMobileDrawerOpen(false);
        setIsFullscreen(false);
      }
    };

    if (isMobileDrawerOpen || isFullscreen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileDrawerOpen, isFullscreen]);

  const handleSelectMember = (member) => {
    const fullMember = registry.get(member.id) || normalizeTreeNode(member);
    setSelectedMember(fullMember);
    setIsDetailsOpenDesktop(true);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setIsMobileDrawerOpen(true);
    }
  };

  const handleSearchSubmit = () => {
    const q = searchQuery.trim();
    if (!q) {
      setSearchFeedback(null);
      return;
    }

    // Check current tree first
    const qLower = q.toLowerCase();
    const localMatch = Array.from(registry.values()).find(
      (n) =>
        n.id?.toLowerCase() === qLower ||
        n.name?.toLowerCase().includes(qLower) ||
        n.email?.toLowerCase().includes(qLower)
    );

    if (localMatch) {
      setSelectedMember(localMatch);
      setIsDetailsOpenDesktop(true);
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        setIsMobileDrawerOpen(true);
      }
      setSearchFeedback({ type: 'success', message: `Found: ${localMatch.name} (${localMatch.id})` });
      return;
    }

    // Look up in global member directory & reload tree rooted at matched member
    const dirMatch = (tree.directory || []).find(
      (d) =>
        d.userId?.toLowerCase() === qLower ||
        d.userId?.toLowerCase().includes(qLower) ||
        d.name?.toLowerCase().includes(qLower) ||
        (d.email || '').toLowerCase().includes(qLower)
    );

    if (dirMatch) {
      setRootMemberId(dirMatch.userId);
      setSearchFeedback({ type: 'success', message: `Loaded tree for ${dirMatch.name} (${dirMatch.userId})` });
    } else {
      setSearchFeedback({ type: 'error', message: 'No matching member found' });
    }
  };

  const handleReset = () => {
    setSearchQuery('');
    setSearchFeedback(null);
    setRootMemberId(null);
    setViewType('downline');
    setDisplayLevels('1-2');
    setIsAllExpanded(true);
    transformComponentRef.current?.resetTransform();
    dispatch(fetchGenealogyTree({}));
  };

  const handleRefresh = () => {
    dispatch(fetchGenealogyTree({ memberId: rootMemberId || undefined }));
    setTimeout(() => {
      transformComponentRef.current?.centerView(0.85);
    }, 150);
  };

  const handleViewMemberTree = (member) => {
    if (!member?.id) return;
    setRootMemberId(member.id);
    setViewType('downline');
    setIsAllExpanded(true);
    setIsMobileDrawerOpen(false);
    setTimeout(() => transformComponentRef.current?.centerView(0.9), 120);
  };

  const handleViewFullProfile = (member) => {
    setIsMobileDrawerOpen(false);
    navigate(`/network/referral-details?memberId=${encodeURIComponent(member?.id || '')}`, {
      state: { memberId: member?.id },
    });
  };

  const handleZoomIn = () => transformComponentRef.current?.zoomIn(0.2);
  const handleZoomOut = () => transformComponentRef.current?.zoomOut(0.2);
  const handleResetZoom = () => transformComponentRef.current?.resetTransform();

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-1 sm:pb-2">
      {/* Top Header & Breadcrumbs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            Network &amp; Referrals
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            Genealogy Tree - View the referral hierarchy for a specific member.
          </p>
        </div>

        <nav className="hidden sm:flex items-center gap-1.5 sm:gap-2 text-[11.5px] sm:text-[12.5px] font-medium text-slate-500 flex-wrap">
          <Link to="/dashboard" className="hover:text-indigo-600 transition-colors cursor-pointer">
            Dashboard
          </Link>
          <span className="text-slate-300">/</span>
          <Link
            to="/network/referral-overview"
            className="hover:text-indigo-600 transition-colors cursor-pointer"
          >
            Network &amp; Referrals
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-indigo-600 font-bold">Genealogy Tree</span>
        </nav>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-[12.5px] font-semibold text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Row 1: 4 Stat Counter Cards */}
      <GenealogyStatsCards stats={tree.stats} />

      {/* Row 2: Search, View Type / Levels / Reset + Tree Controls Toolbar */}
      <GenealogyControlsBar
        transformComponentRef={transformComponentRef}
        zoomScale={zoomScale}
        isAllExpanded={isAllExpanded}
        setIsAllExpanded={setIsAllExpanded}
        isRefreshing={loadingTree}
        onRefresh={handleRefresh}
        searchQuery={searchQuery}
        setSearchQuery={(val) => {
          setSearchQuery(val);
          if (!val.trim()) setSearchFeedback(null);
        }}
        onSearchSubmit={handleSearchSubmit}
        searchFeedback={searchFeedback}
        viewType={viewType}
        setViewType={setViewType}
        displayLevels={displayLevels}
        setDisplayLevels={setDisplayLevels}
        onReset={handleReset}
      />

      {/* Row 3: Genealogy Tree Canvas (Left) + Zoom/Member Details Sidebar (Right on Desktop) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        {/* Left: Genealogy Tree Canvas */}
        <div
          className={`${
            isDetailsOpenDesktop ? 'lg:col-span-8 xl:col-span-9' : 'lg:col-span-12'
          } flex flex-col gap-3 transition-all duration-300`}
        >
          <div className={`relative w-full ${isDetailsOpenDesktop ? 'lg:flex-1 lg:min-h-0' : 'min-h-[520px]'}`}>
            {activeRoot ? (
              <GenealogyTreeCanvas
                transformComponentRef={transformComponentRef}
                rootMember={activeRoot}
                uplineMember={activeUpline}
                uplineChain={uplineChain}
                viewType={viewType}
                displayLevels={displayLevels}
                isAllExpanded={isAllExpanded}
                selectedMemberId={selectedMember?.id}
                searchQuery={searchQuery}
                zoomScale={zoomScale}
                onZoomChange={setZoomScale}
                isFullscreen={isFullscreen}
                onToggleFullscreen={() => setIsFullscreen((prev) => !prev)}
                onSelectMember={handleSelectMember}
              />
            ) : (
              <div className="w-full h-full min-h-[420px] rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-400 font-semibold text-sm">
                {loadingTree ? 'Loading genealogy tree...' : 'No genealogy records available.'}
              </div>
            )}
          </div>

          {/* Mobile Quick Button to Open Selected Member Details */}
          {selectedMember && (
            <button
              type="button"
              onClick={() => setIsMobileDrawerOpen(true)}
              className="lg:hidden flex items-center justify-between w-full px-4 py-3 rounded-2xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] active:scale-99 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
                <div className="text-left min-w-0">
                  <p className="text-[11px] font-bold text-slate-400 leading-tight">
                    Selected Member
                  </p>
                  <p className="text-[13px] font-black text-slate-900 truncate">
                    {selectedMember.name} ({selectedMember.id})
                  </p>
                </div>
              </div>
              <span className="text-[12px] font-bold text-indigo-600 shrink-0 ml-2">
                View Details
              </span>
            </button>
          )}
        </div>

        {/* Right: Desktop Zoom Bar + Member Details Card */}
        <div
          className={`hidden lg:flex flex-col gap-3 ${
            isDetailsOpenDesktop ? 'lg:col-span-4 xl:col-span-3' : 'lg:hidden'
          }`}
        >
          {/* Zoom & Fullscreen Controls Card */}
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex-1 flex items-center justify-between bg-white border border-slate-200/80 rounded-2xl px-2.5 h-10 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:border-indigo-300 transition-colors">
              <button
                type="button"
                onClick={handleZoomOut}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-600 hover:text-indigo-600 transition-colors cursor-pointer"
                title="Zoom Out"
                aria-label="Zoom out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleResetZoom}
                className="text-[12px] font-extrabold text-slate-800 hover:text-indigo-600 px-2 py-0.5 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                title="Reset Zoom"
              >
                {Math.round(zoomScale * 100)}%
              </button>
              <button
                type="button"
                onClick={handleZoomIn}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-600 hover:text-indigo-600 transition-colors cursor-pointer"
                title="Zoom In"
                aria-label="Zoom in"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsFullscreen((prev) => !prev)}
              className="w-10 h-10 rounded-2xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:border-indigo-300 hover:text-indigo-600 text-slate-700 flex items-center justify-center transition-all cursor-pointer shrink-0"
              title="Toggle Fullscreen Tree"
              aria-label="Toggle fullscreen tree"
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Member Details Panel */}
          {selectedMember && (
            <div className="flex-1 flex flex-col">
              <MemberDetailsPanel
                member={selectedMember}
                isCurrentRoot={activeRoot?.id === selectedMember.id}
                onClose={() => setIsDetailsOpenDesktop(false)}
                onViewFullProfile={handleViewFullProfile}
                onViewMemberTree={handleViewMemberTree}
              />
            </div>
          )}
        </div>
      </div>

      {/* Reopen Desktop Side Panel Button if user closed it */}
      {!isDetailsOpenDesktop && selectedMember && (
        <div className="hidden lg:flex justify-end">
          <button
            type="button"
            onClick={() => setIsDetailsOpenDesktop(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-indigo-200 text-indigo-600 text-[12px] font-bold shadow-sm hover:bg-indigo-50 transition-all cursor-pointer"
          >
            <User className="w-3.5 h-3.5" />
            <span>Show Member Details ({selectedMember.name})</span>
          </button>
        </div>
      )}

      {/* Mobile Bottom-Sheet Drawer for Member Details */}
      {isMobileDrawerOpen &&
        selectedMember &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 z-[10000] lg:hidden flex items-end justify-center">
            <div
              onClick={() => setIsMobileDrawerOpen(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-fade-in"
            />

            <div className="relative z-10 w-full h-[88vh] max-h-[88vh] bg-white rounded-t-3xl border-t border-slate-200 shadow-2xl flex flex-col overflow-hidden animate-slide-up pb-safe">
              {/* Pull Handle */}
              <div
                onClick={() => setIsMobileDrawerOpen(false)}
                className="w-full flex justify-center py-2.5 bg-white shrink-0 cursor-pointer"
              >
                <div className="w-12 h-1.5 bg-slate-300 rounded-full" />
              </div>

              <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
                <MemberDetailsPanel
                  member={selectedMember}
                  isCurrentRoot={activeRoot?.id === selectedMember.id}
                  onClose={() => setIsMobileDrawerOpen(false)}
                  onViewFullProfile={handleViewFullProfile}
                  onViewMemberTree={handleViewMemberTree}
                  isDrawer={true}
                />
              </div>

              <div className="p-3.5 border-t border-slate-100 bg-slate-50/90 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="w-full py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-700 font-bold text-[13px] shadow-2xs transition-all cursor-pointer text-center"
                >
                  Close
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
