import React from 'react';
import { H3 } from "@/components/ui/typography";
import CubesBgComponent from "@/components/ui/cubes-bg-component";

const MainWrapper = ({isLoginPage=false, children}: any) => {
  return (
    <div
      className="min-h-screen relative overflow-hidden flex items-center justify-center p-4 bg-gradient-to-br from-[#e6d9fc] via-[#f5f5ff] to-[#d6e4ff] dark:bg-gradient-to-br dark:from-[#1b102d] dark:via-[#121212] dark:to-[#1a2340]">
      {!isLoginPage && <H3 className="absolute top-7 left-12 z-40">IdeaBoxAI</H3>}
      <CubesBgComponent/>
      <div
        className="w-full max-w-md space-y-8 bg-white/90 dark:bg-[#131929] p-8 rounded-xl shadow-[0px_0px_20px_0px_rgba(47,43,76,0.10)] z-10">
        {children}
      </div>
    </div>
  );
};

export default MainWrapper;