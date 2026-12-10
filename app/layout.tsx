import './globals.css';
export const metadata={title:'رحلة القرآن • Quran Journey',description:'A little practice, a lifelong connection. Quran assignments and guided review for families.',manifest:'/manifest.webmanifest',icons:{icon:'/icon.svg',apple:'/icon-192.png'},appleWebApp:{capable:true,title:'Quran Journey',statusBarStyle:'default'}};
export const viewport={width:'device-width',initialScale:1,themeColor:'#23395b'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en" data-theme="desert"><body>{children}</body></html>}
