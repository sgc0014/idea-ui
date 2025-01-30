import React from 'react';
import { useTheme } from "next-themes";
import dynamic from "next/dynamic";

const CubesBgComponent = () => {
  // Using next/dynamic to avoid hydration errors with dynamically loaded SVG components.
  // This ensures the SVG is only rendered on the client side and prevents mismatches between server-side and client-side rendering.
  const CubesBgTopDarkSvg = dynamic(() =>
    import("../../../public/images/cubesBgTopDarkSvg")
  );
  const CubesBgBottomDarkSvg = dynamic(() =>
    import("../../../public/images/cubesBgBottomDarkSvg")
  );
  const CubesBgTopLightSvg = dynamic(() =>
    import("../../../public/images/cubesBgTopLightSvg")
  );
  const CubesBgBottomLightSvg = dynamic(() =>
    import("../../../public/images/cubesBgBottomLightSvg")
  );

  const { theme } = useTheme();
  return (
    <>
      {theme === "dark" ?
        <>
          < CubesBgTopDarkSvg className="absolute -top-36 -left-6"/>
          <CubesBgBottomDarkSvg className="absolute -bottom-48 -right-12"/>
        </>
        : <>
          <CubesBgTopLightSvg className="absolute -top-36 -left-6"/>
          <CubesBgBottomLightSvg className="absolute -bottom-48 -right-12"/>
        </>}
    </>
  );
};

export default CubesBgComponent;