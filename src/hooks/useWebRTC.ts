import { useState, useEffect, useRef, useCallback } from 'react';

interface UseWebRTCProps {
  roomId: string;
  isBroadcaster?: boolean;
}

interface UseWebRTCReturn {
  localStream: MediaStream | null;
  remoteStreams: MediaStream[];
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  startBroadcast: (constraints: MediaStreamConstraints) => Promise<void>;
  stopBroadcast: () => void;
  joinStream: () => Promise<void>;
  leaveStream: () => void;
  toggleAudio: () => boolean;
  toggleVideo: () => boolean;
  toggleScreenShare: () => Promise<void>;
  isAudioEnabled: boolean;
  isVideoEnabled: boolean;
  isScreenSharing: boolean;
  audioLevel: number;
}

// Simple WebRTC implementation using RTCPeerConnection
// In production, you'd use a signaling server like Socket.io

export function useWebRTC({ roomId, isBroadcaster }: UseWebRTCProps): UseWebRTCReturn {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStreams, setRemoteStreams] = useState<MediaStream[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);

  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Audio analysis logic
  const startAudioAnalysis = useCallback((stream: MediaStream) => {
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(console.error);
    }

    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const analyser = audioContext.createAnalyser();
    const source = audioContext.createMediaStreamSource(stream);

    analyser.fftSize = 256;
    source.connect(analyser);

    audioContextRef.current = audioContext;
    analyserRef.current = analyser;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const updateLevel = () => {
      if (!analyserRef.current) return;
      analyserRef.current.getByteFrequencyData(dataArray);

      let sum = 0;
      for (let i = 0; i < bufferLength; i++) {
        sum += dataArray[i];
      }
      const average = sum / bufferLength;
      setAudioLevel(Math.min(100, (average / 128) * 100));

      animationFrameRef.current = requestAnimationFrame(updateLevel);
    };

    updateLevel();
  }, []);

  // Initialize RTCPeerConnection
  const createPeerConnection = useCallback(() => {
    const pc = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
      ],
    });

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        // In production, send this to the signaling server
        console.log('ICE candidate:', event.candidate);
      }
    };

    pc.ontrack = (event) => {
      const [remoteStream] = event.streams;
      setRemoteStreams((prev) => {
        if (prev.some((s) => s.id === remoteStream.id)) return prev;
        return [...prev, remoteStream];
      });
    };

    pc.onconnectionstatechange = () => {
      setIsConnected(pc.connectionState === 'connected');
    };

    return pc;
  }, []);

  const startBroadcast = useCallback(async (constraints: MediaStreamConstraints) => {
    try {
      setIsConnecting(true);
      setError(null);

      // Get user media
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      localStreamRef.current = stream;
      setLocalStream(stream);

      // Start audio analysis if audio is present
      if (stream.getAudioTracks().length > 0) {
        startAudioAnalysis(stream);
      }

      // Create peer connection
      const pc = createPeerConnection();
      peerConnectionRef.current = pc;

      // Add tracks to peer connection
      stream.getTracks().forEach((track) => {
        if (localStreamRef.current) {
          pc.addTrack(track, localStreamRef.current);
        }
      });

      // Create offer
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      // In production, send offer to signaling server
      console.log('Broadcast started:', offer);
      setIsConnected(true);
      setIsConnecting(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start broadcast');
      setIsConnecting(false);
    }
  }, [createPeerConnection]);

  const stopBroadcast = useCallback(() => {
    // Stop all tracks
    localStreamRef.current?.getTracks().forEach((track) => track.stop());
    localStreamRef.current = null;
    setLocalStream(null);

    // Stop audio analysis
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    if (audioContextRef.current) audioContextRef.current.close().catch(console.error);
    setAudioLevel(0);

    // Close peer connection
    peerConnectionRef.current?.close();
    peerConnectionRef.current = null;

    setIsConnected(false);
    setRemoteStreams([]);
  }, []);

  const joinStream = useCallback(async () => {
    try {
      setIsConnecting(true);
      setError(null);

      const pc = createPeerConnection();
      peerConnectionRef.current = pc;

      // In production, get offer from signaling server and create answer
      console.log('Joining stream:', roomId);

      setIsConnected(true);
      setIsConnecting(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to join stream');
      setIsConnecting(false);
    }
  }, [createPeerConnection, roomId]);

  const leaveStream = useCallback(() => {
    peerConnectionRef.current?.close();
    peerConnectionRef.current = null;
    setIsConnected(false);
    setRemoteStreams([]);
  }, []);

  const toggleAudio = useCallback(() => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioEnabled(audioTrack.enabled);
        return audioTrack.enabled;
      }
    }
    return false;
  }, []);

  const toggleVideo = useCallback(() => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoEnabled(videoTrack.enabled);
        return videoTrack.enabled;
      }
    }
    return false;
  }, []);

  const stopScreenShare = useCallback(async () => {
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((track) => track.stop());
      screenStreamRef.current = null;
    }

    if (peerConnectionRef.current && localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      const senders = peerConnectionRef.current.getSenders();
      const videoSender = senders.find((s) => s.track?.kind === 'video');
      if (videoSender && videoTrack) {
        await videoSender.replaceTrack(videoTrack);
      }
    }
    setIsScreenSharing(false);
  }, []);

  const toggleScreenShare = useCallback(async () => {
    if (!isScreenSharing) {
      try {
        const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        screenStreamRef.current = stream;
        const screenTrack = stream.getVideoTracks()[0];

        if (peerConnectionRef.current) {
          const senders = peerConnectionRef.current.getSenders();
          const videoSender = senders.find((s) => s.track?.kind === 'video');
          if (videoSender) {
            await videoSender.replaceTrack(screenTrack);
          }
        }

        screenTrack.onended = () => {
          stopScreenShare();
        };

        setIsScreenSharing(true);
      } catch (err) {
        console.error('Failed to start screen share:', err);
      }
    } else {
      await stopScreenShare();
    }
  }, [isScreenSharing, stopScreenShare]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopBroadcast();
    };
  }, [stopBroadcast]);

  return {
    localStream,
    remoteStreams,
    isConnected,
    isConnecting,
    error,
    startBroadcast,
    stopBroadcast,
    joinStream,
    leaveStream,
    toggleAudio,
    toggleVideo,
    toggleScreenShare,
    isAudioEnabled,
    isVideoEnabled,
    isScreenSharing,
    audioLevel,
  };
}
