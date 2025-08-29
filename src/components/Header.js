import React from 'react';

const Header = () => {
  return (
    <header>
      {/* Top Black Bar */}
      <div className="bg-black text-white px-4 py-1 flex items-center justify-between text-sm">
        {/* Left: Indian Flag and Text */}
        <div className="flex items-center">
          <i className="flag mr-2"></i>
          <span className="text-sm">An investment called India</span>
        </div>
      </div>

      {/* Main White Bar */}
      <div className="bg-white px-4 py-4 flex items-center justify-between shadow-md">
        {/* Left Section: NSE Logo */}
        <img src="/nse-logo.png" alt="NSE Logo" className="h-12" />

        {/* Right Section: Nifty 50 Logo and Home Icon */}
        <div className="flex items-center">
          <img src="/nifty50-logo.png" alt="Nifty 50 Logo" className="h-12 mr-4" />
          <svg className="w-6 h-6 text-accent" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
          </svg>
        </div>
      </div>
    </header>
  );
};

export default Header; 