
import React from 'react';
import { Question } from '../types';

interface StudentViewProps {
  currentQuestion: Question | null;
  isStarted: boolean;
  isLocked: boolean;
  isCameraOn: boolean;
  videoRef: React.RefObject<HTMLVideoElement>;
  handPos: { x: number, y: number, active: boolean };
  selectionProgress: number;
  currentHoverZone: string | null;
  selectedAnswer: string | null;
  cooldown: boolean;
  onManualSelect: (key: string) => void;
  calibrationStatus: 'none' | 'calibrating' | 'done';
  calibrationProgress: number;
  timerValue: number;
  timerType: 'thinking' | 'locking' | 'advancing' | 'none';
  showResult: boolean;
  isFinished?: boolean;
  correctCount?: number;
  totalQuestions?: number;
}

const StudentView: React.FC<StudentViewProps> = ({
  currentQuestion,
  isStarted,
  isLocked,
  isCameraOn,
  videoRef,
  handPos,
  selectionProgress,
  currentHoverZone,
  selectedAnswer,
  cooldown,
  onManualSelect,
  calibrationStatus,
  calibrationProgress,
  timerValue,
  timerType,
  showResult,
  isFinished,
  correctCount,
  totalQuestions
}) => {
  // FINISHED VIEW - CELEBRATORY SUMMARY
  if (isFinished) {
    const total = totalQuestions || 0;
    const correct = correctCount || 0;
    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;
    
    const getFeedback = (pct: number) => {
      if (pct >= 90) return { text: "Tuyệt vời! Bạn là một thiên tài!", color: "text-emerald-500", icon: "💎" };
      if (pct >= 70) return { text: "Rất tốt! Hãy tiếp tục phát huy nhé.", color: "text-indigo-500", icon: "🌟" };
      if (pct >= 50) return { text: "Khá tốt! Bạn đã nắm vững kiến thức.", color: "text-amber-500", icon: "👍" };
      return { text: "Đừng nản lòng! Hãy cố gắng hơn nhé.", color: "text-slate-500", icon: "📚" };
    };

    const feedback = getFeedback(percentage);

    return (
      <main className="w-3/4 h-full flex items-center justify-center bg-indigo-700 relative overflow-hidden">
        {/* Decorative Background Elements */}
        <div className="absolute inset-0">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-400/20 rounded-full blur-[120px] animate-pulse"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-400/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '1s' }}></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
        </div>

        <div className="z-10 text-center p-12 w-full max-w-2xl bg-white rounded-[4rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.4)] border border-white/20 animate-pop relative">
          {/* Top Icon */}
          <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-32 h-32 bg-white rounded-full shadow-2xl flex items-center justify-center border-8 border-indigo-700 animate-bounce-slow">
            <span className="text-6xl">{feedback.icon}</span>
          </div>

          <div className="mt-12 mb-8">
            <h2 className="text-5xl font-black text-slate-900 mb-2 uppercase tracking-tighter italic">KẾT QUẢ CUỐI CÙNG</h2>
            <div className={`text-xl font-bold ${feedback.color} animate-fadeIn`}>{feedback.text}</div>
          </div>
          
          <div className="grid grid-cols-2 gap-6 mb-10">
            <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100 shadow-inner group hover:bg-emerald-50 hover:border-emerald-100 transition-all duration-300">
              <span className="block text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Số câu đúng</span>
              <div className="flex items-baseline justify-center gap-1">
                <span className="text-6xl font-black text-emerald-500 group-hover:scale-110 transition-transform">{correct}</span>
                <span className="text-2xl text-slate-300 font-bold">/ {total}</span>
              </div>
            </div>
            
            <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100 shadow-inner group hover:bg-indigo-50 hover:border-indigo-100 transition-all duration-300">
              <span className="block text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Tỷ lệ chính xác</span>
              <div className="flex items-baseline justify-center">
                <span className="text-6xl font-black text-indigo-600 group-hover:scale-110 transition-transform">{percentage}</span>
                <span className="text-3xl font-black text-indigo-600">%</span>
              </div>
            </div>
          </div>

          <div className="relative h-6 bg-slate-100 rounded-full overflow-hidden shadow-inner mb-12">
            <div 
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400 transition-all duration-[2000ms] ease-out rounded-full"
              style={{ width: `${percentage}%` }}
            >
              <div className="absolute inset-0 bg-white/20 animate-shimmer"></div>
            </div>
          </div>

          <div className="flex flex-col items-center gap-4">
             <div className="px-6 py-2 bg-slate-900 text-white rounded-full text-xs font-black uppercase tracking-widest animate-pulse">
                Đã hoàn thành kỳ thi
             </div>
             <p className="text-slate-400 text-xs italic">Dữ liệu kết quả đã được lưu trữ trong hệ thống của giáo viên.</p>
          </div>
        </div>

        <style>{`
          @keyframes shimmer { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
          .animate-shimmer { animation: shimmer 2s infinite linear; }
          @keyframes bounce-slow { 0%, 100% { transform: translate(-50%, 0); } 50% { transform: translate(-50%, -15px); } }
          .animate-bounce-slow { animation: bounce-slow 3s infinite ease-in-out; }
        `}</style>
      </main>
    );
  }

  // IDLE VIEW (Before starting)
  if (!isStarted || !currentQuestion) {
    return (
      <main className="w-3/4 h-full flex items-center justify-center bg-slate-100">
        <div className="text-center p-12 max-w-lg bg-white rounded-3xl shadow-xl border border-slate-200">
          <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-12 h-12 text-indigo-500 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-slate-800 mb-4">Sẵn sàng bắt đầu?</h2>
          <p className="text-slate-500 text-lg leading-relaxed">Vui lòng tải tệp đề bài (.txt, .docx, .xlsx) và nhấn nút Bắt đầu để học sinh có thể thấy câu hỏi.</p>
        </div>
      </main>
    );
  }

  const isCorrect = selectedAnswer === currentQuestion.answer;
  const questionLength = currentQuestion.text.length;
  const questionFontSize = questionLength > 120 ? 'text-xl' : 'text-3xl lg:text-4xl';

  const getProgressWidth = () => {
    const max = timerType === 'thinking' ? 30 : 5;
    return `${(timerValue / max) * 100}%`;
  };

  const getCardAlignment = (key: string) => {
    switch (key) {
      case 'A': return 'justify-self-start self-start';
      case 'B': return 'justify-self-end self-start';
      case 'C': return 'justify-self-start self-end';
      case 'D': return 'justify-self-end self-end';
      default: return '';
    }
  };

  return (
    <main className="w-3/4 h-full flex flex-col bg-slate-50 overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-2 bg-slate-200 z-[70]">
        <div 
          className={`h-full transition-all duration-1000 ease-linear ${timerValue <= 5 && timerType === 'thinking' ? 'bg-rose-500' : 'bg-indigo-500'}`}
          style={{ width: getProgressWidth() }}
        ></div>
      </div>

      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[85%] h-[85%] border-2 border-indigo-200 rounded-full"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[65%] h-[65%] border border-indigo-100 rounded-full"></div>
      </div>

      {showResult && (
        <div className="absolute inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-md animate-fadeIn">
          <div className={`p-10 rounded-[3rem] shadow-2xl border-8 ${isCorrect ? 'bg-emerald-500 border-emerald-400' : 'bg-rose-500 border-rose-400'} text-white text-center animate-pop`}>
             <div className="text-8xl mb-4">{isCorrect ? '✨' : '❌'}</div>
             <h2 className="text-5xl font-black mb-2 uppercase tracking-tighter">{isCorrect ? 'Chính xác!' : 'Sai rồi!'}</h2>
             <p className="text-xl font-bold opacity-90">{isCorrect ? 'Bạn làm rất tốt' : `Đáp án đúng là: ${currentQuestion.answer}`}</p>
             <div className="mt-6 flex flex-col items-center">
                <span className="text-xs uppercase tracking-[0.2em] font-black mb-2">Tự động chuyển sau</span>
                <span className="text-4xl font-black">{timerValue}</span>
             </div>
          </div>
        </div>
      )}

      <section className="p-8 z-20 flex justify-center">
        <div className="w-full max-w-5xl bg-white/95 backdrop-blur-md border border-slate-200 p-8 rounded-[3rem] shadow-2xl text-center ring-1 ring-black/5 relative overflow-hidden">
          <span className="inline-block bg-indigo-600 text-white text-[10px] font-black px-4 py-1 rounded-full tracking-widest uppercase mb-4 shadow-lg shadow-indigo-200">CÂU HỎI TRỰC TUYẾN</span>
          <h3 className={`font-extrabold text-slate-900 leading-tight transition-all duration-500 ${questionFontSize}`}>{currentQuestion.text}</h3>
        </div>
      </section>

      <section className="flex-grow relative px-12 pb-12 z-10">
        {/* Grid layout với khoảng cách lớn đẩy các thẻ ra các góc */}
        <div className="w-full h-full grid grid-cols-2 grid-rows-2 gap-x-16 gap-y-12">
          {['A', 'B', 'C', 'D'].map((key) => (
            <div key={key} className={`w-full h-full flex ${getCardAlignment(key)}`}>
              <AnswerCard 
                letter={key} 
                text={(currentQuestion.options as any)[key]} 
                isLocked={isLocked} 
                isSelected={selectedAnswer === key}
                isHovered={currentHoverZone === key && !cooldown && !selectedAnswer} 
                progress={currentHoverZone === key ? selectionProgress : 0} 
                onSelect={() => onManualSelect(key)}
                isCorrect={showResult && currentQuestion.answer === key}
              />
            </div>
          ))}

          {/* Camera Container ở giữa, thu nhỏ thêm 0.8 lần (240px, 308px, 360px) */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
            <div className={`relative w-[240px] h-[240px] md:w-[308px] md:h-[308px] lg:w-[360px] lg:h-[360px] rounded-full border-[10px] border-white shadow-[0_24px_48px_-12px_rgba(0,0,0,0.4)] overflow-hidden bg-slate-900 pointer-events-auto ring-1 ring-slate-200 transition-all duration-500 ${calibrationStatus === 'calibrating' ? 'scale-105 ring-4 ring-indigo-400' : ''}`}>
              <video 
                ref={videoRef}
                autoPlay 
                muted 
                playsInline
                className={`w-full h-full object-cover mirror-video transition-opacity duration-700 ${isCameraOn ? 'opacity-100' : 'opacity-0'}`}
              />

              {isCameraOn && calibrationStatus === 'calibrating' && (
                <div className="absolute inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex flex-col items-center justify-center text-white p-8 text-center animate-fadeIn">
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-44 h-44 border-4 border-dashed border-indigo-400/50 rounded-full animate-spin-slow"></div>
                  <div className="mb-4 relative z-10">
                    <svg className="w-12 h-12 text-indigo-400 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11" />
                    </svg>
                  </div>
                  <h4 className="text-base font-black uppercase tracking-widest mb-1 z-10">Đang hiệu chuẩn</h4>
                  <p className="text-[10px] opacity-70 mb-3 z-10">Giữ lòng bàn tay ở giữa</p>
                  <div className="w-full max-w-[120px] h-1 bg-white/20 rounded-full overflow-hidden z-10">
                    <div className="h-full bg-indigo-500 transition-all duration-300" style={{ width: `${calibrationProgress * 100}%` }}></div>
                  </div>
                </div>
              )}

              {isCameraOn && handPos.active && calibrationStatus === 'done' && !isLocked && (
                <div className="absolute z-30 pointer-events-none transition-transform duration-75" style={{ left: `${handPos.x * 100}%`, top: `${handPos.y * 100}%`, transform: 'translate(-50%, -50%)' }}>
                  <div className="relative w-12 h-12 flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90">
                      <circle cx="24" cy="24" r="20" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="4" />
                      <circle cx="24" cy="24" r="20" fill="none" stroke="white" strokeWidth="4" strokeDasharray="125.6" strokeDashoffset={125.6 - (selectionProgress * 125.6)} strokeLinecap="round" className="transition-all duration-100 ease-linear" />
                    </svg>
                    <div className="absolute w-3 h-3 bg-indigo-500 rounded-full shadow-[0_0_10px_white] border-2 border-white"></div>
                  </div>
                </div>
              )}

              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-40">
                <div className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest shadow-2xl border border-white/10 transition-all duration-300 ${cooldown ? 'bg-amber-500 scale-110' : 'bg-indigo-600/90 backdrop-blur-md'} text-white whitespace-nowrap`}>
                  {isLocked ? 'ĐÃ KHÓA' : calibrationStatus === 'calibrating' ? 'HIỆU CHUẨN...' : cooldown ? 'CHỜ...' : 'NHẬN CỬ CHỈ'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .animate-fadeIn { animation: fadeIn 0.4s ease-out forwards; }
        @keyframes pop { 0% { transform: scale(0.5); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
        .animate-pop { animation: pop 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }
        @keyframes spin-slow { from { transform: translate(-50%, -50%) rotate(0deg); } to { transform: translate(-50%, -50%) rotate(360deg); } }
        .animate-spin-slow { animation: spin-slow 8s linear infinite; }
      `}</style>
    </main>
  );
};

const AnswerCard: React.FC<{ letter: string, text: string, isLocked: boolean, isSelected: boolean, isHovered: boolean, progress: number, onSelect: () => void, isCorrect?: boolean }> = ({ letter, text, isLocked, isSelected, isHovered, progress, onSelect, isCorrect }) => {
  // Tự động thu nhỏ cỡ chữ nếu nội dung dài để đảm bảo không bị tràn
  const answerFontSize = text.length > 80 ? 'text-xs' : text.length > 40 ? 'text-sm' : 'text-lg lg:text-xl';
  
  return (
    <div className="w-full flex items-center justify-center p-1">
      <button 
        onClick={onSelect} 
        disabled={isLocked && !isSelected} 
        className={`relative w-full max-w-[320px] min-h-[120px] aspect-[16/10] flex flex-col items-center justify-center p-5 rounded-[2.5rem] border-[4px] transition-all duration-500 
          ${isLocked 
            ? isSelected 
              ? (isCorrect ? 'bg-emerald-600 border-emerald-400 text-white' : 'bg-rose-600 border-rose-400 text-white') 
              : isCorrect ? 'bg-emerald-100 border-emerald-500 text-emerald-900 shadow-lg' : 'bg-slate-100 border-slate-200 text-slate-300 opacity-50 grayscale' 
            : isSelected 
              ? 'bg-indigo-600 border-indigo-400 text-white shadow-[0_20px_40px_rgba(79,70,229,0.3)] scale-105 z-20' 
              : isHovered 
                ? 'bg-indigo-50 border-indigo-300 shadow-xl -translate-y-1' 
                : 'bg-white border-transparent shadow-[0_6px_20px_rgb(0,0,0,0.04)] text-slate-800 hover:border-slate-100'}`}
      >
        {isHovered && !isLocked && !isSelected && (
          <div className="absolute top-0 left-0 w-full h-2 overflow-hidden rounded-t-[2rem]">
            <div className="h-full bg-indigo-400 transition-all ease-linear" style={{ width: `${progress * 100}%` }}></div>
          </div>
        )}
        <div className={`w-10 h-10 flex items-center justify-center text-lg font-black rounded-lg mb-2 transition-all duration-300 ${isLocked && !isSelected && !isCorrect ? 'bg-slate-200 text-slate-400' : isSelected || isCorrect ? 'bg-white text-indigo-600 shadow-lg' : 'bg-indigo-600 text-white shadow-md'}`}>{letter}</div>
        <span className={`font-bold text-center leading-tight overflow-hidden line-clamp-4 ${answerFontSize}`}>{text}</span>
        {(isSelected || (isCorrect && isLocked)) && (
          <div className={`absolute -top-2 -right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-lg border-2 ${isSelected ? 'border-indigo-500' : 'border-emerald-500'} animate-pop`}><span className="text-lg">{isCorrect ? '✅' : '❌'}</span></div>
        )}
      </button>
    </div>
  );
};

export default StudentView;
