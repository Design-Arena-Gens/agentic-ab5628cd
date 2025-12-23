'use client';

import { useState, useRef, useEffect } from 'react';

export default function CallApp() {
  const [isCalling, setIsCalling] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [callDuration, setCallDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(50);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      stopAudio();
    };
  }, []);

  const startAudio = () => {
    if (typeof window !== 'undefined') {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      oscillatorRef.current = audioContextRef.current.createOscillator();
      gainNodeRef.current = audioContextRef.current.createGain();

      oscillatorRef.current.connect(gainNodeRef.current);
      gainNodeRef.current.connect(audioContextRef.current.destination);

      oscillatorRef.current.type = 'sine';
      oscillatorRef.current.frequency.setValueAtTime(440, audioContextRef.current.currentTime);
      gainNodeRef.current.gain.setValueAtTime(volume / 200, audioContextRef.current.currentTime);

      oscillatorRef.current.start();
    }
  };

  const stopAudio = () => {
    if (oscillatorRef.current) {
      oscillatorRef.current.stop();
      oscillatorRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
  };

  const handleCall = () => {
    if (!phoneNumber) return;

    setIsCalling(true);

    setTimeout(() => {
      setIsConnected(true);
      setIsCalling(false);
      startAudio();

      intervalRef.current = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    }, 2000);
  };

  const handleEndCall = () => {
    setIsConnected(false);
    setCallDuration(0);
    setPhoneNumber('');
    stopAudio();

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const handleDigit = (digit: string) => {
    if (phoneNumber.length < 15) {
      setPhoneNumber(prev => prev + digit);
    }
  };

  const handleDelete = () => {
    setPhoneNumber(prev => prev.slice(0, -1));
  };

  const toggleMute = () => {
    setIsMuted(prev => !prev);
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.setValueAtTime(
        isMuted ? volume / 200 : 0,
        audioContextRef.current!.currentTime
      );
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseInt(e.target.value);
    setVolume(newVolume);
    if (gainNodeRef.current && !isMuted) {
      gainNodeRef.current.gain.setValueAtTime(
        newVolume / 200,
        audioContextRef.current!.currentTime
      );
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      padding: '20px'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '24px',
        padding: '40px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        width: '100%',
        maxWidth: '400px'
      }}>
        <h1 style={{
          textAlign: 'center',
          marginBottom: '30px',
          fontSize: '28px',
          color: '#333',
          fontWeight: '600'
        }}>
          {isConnected ? 'Call in Progress' : 'Phone Call'}
        </h1>

        <div style={{
          background: '#f8f9fa',
          borderRadius: '12px',
          padding: '20px',
          marginBottom: '24px',
          minHeight: '60px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '24px',
          fontWeight: '500',
          color: '#495057',
          letterSpacing: '2px'
        }}>
          {isConnected ? formatDuration(callDuration) : phoneNumber || 'Enter Number'}
        </div>

        {isConnected && (
          <div style={{ marginBottom: '24px' }}>
            <div style={{
              display: 'flex',
              gap: '12px',
              justifyContent: 'center',
              marginBottom: '16px'
            }}>
              <button
                onClick={toggleMute}
                style={{
                  padding: '12px 24px',
                  borderRadius: '8px',
                  border: 'none',
                  background: isMuted ? '#dc3545' : '#6c757d',
                  color: 'white',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                {isMuted ? '🔇 Unmute' : '🔊 Mute'}
              </button>
            </div>

            <div style={{ padding: '0 20px' }}>
              <label style={{
                display: 'block',
                marginBottom: '8px',
                fontSize: '14px',
                color: '#6c757d'
              }}>
                Volume: {volume}%
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={handleVolumeChange}
                style={{ width: '100%' }}
              />
            </div>
          </div>
        )}

        {!isConnected && !isCalling && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '12px',
            marginBottom: '24px'
          }}>
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map(digit => (
              <button
                key={digit}
                onClick={() => handleDigit(digit)}
                style={{
                  padding: '20px',
                  fontSize: '24px',
                  fontWeight: '500',
                  border: '2px solid #e9ecef',
                  borderRadius: '12px',
                  background: 'white',
                  color: '#495057',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#f8f9fa'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
              >
                {digit}
              </button>
            ))}
          </div>
        )}

        <div style={{
          display: 'flex',
          gap: '12px',
          justifyContent: 'center'
        }}>
          {!isConnected && !isCalling && (
            <>
              <button
                onClick={handleCall}
                disabled={!phoneNumber}
                style={{
                  flex: 1,
                  padding: '16px',
                  borderRadius: '12px',
                  border: 'none',
                  background: phoneNumber ? '#28a745' : '#ccc',
                  color: 'white',
                  fontSize: '18px',
                  fontWeight: '600',
                  cursor: phoneNumber ? 'pointer' : 'not-allowed',
                  transition: 'all 0.2s'
                }}
              >
                📞 Call
              </button>
              <button
                onClick={handleDelete}
                style={{
                  padding: '16px 24px',
                  borderRadius: '12px',
                  border: 'none',
                  background: '#6c757d',
                  color: 'white',
                  fontSize: '18px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                ⌫
              </button>
            </>
          )}

          {isCalling && (
            <div style={{
              textAlign: 'center',
              padding: '16px',
              color: '#667eea',
              fontSize: '18px',
              fontWeight: '500'
            }}>
              Calling...
            </div>
          )}

          {isConnected && (
            <button
              onClick={handleEndCall}
              style={{
                flex: 1,
                padding: '16px',
                borderRadius: '12px',
                border: 'none',
                background: '#dc3545',
                color: 'white',
                fontSize: '18px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              📵 End Call
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
