
import React, { useState, useRef, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import StudentView from './components/StudentView';
import { QuizData, Question } from './types';
import { parseQuizFile, randomizeQuizData } from './utils/parser';

declare var Hands: any;
declare var Camera: any;
declare var mammoth: any;
declare var XLSX: any;

type CalibrationStatus = 'none' | 'calibrating' | 'done';
type TimerType = 'thinking' | 'locking' | 'advancing' | 'none';

const App: React.FC = () => {
  const [quizData, setQuizData] = useState<QuizData | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isStarted, setIsStarted] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  
  // Calibration state
  const [calibrationStatus, setCalibrationStatus] = useState<CalibrationStatus>('none');
  const [calibrationProgress, setCalibrationProgress] = useState(0);
  const [handOffset, setHandOffset] = useState({ x: 0, y: 0 });
  const calibrationSamples = useRef<{ x: number, y: number }[]>([]);

  // Tracking & Selection state
  const [handPos, setHandPos] = useState({ x: 0, y: 0, active: false });
  const [selectionProgress, setSelectionProgress] = useState(0);
  const [currentHoverZone, setCurrentHoverZone] = useState<string | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(false);

  // Unified Timer State
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [timerType, setTimerType] = useState<TimerType>('none');
  const [showResult, setShowResult] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const handsRef = useRef<any>(null);
  const cameraRef = useRef<any>(null);
  const hoverStartTimeRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number>(0);
  const timerIntervalRef = useRef<number | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);

  const playSound = (type: 'select' | 'lock' | 'correct' | 'wrong' | 'tick' | 'clapping') => {
    if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') ctx.resume();
    
    const now = ctx.currentTime;

    if (type === 'clapping') {
      const bufferSize = ctx.sampleRate * 0.1;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      for (let j = 0; j < 12; j++) {
        const startTime = now + (j * 0.08) + (Math.random() * 0.03);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 800;

        source.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(0.1, startTime + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.08);

        source.start(startTime);
        source.stop(startTime + 0.1);
      }
      return;
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'select') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(800, now + 0.1);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === 'lock') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(150, now);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.15);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (type === 'correct') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.1);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.4);
      osc.start(now);
      osc.stop(now + 0.4);
    } else if (type === 'wrong') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(100, now);
      osc.frequency.linearRampToValueAtTime(50, now + 0.3);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
    } else if (type === 'tick') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, now);
      gain.gain.setValueAtTime(0.02, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.05);
    }
  };

  const stateRef = useRef({
    cooldown,
    isLocked,
    isStarted,
    isPaused,
    currentHoverZone,
    quizData,
    currentIdx,
    calibrationStatus,
    calibrationProgress,
    selectedAnswer,
    timerType,
    timeLeft,
    handOffset,
    correctCount,
    isFinished
  });

  useEffect(() => {
    stateRef.current = {
      cooldown,
      isLocked,
      isStarted,
      isPaused,
      currentHoverZone,
      quizData,
      currentIdx,
      calibrationStatus,
      calibrationProgress,
      selectedAnswer,
      timerType,
      timeLeft,
      handOffset,
      correctCount,
      isFinished
    };
  }, [cooldown, isLocked, isStarted, isPaused, currentHoverZone, quizData, currentIdx, calibrationStatus, calibrationProgress, selectedAnswer, timerType, timeLeft, handOffset, correctCount, isFinished]);

  const nextQuestion = useCallback(() => {
    if (quizData && currentIdx < quizData.questions.length - 1) {
      setCurrentIdx(prev => prev + 1);
      setIsLocked(false);
      setSelectedAnswer(null);
      setSelectionProgress(0);
      setShowResult(false);
      setTimerType('thinking');
      setTimeLeft(30);
    } else {
      setIsStarted(false);
      setIsFinished(true);
      setTimerType('none');
      playSound('clapping');
    }
  }, [quizData, currentIdx]);

  const handleAutoLock = useCallback(() => {
    const { selectedAnswer, quizData, currentIdx } = stateRef.current;
    setIsLocked(true);
    playSound('lock');
    
    setTimeout(() => {
      if (!quizData) return;
      const correct = selectedAnswer === quizData.questions[currentIdx].answer;
      
      if (correct) {
        playSound('correct');
        setCorrectCount(prev => prev + 1);
        setTimeout(() => playSound('clapping'), 500);
      } else {
        playSound('wrong');
      }
      
      setShowResult(true);
      setTimerType('advancing');
      setTimeLeft(5);
    }, 300);
  }, []);

  useEffect(() => {
    if (isPaused || !isStarted || timerType === 'none') {
      if (timerIntervalRef.current) window.clearInterval(timerIntervalRef.current);
      return;
    }
    timerIntervalRef.current = window.setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          if (timerType === 'thinking' || timerType === 'locking') handleAutoLock();
          else if (timerType === 'advancing') nextQuestion();
          return 0;
        }
        if (prev <= 6) playSound('tick');
        return prev - 1;
      });
    }, 1000);
    return () => { if (timerIntervalRef.current) window.clearInterval(timerIntervalRef.current); };
  }, [isPaused, isStarted, timerType, handleAutoLock, nextQuestion]);

  const onResults = useCallback((results: any) => {
    const { 
      cooldown, 
      isLocked, 
      isStarted, 
      isPaused, 
      currentHoverZone: prevZone,
      calibrationStatus: calStatus,
      calibrationProgress: calProg,
      handOffset: currentOffset,
      isFinished: fin
    } = stateRef.current;

    const now = Date.now();
    const deltaTime = lastFrameTimeRef.current ? (now - lastFrameTimeRef.current) / 1000 : 0;
    lastFrameTimeRef.current = now;

    const hasHand = results.multiHandLandmarks && results.multiHandLandmarks.length > 0;

    if (calStatus === 'calibrating') {
      if (hasHand) {
        const landmarks = results.multiHandLandmarks[0];
        const center = landmarks[9];
        const rawX = 1 - center.x;
        const rawY = center.y;

        if (rawX > 0.3 && rawX < 0.7 && rawY > 0.3 && rawY < 0.7) {
          const nextProg = Math.min(calProg + deltaTime / 3, 1);
          setCalibrationProgress(nextProg);
          calibrationSamples.current.push({ x: rawX, y: rawY });

          if (nextProg >= 1) {
            const avgX = calibrationSamples.current.reduce((a, b) => a + b.x, 0) / calibrationSamples.current.length;
            const avgY = calibrationSamples.current.reduce((a, b) => a + b.y, 0) / calibrationSamples.current.length;
            setHandOffset({ x: avgX - 0.5, y: avgY - 0.5 });
            setCalibrationStatus('done');
            calibrationSamples.current = [];
          }
        }
      } else {
        setCalibrationProgress(p => Math.max(p - deltaTime / 2, 0));
      }
      return;
    }

    if (!hasHand) {
      setHandPos(p => ({ ...p, active: false }));
      setCurrentHoverZone(null);
      hoverStartTimeRef.current = null;
      setSelectionProgress(0);
      return;
    }

    const landmarks = results.multiHandLandmarks[0];
    const indexTip = landmarks[8];
    const x = (1 - indexTip.x) - currentOffset.x; 
    const y = indexTip.y - currentOffset.y;

    setHandPos({ x, y, active: true });

    if (cooldown || isLocked || !isStarted || isPaused || calStatus !== 'done' || fin) {
      setSelectionProgress(0);
      return;
    }

    let zone: string | null = null;
    if (x < 0.5 && y < 0.5) zone = 'A';
    else if (x >= 0.5 && y < 0.5) zone = 'B';
    else if (x < 0.5 && y >= 0.5) zone = 'C';
    else if (x >= 0.5 && y >= 0.5) zone = 'D';

    if (zone !== prevZone) {
      setCurrentHoverZone(zone);
      hoverStartTimeRef.current = now;
      setSelectionProgress(0);
    } else if (zone) {
      const elapsed = now - (hoverStartTimeRef.current || now);
      const progress = Math.min(elapsed / 1500, 1);
      setSelectionProgress(progress);
      if (progress >= 1) {
        handleSelectAnswer(zone);
        setCooldown(true);
        setTimeout(() => setCooldown(false), 1000);
      }
    }
  }, []);

  const handleSelectAnswer = useCallback((zone: string) => {
    if (stateRef.current.isLocked || stateRef.current.isFinished) return;
    setSelectedAnswer(zone);
    playSound('select');
    setSelectionProgress(0);
    hoverStartTimeRef.current = null;
    setTimerType('locking');
    setTimeLeft(5);
  }, []);

  useEffect(() => {
    if (typeof Hands === 'undefined') return;
    const hands = new Hands({
      locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
    });
    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.7,
      minTrackingConfidence: 0.5
    });
    hands.onResults(onResults);
    handsRef.current = hands;
    return () => { if (handsRef.current) handsRef.current.close(); };
  }, [onResults]);

  /**
   * Cập nhật logic xử lý file: Parse xong thì tự động xáo trộn ngẫu nhiên.
   */
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const extension = file.name.split('.').pop()?.toLowerCase();
    
    try {
      let content = '';
      if (extension === 'txt') {
        const reader = new FileReader();
        reader.onload = (event) => {
          content = event.target?.result as string;
          const parsed = parseQuizFile(content);
          setQuizData(randomizeQuizData(parsed)); // Tự động ngẫu nhiên hóa sau khi nhập
          handleReset();
        };
        reader.readAsText(file);
      } else if (extension === 'docx') {
        const reader = new FileReader();
        reader.onload = async (event) => {
          const arrayBuffer = event.target?.result as ArrayBuffer;
          const result = await mammoth.extractRawText({ arrayBuffer });
          const parsed = parseQuizFile(result.value);
          setQuizData(randomizeQuizData(parsed)); // Tự động ngẫu nhiên hóa sau khi nhập
          handleReset();
        };
        reader.readAsArrayBuffer(file);
      } else if (extension === 'xlsx') {
        const reader = new FileReader();
        reader.onload = (event) => {
          const data = new Uint8Array(event.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const csv = XLSX.utils.sheet_to_csv(worksheet, { FS: '\n', RS: '\n' });
          const parsed = parseQuizFile(csv);
          setQuizData(randomizeQuizData(parsed)); // Tự động ngẫu nhiên hóa sau khi nhập
          handleReset();
        };
        reader.readAsArrayBuffer(file);
      } else {
        alert("Định dạng tệp không được hỗ trợ. Vui lòng chọn .txt, .docx hoặc .xlsx");
      }
    } catch (err) {
      console.error("File processing error:", err);
      alert("Đã xảy ra lỗi khi xử lý tệp tin.");
    }
  };

  const handleDownloadSample = (format: 'txt' | 'docx' | 'xlsx') => {
    const sampleContent = `#META
SUBJECT: Kỹ năng Công nghệ
GRADE: Chuyên sâu
SKILL: Điều khiển bằng Cử chỉ (Gesture Control)
#Q
QUESTION: MediaPipe là thư viện của hãng nào phát triển?
A: Facebook (Meta)
B: Google
C: Microsoft
D: OpenAI
ANSWER: B
#Q
QUESTION: Để nhận diện cử chỉ tay với độ chính xác cao, tham số nào cần được ưu tiên?
A: maxNumHands
B: modelComplexity
C: minDetectionConfidence
D: runningMode
ANSWER: C`;

    if (format === 'txt') {
      const blob = new Blob([sampleContent], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'sample-quiz.txt';
      a.click();
      URL.revokeObjectURL(url);
    } else if (format === 'xlsx') {
      const lines = sampleContent.split('\n').map(l => [l]);
      const ws = XLSX.utils.aoa_to_sheet(lines);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "QuizData");
      XLSX.writeFile(wb, "sample-quiz.xlsx");
    } else if (format === 'docx') {
      const htmlContent = `
        <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
        <head><meta charset='utf-8'></head>
        <body>
          <pre style="white-space: pre-wrap; font-family: monospace;">${sampleContent}</pre>
        </body>
        </html>
      `;
      const blob = new Blob([htmlContent], { type: 'application/msword' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'sample-quiz.docx';
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const toggleCamera = async () => {
    if (!isCameraOn) {
      try {
        if (videoRef.current && typeof Camera !== 'undefined') {
          cameraRef.current = new Camera(videoRef.current, {
            onFrame: async () => {
              if (handsRef.current && videoRef.current) {
                await handsRef.current.send({ image: videoRef.current });
              }
            },
            width: 1280,
            height: 720
          });
          await cameraRef.current.start();
          setIsCameraOn(true);
          setCalibrationStatus('calibrating');
          setCalibrationProgress(0);
          setHandOffset({ x: 0, y: 0 });
          calibrationSamples.current = [];
        }
      } catch (err) {
        console.error("Camera error:", err);
        alert("Lỗi camera: Vui lòng cấp quyền truy cập webcam.");
      }
    } else {
      if (cameraRef.current) await cameraRef.current.stop();
      setIsCameraOn(false);
      setCalibrationStatus('none');
    }
  };

  const handleReset = () => {
    setIsStarted(false);
    setIsPaused(false);
    setIsFinished(false);
    setCorrectCount(0);
    setCurrentIdx(0);
    setIsLocked(false);
    setSelectedAnswer(null);
    setHandPos({ x: 0, y: 0, active: false });
    setSelectionProgress(0);
    setCurrentHoverZone(null);
    hoverStartTimeRef.current = null;
    setTimerType('none');
    setTimeLeft(0);
    setShowResult(false);
    if (timerIntervalRef.current) window.clearInterval(timerIntervalRef.current);
  };

  const handleStart = () => {
    if (quizData) {
      handleReset();
      setIsStarted(true);
      setTimerType('thinking');
      setTimeLeft(30);
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-white selection:bg-indigo-100">
      <Sidebar 
        meta={quizData?.meta || { subject: '', grade: '', skill: '' }}
        totalQuestions={quizData?.questions.length || 0}
        currentIdx={currentIdx}
        isStarted={isStarted}
        isPaused={isPaused}
        isLocked={isLocked}
        isCameraOn={isCameraOn}
        onFileUpload={handleFileUpload}
        onStart={handleStart}
        onPause={() => setIsPaused(p => !p)}
        onNext={nextQuestion}
        onLock={() => setIsLocked(l => !l)}
        onReset={handleReset}
        onToggleCamera={toggleCamera}
        onDownloadSample={handleDownloadSample}
      />
      <StudentView 
        currentQuestion={quizData ? quizData.questions[currentIdx] : null}
        isStarted={isStarted && !isPaused}
        isLocked={isLocked}
        isCameraOn={isCameraOn}
        videoRef={videoRef}
        handPos={handPos}
        selectionProgress={selectionProgress}
        currentHoverZone={currentHoverZone}
        selectedAnswer={selectedAnswer}
        cooldown={cooldown}
        onManualSelect={handleSelectAnswer}
        calibrationStatus={calibrationStatus}
        calibrationProgress={calibrationProgress}
        timerValue={timeLeft}
        timerType={timerType}
        showResult={showResult}
        isFinished={isFinished}
        correctCount={correctCount}
        totalQuestions={quizData?.questions.length || 0}
      />
    </div>
  );
};

export default App;
