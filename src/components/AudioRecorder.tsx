import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Play, Pause, Send, Trash2, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';

interface AudioRecorderProps {
  onSuccess: (newInboxItem: any) => void;
}

export default function AudioRecorder({ onSuccess }: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<any>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Clean up timer and object URLs
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  // Start recording audio
  const startRecording = async () => {
    setError(null);
    setSuccessMsg(null);
    audioChunksRef.current = [];
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // WebM or WAV fallback
      let mimeType = 'audio/webm';
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'audio/ogg';
      }
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = ''; // Let browser decide
      }

      const mediaRecorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: mediaRecorder.mimeType || 'audio/webm' });
        setAudioBlob(audioBlob);
        
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        
        // Stop all tracks on the stream to release microphone light
        stream.getTracks().forEach(track => track.stop());
      };

      // Start recording
      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);

    } catch (err: any) {
      console.error('Error accessing microphone:', err);
      setError('No se pudo acceder al micrófono. Por favor, aprueba los permisos.');
    }
  };

  // Stop recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  // Format time (e.g. 02:45)
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Toggle playback
  const togglePlay = () => {
    if (!audioUrl) return;

    if (!audioRef.current) {
      audioRef.current = new Audio(audioUrl);
      audioRef.current.onended = () => {
        setIsPlaying(false);
      };
    }

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  // Discard recorded audio
  const discardAudio = () => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioBlob(null);
    setAudioUrl(null);
    setRecordingTime(0);
    setIsPlaying(false);
    audioRef.current = null;
    setSuccessMsg(null);
    setError(null);
  };

  // Upload and process direct audio to server
  const sendAudioToServer = async () => {
    if (!audioBlob) return;
    setIsUploading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      // Convert blob to base64
      const reader = new FileReader();
      reader.readAsDataURL(audioBlob);
      reader.onloadend = async () => {
        const base64Data = reader.result as string;
        // Strip the base64 prefix
        const base64Audio = base64Data.split(',')[1];

        const response = await fetch('/api/inbox/process-audio', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            audio: base64Audio,
            mimeType: audioBlob.type
          })
        });

        if (!response.ok) {
          throw new Error('Error al procesar el audio en el servidor');
        }

        const data = await response.json();
        setSuccessMsg('¡Audio enviado con éxito a la IA Inbox! Transcrito y clasificado.');
        discardAudio();
        onSuccess(data);
      };
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error al enviar audio. Inténtalo de nuevo.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-cyan-500/20 rounded-2xl p-6 shadow-xl relative overflow-hidden backdrop-blur-md">
      {/* Glow Effect */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-3xl -z-10" />

      <h3 className="text-md font-semibold text-slate-100 flex items-center gap-2 mb-4">
        <Mic className="w-5 h-5 text-cyan-400" />
        Audio de Canal Directo (Evitar Whatsapp/Telegram)
      </h3>

      <p className="text-xs text-slate-400 mb-6 leading-relaxed">
        Graba notas de voz directamente desde esta APK para transcribir y estructurar avances, tareas o pagos en la IA Inbox de inmediato.
      </p>

      {/* State: IDLE / RECORDING */}
      {!audioBlob ? (
        <div className="flex flex-col items-center justify-center py-6 gap-4">
          {isRecording ? (
            <div className="flex flex-col items-center gap-4">
              {/* Soundwaves animation */}
              <div className="flex items-center gap-1.5 h-10 px-6">
                {[1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((bar, i) => (
                  <div
                    key={i}
                    className="w-1 bg-cyan-400 rounded-full animate-pulse"
                    style={{
                      height: `${Math.max(15, Math.random() * 40)}px`,
                      animationDelay: `${i * 0.1}s`,
                      animationDuration: '0.6s'
                    }}
                  />
                ))}
              </div>
              <span className="text-xl font-mono font-bold text-red-400 animate-pulse">
                {formatTime(recordingTime)}
              </span>
              <button
                onClick={stopRecording}
                id="btn-stop-recording"
                className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-full transition shadow-lg shadow-red-600/20 cursor-pointer"
              >
                <Square className="w-4 h-4 fill-white" />
                Detener Grabación
              </button>
            </div>
          ) : (
            <button
              onClick={startRecording}
              id="btn-start-recording"
              className="w-20 h-20 bg-gradient-to-tr from-cyan-500 to-blue-600 hover:scale-105 active:scale-95 text-white rounded-full flex items-center justify-center transition shadow-lg shadow-cyan-500/30 cursor-pointer group"
            >
              <Mic className="w-8 h-8 group-hover:scale-110 transition duration-300" />
            </button>
          )}
          {!isRecording && (
            <span className="text-xs text-slate-400 font-medium">Pulse para empezar a grabar</span>
          )}
        </div>
      ) : (
        /* State: RECORDED & READY TO SEND */
        <div className="space-y-4 py-2">
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={togglePlay}
                id="btn-toggle-play-audio"
                className="w-10 h-10 bg-slate-800 hover:bg-slate-700 text-cyan-400 rounded-full flex items-center justify-center transition cursor-pointer"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-cyan-400 ml-0.5" />}
              </button>
              <div>
                <p className="text-xs font-semibold text-slate-200">Nota de voz grabada</p>
                <p className="text-[10px] text-slate-400 font-mono">Duración: {formatTime(recordingTime)}</p>
              </div>
            </div>

            <button
              onClick={discardAudio}
              id="btn-discard-audio"
              className="text-slate-400 hover:text-red-400 p-2 transition cursor-pointer"
              title="Descartar audio"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          <div className="flex gap-2">
            <button
              onClick={discardAudio}
              id="btn-cancel-recording"
              className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl transition cursor-pointer"
            >
              Grabar de nuevo
            </button>
            <button
              onClick={sendAudioToServer}
              id="btn-submit-audio"
              disabled={isUploading}
              className="flex-2 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold rounded-xl transition shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer text-xs"
            >
              {isUploading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                  Transcribiendo con IA...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 text-slate-950" />
                  Enviar a IA Inbox
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Messages */}
      {error && (
        <div className="mt-4 p-3 bg-red-950/50 border border-red-500/20 rounded-xl text-xs text-red-400 flex items-start gap-2 animate-fade-in">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="mt-4 p-3 bg-emerald-950/50 border border-emerald-500/20 rounded-xl text-xs text-emerald-400 flex items-start gap-2 animate-fade-in">
          <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}
    </div>
  );
}
