import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { RouterProvider } from "react-router"

import "./index.css"
import { StyleProvider } from "@/components/style-provider"
import { ThemeProvider } from "@/components/theme-provider.tsx"
import { LanguageProvider } from "@/i18n/language-provider"
import { router } from "@/router"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider defaultTheme="dark">
      <StyleProvider>
        <LanguageProvider>
          <RouterProvider router={router} />
        </LanguageProvider>
      </StyleProvider>
    </ThemeProvider>
  </StrictMode>
)
