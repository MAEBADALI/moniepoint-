import React, { useRef, useState, useEffect } from 'react';
import { MoniepointLogo } from '../common/MoniepointLogo';
import {
  ArrowLeft,
  Camera,
  RefreshCw,
  CheckCircle2,
  ShieldCheck,
  AlertCircle,
  RotateCcw,
  ScanFace,
  CameraOff,
} from 'lucide-react';
import { User } from '../../types';
import { ApiService } from '../../services/api';
import {
  detectFaceInCanvas,
  generateFaceTemplate,
} from '../../utils/faceDetection';

interface FaceVerificationViewProps {
  user: User | null;
  onBack: () => void;
  onVerified: () => void;
}

export const FaceVerificationView: React.FC<FaceVerificationViewProps> = ({
  user,
  onBack,
  onVerified,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Camera & Permission States
  const [cameraActive, setCameraActive] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Real-time Computer Vision Detection States
  const [faceDetected, setFaceDetected] = useState(false);
  const [isCentered, setIsCentered] = useState(false);
  const [detectionMessage, setDetectionMessage] = useState('Position your face inside the oval');

  // Captured Photo States
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [capturedTemplate, setCapturedTemplate] = useState<string | null>(null);

  // Processing & Verification States
  const [isProcessing, setIsProcessing] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<'idle' | 'success' | 'failed'>('idle');
  const [verificationError, setVerificationError] = useState<string | null>(null);

  // 1. Request Camera Permission & Start Video Stream
  const startCamera = async () => {
    setPermissionDenied(false);
    setCameraError(null);
    setVerificationError(null);
    setVerificationStatus('idle');

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera device API not supported by browser.');
      }

      // Mandatory live device camera access (No gallery/file upload)
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          setCameraActive(true);
        };
      } else {
        setCameraActive(true);
      }
    } catch (err: any) {
      console.warn('Camera permission / access error:', err);
      if (
        err.name === 'NotAllowedError' ||
        err.name === 'PermissionDeniedError' ||
        err.message?.includes('Permission')
      ) {
        setPermissionDenied(true);
        setCameraError(
          'Camera access was denied. You MUST allow camera access in your browser to complete face verification.'
        );
      } else {
        setCameraError(
          err.message || 'Unable to access camera stream. Please check camera connections and permissions.'
        );
      }
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  // 2. Real-Time Face Detection Loop (Runs while camera is active and no photo captured yet)
  useEffect(() => {
    let isSubscribed = true;

    const runVisionTracker = () => {
      if (!isSubscribed) return;

      if (videoRef.current && canvasRef.current && cameraActive && !capturedImage) {
        const video = videoRef.current;
        const canvas = canvasRef.current;

        if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });

          if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

            // Detect real human face in live camera frame
            const det = detectFaceInCanvas(canvas);
            setFaceDetected(det.faceDetected);
            setIsCentered(det.isCentered);
            setDetectionMessage(det.message);
          }
        }
      }

      animationFrameRef.current = requestAnimationFrame(runVisionTracker);
    };

    if (cameraActive && !capturedImage) {
      animationFrameRef.current = requestAnimationFrame(runVisionTracker);
    }

    return () => {
      isSubscribed = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [cameraActive, capturedImage]);

  // 3. Capture Face Photo
  const handleCapturePhoto = async () => {
    if (!faceDetected || !isCentered) {
      setVerificationError('Please position and center your face inside the oval frame before capturing.');
      return;
    }

    if (!videoRef.current || !canvasRef.current) return;

    setVerificationError(null);
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Verify that face is present in final captured canvas
    const check = detectFaceInCanvas(canvas);
    if (!check.faceDetected) {
      setVerificationError('No clear human face detected in the photo. Please look directly into the camera and try again.');
      return;
    }

    const liveSnapshot = canvas.toDataURL('image/jpeg', 0.9);
    const liveTemplate = generateFaceTemplate(canvas);

    setCapturedImage(liveSnapshot);
    setCapturedTemplate(liveTemplate);
    stopCamera();
  };

  // 4. Signup: Save Captured Face Reference & Complete Signup Face Verification
  const handleSaveSignupFace = async () => {
    if (!capturedImage || !capturedTemplate) return;
    if (!user) {
      setVerificationError('No user account found to register face for.');
      return;
    }

    setIsProcessing(true);
    setVerificationError(null);

    try {
      await ApiService.registerUserFace(user.id, capturedImage, capturedTemplate);
      setVerificationStatus('success');
      setIsProcessing(false);
      setTimeout(() => {
        onVerified();
      }, 700);
    } catch (err: any) {
      setIsProcessing(false);
      setVerificationError(err.message || 'Failed to save face reference. Please try again.');
    }
  };

  // Retake Photo
  const handleRetake = () => {
    setCapturedImage(null);
    setCapturedTemplate(null);
    setVerificationStatus('idle');
    setVerificationError(null);
    startCamera();
  };

  return (
    <div className="min-h-screen bg-[#F5F9FF] flex flex-col justify-between p-4 sm:p-6 max-w-md mx-auto">
      {/* Hidden processing canvas */}
      <canvas ref={canvasRef} className="hidden" />

      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => {
              stopCamera();
              onBack();
            }}
            className="p-2 -ml-2 rounded-xl text-slate-600 hover:bg-white hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <MoniepointLogo size="sm" />
          <div className="w-7"></div>
        </div>

        {/* Title */}
        <div className="text-center mt-1 mb-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-[#0066FF] border border-blue-200 mb-2">
            <ScanFace className="w-3.5 h-3.5" />
            <span>Signup Face Registration</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Face Verification
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xs mx-auto">
            Position your face in the frame and capture one clear photo to register your biometric identity.
          </p>
        </div>

        {/* Verification Error Banner */}
        {verificationError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-2xl text-red-600 text-xs flex items-start gap-2.5 animate-in fade-in duration-200">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block">Verification Failed</span>
              <span>{verificationError}</span>
            </div>
          </div>
        )}

        {/* Camera Permission Denied Notice */}
        {permissionDenied ? (
          <div className="bg-white rounded-3xl p-6 border-2 border-red-200 shadow-sm text-center space-y-4 my-4">
            <div className="w-16 h-16 rounded-2xl bg-red-50 border border-red-200 text-red-600 flex items-center justify-center mx-auto shadow-sm">
              <CameraOff className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Camera Permission Required
              </h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                To prevent fraud and securely verify your identity, you <strong>MUST</strong> allow
                camera access. Gallery photo uploads are not permitted.
              </p>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl text-left text-[11px] text-slate-600 space-y-1 border border-slate-200/80">
              <span className="font-bold text-slate-800 block">How to enable camera:</span>
              <p>1. Tap the camera/lock icon in your browser address bar.</p>
              <p>2. Select "Allow" camera permissions.</p>
              <p>3. Tap "Request Camera Permission" below.</p>
            </div>
            <button
              onClick={startCamera}
              className="w-full py-3.5 px-4 rounded-xl bg-[#0066FF] hover:bg-blue-600 text-white font-bold text-xs shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transition-all active:scale-98"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Request Camera Permission</span>
            </button>
          </div>
        ) : (
          /* Live Camera Viewport & Oval Guide */
          <div className="relative mx-auto w-64 h-80 rounded-[44px] bg-slate-950 overflow-hidden shadow-2xl border-4 border-blue-100 flex items-center justify-center">
            {capturedImage ? (
              // Captured Photo View
              <div className="relative w-full h-full flex flex-col items-center justify-center bg-slate-900">
                <img
                  src={capturedImage}
                  alt="Captured face"
                  className="w-full h-full object-cover -scale-x-100"
                />

                {/* Processing Overlay */}
                {isProcessing && (
                  <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-xs flex flex-col items-center justify-center p-4 text-center">
                    <RefreshCw className="w-8 h-8 text-blue-400 animate-spin mb-2" />
                    <span className="text-xs font-bold text-white">
                      Saving Face Reference...
                    </span>
                    <span className="text-[10px] text-blue-200 mt-0.5">Biometric verification</span>
                  </div>
                )}

                {/* Success Overlay */}
                {verificationStatus === 'success' && (
                  <div className="absolute top-4 inset-x-4 bg-emerald-600/95 backdrop-blur-md text-white py-2 px-3 rounded-full text-center text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg animate-in zoom-in-95 duration-200">
                    <CheckCircle2 className="w-4 h-4 text-white" />
                    <span>Face Reference Saved</span>
                  </div>
                )}

                {/* Failure Overlay */}
                {verificationStatus === 'failed' && (
                  <div className="absolute top-4 inset-x-4 bg-red-600/95 backdrop-blur-md text-white py-2 px-3 rounded-full text-center text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg">
                    <AlertCircle className="w-4 h-4 text-white" />
                    <span>Verification Failed</span>
                  </div>
                )}
              </div>
            ) : cameraActive ? (
              // Live Video Stream
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="absolute inset-0 w-full h-full object-cover -scale-x-100"
                />

                {/* Oval Guide Overlay with dynamic color feedback */}
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div
                    className={`w-48 h-64 rounded-[84px] border-3 transition-all duration-300 ${
                      faceDetected && isCentered
                        ? 'border-emerald-400 shadow-[0_0_24px_rgba(52,211,153,0.5)]'
                        : faceDetected
                        ? 'border-amber-300 border-dashed'
                        : 'border-blue-400/80 border-dashed animate-pulse'
                    }`}
                  />
                </div>

                {/* Real-time Detection Status Pill Badge */}
                <div
                  className={`absolute bottom-3 inset-x-3 py-1.5 px-3 rounded-full text-center text-[11px] font-bold backdrop-blur-md flex items-center justify-center gap-1.5 transition-all shadow-md ${
                    faceDetected && isCentered
                      ? 'bg-emerald-600/90 text-white'
                      : faceDetected
                      ? 'bg-amber-600/90 text-white'
                      : 'bg-slate-900/80 text-blue-200'
                  }`}
                >
                  {faceDetected && isCentered ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-200" />
                  ) : (
                    <ScanFace className="w-3.5 h-3.5 text-blue-200 animate-pulse" />
                  )}
                  <span className="truncate">{detectionMessage}</span>
                </div>
              </>
            ) : (
              // Camera Initializing
              <div className="text-center p-6 text-white flex flex-col items-center">
                <div className="w-16 h-16 rounded-full bg-blue-600/30 border-2 border-blue-400 flex items-center justify-center mb-3">
                  <Camera className="w-8 h-8 text-blue-300 animate-pulse" />
                </div>
                <p className="text-xs font-semibold text-slate-200">
                  {cameraError || 'Starting Camera...'}
                </p>
                <button
                  onClick={startCamera}
                  className="mt-3 px-3 py-1.5 text-xs bg-white/20 hover:bg-white/30 rounded-xl text-white font-bold flex items-center gap-1.5 transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Start Camera</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Security Notice */}
        <div className="mt-4 p-3 bg-blue-50/80 rounded-2xl border border-blue-100 text-xs text-blue-900 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[#0066FF] shrink-0 mt-0.5" />
          <div className="text-[11px] leading-relaxed">
            <span className="font-bold block text-blue-950">
              Live Camera Enrollment
            </span>
            <span>
              Direct camera capture is required to register your secure face reference. Photo uploads are disabled.
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="space-y-2.5 pt-4">
        {!capturedImage ? (
          // Capture Button: Enabled ONLY when face is detected and centered
          <div>
            <button
              onClick={handleCapturePhoto}
              disabled={!faceDetected || !isCentered || permissionDenied}
              className={`w-full py-4 rounded-2xl font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg transition-all ${
                faceDetected && isCentered && !permissionDenied
                  ? 'bg-[#0066FF] hover:bg-blue-600 text-white shadow-blue-500/25 active:scale-98'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Camera className="w-5 h-5" />
              <span>
                {faceDetected && isCentered
                  ? 'CAPTURE FACE PHOTO'
                  : 'Position Face to Capture'}
              </span>
            </button>
            <p className="text-center text-[10px] text-slate-400 mt-1.5">
              Face must be centered in the oval frame to capture photo.
            </p>
          </div>
        ) : (
          // Captured Photo Actions
          <div className="space-y-2">
            <div className="flex gap-3">
              <button
                onClick={handleRetake}
                disabled={isProcessing}
                className="flex-1 fintech-btn-secondary py-3.5 text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retake</span>
              </button>

              <button
                onClick={handleSaveSignupFace}
                disabled={isProcessing || verificationStatus === 'success'}
                className={`flex-1 py-3.5 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-md transition-all ${
                  !isProcessing
                    ? 'bg-[#0066FF] hover:bg-blue-600 text-white shadow-blue-500/25 active:scale-98'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {isProcessing ? 'Saving Face...' : 'Save & Complete'}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
