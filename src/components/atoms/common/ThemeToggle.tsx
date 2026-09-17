import { Dropdown } from "antd";
import { Sun, Moon, Monitor, Check } from "lucide-react";
import { useTheme } from "@/provider/ThemeProvider";
import type { MenuProps } from "antd";

export const ThemeToggle = () => {
  const { theme, resolvedTheme, setTheme } = useTheme() as any;

  const iconMap: Record<string, React.ReactNode> = {
    light: <Sun size={16} />,
    dark: <Moon size={16} />,
    system: <Monitor size={16} />,
  };

  const currentIcon = theme === "system" ? <Monitor size={16} /> : resolvedTheme === "dark" ? <Moon size={16} /> : <Sun size={16} />;

  const items: MenuProps["items"] = [
    {
      key: "light",
      label: (
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2"><Sun size={14} /> Light</span>
          {theme === "light" && <Check size={12} className="text-brand-primary" />}
        </div>
      ),
      onClick: () => setTheme("light"),
    },
    {
      key: "dark",
      label: (
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2"><Moon size={14} /> Dark</span>
          {theme === "dark" && <Check size={12} className="text-brand-primary" />}
        </div>
      ),
      onClick: () => setTheme("dark"),
    },
    {
      key: "system",
      label: (
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2"><Monitor size={14} /> System</span>
          {theme === "system" && <Check size={12} className="text-brand-primary" />}
        </div>
      ),
      onClick: () => setTheme("system"),
    },
  ];

  return (
    <Dropdown menu={{ items }} trigger={["click"]} placement="bottomRight">
      <button
        className="p-2 rounded-xl border border-border-main bg-surface text-text-muted hover:text-text-main hover:border-text-muted transition-all cursor-pointer"
        title={`Theme: ${theme} (${resolvedTheme})`}
        aria-label="Toggle theme"
      >
        {currentIcon}
      </button>
    </Dropdown>
  );
};

export default ThemeToggle;
