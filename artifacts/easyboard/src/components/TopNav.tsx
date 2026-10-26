import { useState, useEffect, useRef } from 'react';
import { useLocation, Link } from 'wouter';
import { useAuth, getAvatarInitials } from '@/lib/auth';
import { useListBoards, useGetAiStatus } from '@workspace/api-client-react';
import { LogOut, ChevronDown, Sparkles } from 'lucide-react';
import { AiSearchModal } from './AiSearchModal';
import { cn } from '@/lib/utils';
import { BrandLogo } from '@/components/BrandLogo';

interface TopNavProps {
  showBoardSelector?: boolean;
}

export function TopNav({ showBoardSelector = true }: TopNavProps) {
  const { user, logout } = useAuth();
  const [showSearch, setShowSearch] = useState(false);
  const [boardDropdown, setBoardDropdown] = useState(false);
  const [, setLocation] = useLocation();
  const { data: boards } = useListBoards();
  const { data: aiStatus } = useGetAiStatus();
  const boardMenuRef = useRef<HTMLDivElement>(null);

  // Close the board dropdown on outside-click or Escape.
  useEffect(() => {
    if (!boardDropdown) return;
    const onDown = (e: MouseEvent) => {
      if (boardMenuRef.current && !boardMenuRef.current.contains(e.target as Node)) setBoardDropdown(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setBoardDropdown(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [boardDropdown]);

  const handleBoardSelect = (boardId: string) => {
    if (user?.role === 'member') setLocation(`/board/room/${boardId}`);
    else if (user?.role === 'management') setLocation(`/management`);
    else if (user?.role === 'observer') setLocation(`/observer/room/${boardId}`);
    setBoardDropdown(false);
  };

  return (
    <>
      <header className="h-14 bg-white border-b border-[#e4e8f0] flex items-center gap-2 sm:gap-4 px-3 sm:px-6 fixed top-0 left-0 right-0 z-30">
        <Link href={user?.role === 'member' ? '/board' : user?.role === 'management' ? '/management' : '/observer'}>
          <div className="flex items-center gap-2 cursor-pointer flex-shrink-0">
            <BrandLogo className="w-[72px] h-12" />
            <span className="hidden sm:inline text-xs font-semibold text-[#03123e]">Board Portal</span>
          </div>
        </Link>

        {showBoardSelector && boards && Array.isArray(boards) && boards.length > 0 && (
          <div className="relative" ref={boardMenuRef}>
            <button
              onClick={() => setBoardDropdown(!boardDropdown)}
              aria-haspopup="menu"
              aria-expanded={boardDropdown}
              className="flex items-center gap-1.5 text-sm text-[#03123e] hover:text-[#1457e6] transition-colors font-medium px-2 py-1 rounded-lg hover:bg-[#f5f7fc]"
            >
              Boards <ChevronDown size={14} />
            </button>
            {boardDropdown && (
              <div className="absolute top-full left-0 mt-1 bg-white border border-[#e4e8f0] rounded-xl shadow-lg z-50 min-w-[220px] py-1">
                {(boards as any[]).map((board: any) => (
                  <button
                    key={board.id}
                    onClick={() => handleBoardSelect(board.id)}
                    className="w-full text-left px-4 py-2.5 text-sm text-[#03123e] hover:bg-[#f5f7fc] transition-colors"
                  >
                    <div className="font-medium">{board.name}</div>
                    <div className="text-xs text-[#667085]">{board.memberCount} members</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex-1 min-w-0 max-w-xl">
          <button
            onClick={() => setShowSearch(true)}
            className="w-full flex items-center justify-center sm:justify-start gap-2 px-3 py-2 bg-[#f5f7fc] rounded-xl text-sm text-[#667085] hover:bg-[#eaf0fb] transition-colors"
            data-testid="button-ai-search"
            aria-label="Search the board archive"
          >
            <Sparkles size={14} className="text-[#1457e6] shrink-0" />
            <span className="hidden sm:block truncate">Ask anything about past meetings, votes, documents...</span>
          </button>
        </div>

        <div className="flex items-center gap-3 ml-auto shrink-0">
          {user && (
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold text-white"
                style={{ backgroundColor: user.avatarColor || '#1457e6' }}
              >
                {getAvatarInitials(user.name)}
              </div>
              <div className="hidden sm:block">
                <div className="text-xs font-medium text-[#03123e]">{user.name}</div>
                <div className="text-xs text-[#667085]">{user.title || user.role}</div>
              </div>
            </div>
          )}
          <button
            onClick={logout}
            className="text-[#667085] hover:text-[#ff3b30] transition-colors p-1"
            data-testid="button-logout"
            aria-label="Sign out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {showSearch && (
        <AiSearchModal onClose={() => setShowSearch(false)} />
      )}
    </>
  );
}
