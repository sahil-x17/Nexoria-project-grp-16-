import React from 'react';

const LoadingSpinner = () => (
  <div style={{ minHeight:'100vh', background:'#030712', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:'1.5rem' }}>
    <style>{`@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap'); @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}} @keyframes pulse{0%,100%{opacity:0.4}50%{opacity:1}}`}</style>
    <div style={{ position:'relative', width:80, height:80 }}>
      <div style={{ position:'absolute', inset:0, border:'3px solid rgba(0,212,255,0.08)', borderRadius:'50%' }} />
      <div style={{ position:'absolute', inset:0, border:'3px solid transparent', borderTopColor:'#00d4ff', borderRadius:'50%', animation:'spin 1s linear infinite' }} />
      <div style={{ position:'absolute', inset:10, border:'2px solid transparent', borderTopColor:'#a855f7', borderRadius:'50%', animation:'spin 0.7s linear infinite reverse' }} />
    </div>
    <span style={{ fontFamily:'Orbitron', fontWeight:700, fontSize:'0.85rem', background:'linear-gradient(135deg,#00d4ff,#a855f7)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', letterSpacing:2, animation:'pulse 2s ease infinite' }}>LOADING...</span>
  </div>
);

export default LoadingSpinner;
