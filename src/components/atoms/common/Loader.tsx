import { useTheme } from "@/provider/ThemeProvider";
import { themeLogo } from "@/utils/logo";

interface LoaderProps {
  fullScreen?: boolean;
}

const Loader = ({ fullScreen = false }: LoaderProps) => {
  const { resolvedTheme } = useTheme();
  const content = (
    <div
      className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 40,
      }}
    >  <img
        src={themeLogo(resolvedTheme)}
        alt="Loading"
        className="w-24 h-24 rounded-full object-cover animate-[spin_2.5s_linear_infinite]"
      />
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-surface/80 backdrop-blur-sm z-50">
        {content}
      </div>
    );
  }

  return content;
};

export default Loader;
