import React, { useRef, useEffect } from 'react';

const CaptchaImage = ({ captchaValue, onRefresh, disabled = false }) => {
  const canvasRef = useRef(null);

  const generateCaptchaImage = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Set canvas dimensions (increased by 20%)
    canvas.width = 192;
    canvas.height = 58;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // White background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Add noise dots
    for (let i = 0; i < 50; i++) {
      ctx.fillStyle = `rgba(${Math.random() * 255}, ${Math.random() * 255}, ${Math.random() * 255}, 0.3)`;
      ctx.fillRect(
        Math.random() * canvas.width,
        Math.random() * canvas.height,
        2,
        2
      );
    }
    
    // Add random lines (strikes)
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = `rgba(${Math.random() * 255}, ${Math.random() * 255}, ${Math.random() * 255}, 0.5)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.stroke();
    }
    
    // Add wavy lines
    for (let i = 0; i < 2; i++) {
      ctx.strokeStyle = `rgba(${Math.random() * 255}, ${Math.random() * 255}, ${Math.random() * 255}, 0.3)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x < canvas.width; x += 5) {
        const y = 29 + Math.sin(x * 0.02 + i) * 10;
        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
    }
    
    // Draw captcha text
    const colors = ['#000000', '#333333', '#666666', '#444444', '#222222', '#555555', '#111111', '#777777'];
    const fonts = ['Arial', 'Verdana', 'Times New Roman', 'Courier New'];
    
    for (let i = 0; i < captchaValue.length; i++) {
      const char = captchaValue[i];
      const x = 19 + i * 24;
      const y = 34 + (Math.random() - 0.5) * 10;
      
      // Random color for each character
      ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
      ctx.font = `${Math.floor(Math.random() * 10) + 19}px ${fonts[Math.floor(Math.random() * fonts.length)]}`;
      ctx.textBaseline = 'middle';
      
      // Add slight rotation
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((Math.random() - 0.5) * 0.3);
      ctx.fillText(char, 0, 0);
      ctx.restore();
    }
  };

  useEffect(() => {
    if (captchaValue) {
      generateCaptchaImage();
    }
  }, [captchaValue]);

  return (
    <div className="flex items-center gap-2">
      <canvas
        ref={canvasRef}
        className="border border-gray-300 rounded"
        title="Captcha image"
      />
      <button 
        onClick={onRefresh} 
        disabled={disabled}
        className="p-1 text-nse-grey hover:text-nse-dark-grey disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
      >
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
        </svg>
      </button>
    </div>
  );
};

export default CaptchaImage; 