import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

// React Router doesn't reset scroll position on navigation by default, so
// without this, clicking a link while scrolled down carries that scroll
// offset onto the next page.
// A link with a #section (e.g. /corporate#enquiry) scrolls to that section instead. The page may
// still be loading (pages are code-split), so it keeps looking for the section for up to 2 seconds.
export default function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0)
      return
    }
    const id = decodeURIComponent(hash.slice(1))
    let tries = 0
    let timer
    function scrollToSection() {
      const el = document.getElementById(id)
      if (el) el.scrollIntoView()
      else if (++tries < 20) timer = setTimeout(scrollToSection, 100)
      else window.scrollTo(0, 0)
    }
    scrollToSection()
    return () => clearTimeout(timer)
  }, [pathname, hash])

  return null
}
