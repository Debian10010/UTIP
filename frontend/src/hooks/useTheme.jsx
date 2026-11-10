import React, { createContext, useContext, useEffect } from 'react'

const ThemeContext = createContext({
  theme: 'dark',
  isDark: true,
  isLight: false,
  toggleTheme: () => {},
  setTheme: () => {},
})

export function ThemeProvider({ children }) {
  useEffect(() => {
    try {
      localStorage.setItem('utip_theme', 'dark')
    } catch {}

    const root = document.documentElement
    const body = document.body

    root.classList.remove('light')
    root.classList.add('dark')
    body.classList.remove('light')
    body.classList.add('dark')
    root.setAttribute('data-theme', 'dark')
    body.setAttribute('data-theme', 'dark')
  }, [])

  return (
    <ThemeContext.Provider
      value={{
        theme: 'dark',
        isDark: true,
        isLight: false,
        toggleTheme: () => {},
        setTheme: () => {},
      }}
    >
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}
export default useTheme
