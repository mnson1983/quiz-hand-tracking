
import React, { useState } from 'react';
import { QuizMeta } from '../types';

interface SidebarProps {
  meta: QuizMeta;
  totalQuestions: number;
  currentIdx: number;
  isStarted: boolean;
  isPaused: boolean;
  isLocked: boolean;
  isCameraOn: boolean;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onStart: () => void;
  onPause: () => void;
  onNext: () => void;
  onLock: () => void;
  onReset: () => void;
  onToggleCamera: () => void;
  onDownloadSample: (format: 'txt' | 'docx' | 'xlsx') => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  meta,
  totalQuestions,
  currentIdx,
  isStarted,
  isPaused,
  isLocked,
  isCameraOn,
  onFileUpload,
  onStart,
  onPause,
  onNext,
  onLock,
  onReset,
  onToggleCamera,
  onDownloadSample
}) => {
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);

  return (
    <aside className="w-1/4 bg-slate-900 text-white flex flex-col h-full border-r border-slate-700 shadow-xl z-10">
      <div className="p-8 border-b border-slate-800">
        <h1 className="text-2xl font-bold text-indigo-400 mb-2">Teacher Panel</h1>
        <p className="text-slate-400 text-sm">Quản lý kỳ thi trực tiếp</p>
      </div>

      <div className="p-6 flex-grow space-y-8 overflow-y-auto">
        {/* Info Section */}
        <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Thông tin đề thi</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-400">Môn học:</span>
              <span className="font-medium">{meta.subject || 'Chưa chọn'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Lớp:</span>
              <span className="font-medium">{meta.grade || 'Chưa chọn'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Kỹ năng:</span>
              <span className="font-medium text-indigo-300">{meta.skill || 'Chưa chọn'}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-700 mt-2">
              <span className="text-slate-400">Tiến độ:</span>
              <span className="font-bold text-lg text-emerald-400">
                {isStarted ? `${currentIdx + 1}/${totalQuestions}` : `0/${totalQuestions}`}
              </span>
            </div>
          </div>
        </div>

        {/* Controls Section */}
        <div className="space-y-3">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Điều khiển</h2>
          
          <div className="relative">
            <input 
              type="file" 
              accept=".txt,.docx,.xlsx" 
              onChange={onFileUpload}
              className="hidden" 
              id="file-upload" 
            />
            <label 
              htmlFor="file-upload" 
              className="flex items-center justify-center w-full px-4 py-3 bg-slate-700 hover:bg-slate-600 rounded-lg cursor-pointer transition-colors text-sm font-semibold text-center"
            >
              Chọn file đề (.txt, .docx, .xlsx)
            </label>
          </div>

          <button 
            onClick={onStart}
            disabled={totalQuestions === 0}
            className={`w-full py-3 rounded-lg font-semibold transition-all ${isStarted ? 'bg-indigo-600/20 text-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-500 text-white'} disabled:opacity-50`}
          >
            Bắt đầu
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button 
              onClick={onPause}
              disabled={!isStarted}
              className={`w-full py-3 rounded-lg font-semibold transition-all ${isPaused ? 'bg-amber-600 text-white' : 'bg-slate-700 hover:bg-slate-600 text-white'} disabled:opacity-50 text-sm`}
            >
              {isPaused ? 'Tiếp tục' : 'Tạm dừng'}
            </button>

            <button 
              onClick={onNext}
              disabled={!isStarted || currentIdx >= totalQuestions - 1}
              className="w-full py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-semibold transition-all disabled:opacity-50 text-sm"
            >
              Câu tiếp
            </button>
          </div>

          <button 
            onClick={onLock}
            disabled={!isStarted}
            className={`w-full py-3 rounded-lg font-semibold transition-all ${isLocked ? 'bg-red-600 text-white' : 'bg-slate-700 hover:bg-slate-600 text-white'} disabled:opacity-50`}
          >
            {isLocked ? 'Mở đáp án' : 'Khóa đáp án'}
          </button>

          <button 
            onClick={onReset}
            disabled={totalQuestions === 0}
            className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-rose-400 border border-rose-900/30 rounded-lg font-semibold transition-all disabled:opacity-50"
          >
            Làm lại từ đầu
          </button>

          <button 
            onClick={onToggleCamera}
            className={`w-full py-3 rounded-lg font-semibold transition-all ${isCameraOn ? 'bg-teal-600 text-white' : 'bg-slate-700 hover:bg-slate-600 text-white'}`}
          >
            {isCameraOn ? 'Tắt Camera' : 'Bật Camera'}
          </button>

          {/* Download Sample Menu */}
          <div className="relative pt-2">
            <button 
              onClick={() => setShowDownloadMenu(!showDownloadMenu)}
              className="w-full py-3 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 rounded-lg font-semibold transition-all flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Tải đề mẫu
            </button>
            
            {showDownloadMenu && (
              <div className="absolute bottom-full left-0 w-full mb-2 bg-slate-800 border border-slate-700 rounded-lg shadow-2xl overflow-hidden z-50 animate-fadeIn">
                <button 
                  onClick={() => { onDownloadSample('txt'); setShowDownloadMenu(false); }}
                  className="w-full px-4 py-3 text-left hover:bg-slate-700 transition-colors flex items-center gap-3 border-b border-slate-700/50"
                >
                  <span className="w-8 h-8 bg-slate-600 rounded flex items-center justify-center text-[10px] font-bold">TXT</span>
                  <span>Định dạng Văn bản (.txt)</span>
                </button>
                <button 
                  onClick={() => { onDownloadSample('docx'); setShowDownloadMenu(false); }}
                  className="w-full px-4 py-3 text-left hover:bg-slate-700 transition-colors flex items-center gap-3 border-b border-slate-700/50"
                >
                  <span className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-[10px] font-bold">DOC</span>
                  <span>Định dạng Word (.docx)</span>
                </button>
                <button 
                  onClick={() => { onDownloadSample('xlsx'); setShowDownloadMenu(false); }}
                  className="w-full px-4 py-3 text-left hover:bg-slate-700 transition-colors flex items-center gap-3"
                >
                  <span className="w-8 h-8 bg-emerald-600 rounded flex items-center justify-center text-[10px] font-bold">XLS</span>
                  <span>Định dạng Excel (.xlsx)</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="p-6 bg-slate-950 text-[10px] text-slate-500 text-center uppercase tracking-widest">
        Senior Classroom Quiz Pro v1.0
      </div>
    </aside>
  );
};

export default Sidebar;
