import { ScanFace } from "lucide-react";

interface FaceIdLoaderProps {
  size?: number;
}

/**
 * Apple-style Face ID authenticating animation:
 * rotating conic ring + glowing face core + vertical scan sweep.
 * Pure CSS, no dependencies.
 */
const FaceIdLoader = ({ size = 124 }: FaceIdLoaderProps) => {
  return (
    <div className="faceid" style={{ width: size, height: size }} aria-label="Authenticating with Face ID">
      <div className="faceid-ring" />
      <div className="faceid-core">
        <ScanFace style={{ width: size * 0.34, height: size * 0.34 }} strokeWidth={1.6} />
        <div className="faceid-scanline" />
      </div>
    </div>
  );
};

export default FaceIdLoader;
