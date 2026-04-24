import React from "react";

const PoweredBy = () => {
  return (
    <div className="flex justify-end">
      <div className="flex flex-col items-end text-right select-none leading-tight">
        {/* <span
          className="text-[20px] font-semibold text-orange-600"
          style={{ lineHeight: 1 }}
        >
          Rev<span className="text-black">Hub</span>
        </span> */}
        <img src="/logo.png" className="w-12 h-12" />

        <sup className="text-[9px] text-gray-900 tracking-wide mt-2">
          Powered by{" "}
          <a
            href="https://100localnetwork.com"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-blue-600 hover:text-blue-800 hover:underline transition-all"
          >
            <span
              className="text-[10px] font-semibold text-orange-600"
              style={{ lineHeight: 1 }}
            >
              100Local<span className="text-black">Network</span>
            </span>
          </a>
        </sup>
      </div>
    </div>
  );
};

export default PoweredBy;
