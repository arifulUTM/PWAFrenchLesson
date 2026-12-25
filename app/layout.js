import './globals.css'
export const metadata = { title: 'My French', manifest: '/manifest.json', icons: { apple: '/icon-192.png' } }
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#1c2340' }
export default function Layout({ children }) { return <html lang="en"><body>{children}</body></html> }
