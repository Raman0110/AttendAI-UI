import React from 'react';
import { ConfigProvider, theme as antdTheme } from 'antd';
import { useTheme } from '@/provider/ThemeProvider';

interface Props {
  children: React.ReactNode;
}

export const AntdThemeProvider: React.FC<Props> = ({ children }) => {
  const { theme: activeTheme, resolvedTheme, tokens } = useTheme() as any;
  const isDark = (resolvedTheme ?? activeTheme) === 'dark';

  return (
    <ConfigProvider
      theme={{
        algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
        token: {
          colorPrimary: tokens.primary,
          colorBgContainer: tokens.surface,
          colorBgLayout: tokens.background,
          colorText: tokens.textPrimary,
          colorTextHeading: tokens.textPrimary,
          colorTextDescription: tokens.textMuted,
          colorBorder: tokens.border,
          colorBorderSecondary: tokens.border,
          fontFamily: 'Inter, sans-serif',
          borderRadius: 8,
        },
        components: {
          Table: {
            colorBgContainer: tokens.surface,
            headerBg: tokens.background,
            headerColor: tokens.textPrimary,
            headerBorderRadius: 10,
            headerSplitColor: 'transparent',
          },
          Select: {
            colorBgContainer: tokens.surface,
            colorBorder: tokens.border,
            colorText: tokens.textPrimary,
            colorTextPlaceholder: tokens.textMuted,
            colorBgElevated: tokens.surface,
          },
          Input: {
            colorBgContainer: tokens.surface,
            colorBorder: tokens.border,
            colorText: tokens.textPrimary,
            colorTextPlaceholder: tokens.textMuted,
          },
        },
      }}
    >
      {children}
    </ConfigProvider>
  );
};
