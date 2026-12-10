import React, { useMemo } from "react";
import QRCode from "qrcode";

export function ScannableQRCode({
  value,
  className = "w-full h-full",
  darkColor = "#0A1128",
  lightColor = "#FFFFFF",
}: {
  value: string;
  className?: string;
  darkColor?: string;
  lightColor?: string;
}) {
  const { size, pathData } = useMemo(() => {
    const qr = QRCode.create(value, { errorCorrectionLevel: "M" });
    const modulesSize = qr.modules.size;
    const data = qr.modules.data;
    const commands: string[] = [];

    for (let row = 0; row < modulesSize; row++) {
      for (let col = 0; col < modulesSize; col++) {
        if (data[row * modulesSize + col]) {
          commands.push(`M${col},${row}h1v1h-1z`);
        }
      }
    }

    return {
      size: modulesSize,
      pathData: commands.join(""),
    };
  }, [value]);

  const quietZone = 2;
  const viewBoxSize = size + quietZone * 2;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`-${quietZone} -${quietZone} ${viewBoxSize} ${viewBoxSize}`}
      shapeRendering="crispEdges"
      className={className}
      role="img"
      aria-label={`Verification QR code for ${value}`}
    >
      <rect
        x={-quietZone}
        y={-quietZone}
        width={viewBoxSize}
        height={viewBoxSize}
        fill={lightColor}
      />
      <path d={pathData} fill={darkColor} />
    </svg>
  );
}
