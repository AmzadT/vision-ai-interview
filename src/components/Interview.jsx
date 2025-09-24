import React from 'react';
import { HiMicrophone, HiPhoneXMark, HiPaperAirplane } from 'react-icons/hi2';

export default function Interview({ name }) {
  const [messages, setMessages] = React.useState([
    { from: 'vision', text: `Hi${name ? ` ${name}` : ''}, I am VISION from Marvel. How can I help you?` }
  ]);
  const [speaking, setSpeaking] = React.useState('vision');
  const [muted, setMuted] = React.useState(false);
  const [listening, setListening] = React.useState(false);
  const [transcript, setTranscript] = React.useState('');
  const [showEnd, setShowEnd] = React.useState(false);
  const recognitionRef = React.useRef(null);
  const voiceRef = React.useRef(null);
  const followupIndex = React.useRef(0);

  const followups = [
    'Tell me about a challenging bug you fixed recently and your approach.',
    'How would you design a resilient pagination API?',
    'Describe a time you improved performance measurably.'
  ];

  // Load voices + greeting
  React.useEffect(() => {
    function chooseVoice() {
      const all = window.speechSynthesis ? window.speechSynthesis.getVoices() : [];
      if (!all.length) return false; // voices not ready yet
      const preferred = ['Google US English', 'David', 'Mark', 'Daniel', 'Alex'];
      for (const n of preferred) {
        const v = all.find(vo => (vo.name || '').toLowerCase().includes(n.toLowerCase()));
        if (v) { voiceRef.current = v; break; }
      }
      if (!voiceRef.current) {
        voiceRef.current = all.find(v => /en/i.test(v.lang)) || null;
      }
      return true;
    }

    function initGreeting() {
      if (!muted && voiceRef.current) {
        speakVision(`Hi${name ? ` ${name}` : ''}, I am VISION from Marvel. How can I help you?`);
      }
    }

    if (window.speechSynthesis) {
      if (!chooseVoice()) {
        // Wait until voices load
        window.speechSynthesis.onvoiceschanged = () => {
          if (chooseVoice()) initGreeting();
        };
      } else {
        setTimeout(initGreeting, 300);
      }
    }

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      const recog = new SR();
      recog.lang = 'en-US';
      recog.interimResults = true;
      recog.continuous = true;
      recog.onresult = (e) => {
        let text = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          text += e.results[i][0].transcript;
        }
        setTranscript(text);
      };
      recog.onend = () => setListening(false);
      recognitionRef.current = recog;
    }
  }, [muted, name]);

  function speakVision(text) {
    if (!window.speechSynthesis || muted) return;
    window.speechSynthesis.cancel(); // reset any queue
    const u = new SpeechSynthesisUtterance(text);
    if (voiceRef.current) u.voice = voiceRef.current;
    u.rate = 1.1; u.pitch = 1.0; u.volume = 1.0;
    u.onstart = () => setSpeaking('vision');
    u.onend = () => setSpeaking('you');
    window.speechSynthesis.speak(u);
  }

  // Mic button handler
  function handleMicClick() {
    const recog = recognitionRef.current;
    if (!recog) return;

    if (!listening) {
      // Start recording
      setTranscript('');
      recog.start();
      setListening(true);
      setSpeaking('you');
    } else {
      // Stop + send
      recog.stop();
      setListening(false);
      sendTranscript();
    }
  }

  function sendTranscript() {
    const text = transcript.trim();
    if (!text) return;

    setMessages((prev) => [...prev, { from: 'you', text }]);
    setTranscript('');
    setSpeaking('vision');

    // Sequential follow-up
    const ack = 'Acknowledged.';
    const reply = `${ack} ${followups[followupIndex.current % followups.length]}`;
    followupIndex.current++;

    setTimeout(() => {
      setMessages((prev) => [...prev, { from: 'vision', text: reply }]);
      speakVision(reply);
    }, 500);
  }

  return (
    <div className="va-room">

      {/* Header with Vision + User */}
      <div className="va-header" style={{ display: 'flex', alignItems: 'center', padding: '10px' }}>
        <img src="/vision-avatar.png" alt="Vision" style={{ width: 40, height: 40, borderRadius: '50%' }} />
        <div style={{ marginLeft: 10 }}>
          <h3 style={{ margin: 0, fontSize: '16px', color: '#fff' }}>VISION</h3>
          <p style={{ margin: 0, fontSize: '12px', color: '#aaa' }}>AI Interviewer</p>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
          <img src="/user-avatar.png" alt="You" style={{ width: 32, height: 32, borderRadius: '50%' }} />
          <span style={{ marginLeft: 8, color: '#fff' }}>{name}</span>
        </div>
      </div>

      {/* Transcript */}
      <div className="va-transcript">
        {messages.map((m, idx) => (
          <div key={idx} className={`va-bubble ${m.from}`}>
            <span className="va-badge">{m.from === 'vision' ? 'VISION' : 'You'}</span>
            <p>{m.text}</p>
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="va-inputbox">
        <textarea
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          placeholder="Press Speak to dictate, or type your response..."
        />
      </div>

      {/* Controls */}
      <div className="va-controls" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
        {/* End Call */}
        <button className="va-ctrl danger" title="End Call" onClick={() => setShowEnd(true)}>
          <HiPhoneXMark size={22} />
        </button>

        {/* Mic Button - Blue idle, Red recording */}
        <button
          onClick={handleMicClick}
          className="speak-btn"
          style={{
            background: listening ? '#dc2626' : '#2563eb', // red if recording, blue if idle
            color: 'white',
            borderRadius: '50%',
            height: '66px',
            width: '66px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          title={listening ? 'Stop & Send' : 'Start Speaking'}
        >
          <HiMicrophone size={28} />
        </button>

        {/* Send (fallback if typed manually) */}
        <button className="va-ctrl" onClick={sendTranscript} title="Send">
          <HiPaperAirplane size={20} />
        </button>
      </div>

      {/* End modal */}
      {showEnd && (
        <div className="va-alert" role="dialog" aria-modal="true">
          <div className="va-alert-card">
            <h4 className="va-alert-title">End interview?</h4>
            <p className="va-alert-sub">Your current conversation will be closed.</p>
            <div className="va-alert-actions">
              <button className="va-ctrl" onClick={() => setShowEnd(false)}>Cancel</button>
              <button className="va-ctrl danger" onClick={() => { setShowEnd(false); window.history.back(); }}>End</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
