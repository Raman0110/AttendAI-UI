import { BrowserRouter } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { queryClient } from "@/lib/queryClient";
import { ThemeProvider, AntdThemeProvider } from "@/provider";
import AppRouter from "@/router/AppRouter";

import "@/styles/styles.css";

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <AntdThemeProvider>
        <BrowserRouter>
          <AppRouter />
        </BrowserRouter>
      </AntdThemeProvider>
    </ThemeProvider>
    <ReactQueryDevtools initialIsOpen={false} />
  </QueryClientProvider>
);

export default App;
