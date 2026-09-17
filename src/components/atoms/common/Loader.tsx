import { Spin } from "antd";
import { Loader2 } from "lucide-react";

interface LoaderProps {
  fullScreen?: boolean;
  tip?: string;
}

const Loader = ({ fullScreen = false, tip = "Loading..." }: LoaderProps) => {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3 py-16">
      <Loader2 size={32} className="text-indigo-500 animate-spin" />
      <p className="text-sm text-text-muted">{tip}</p>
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
