import './globals.css';

export const metadata = {
  title: 'FanHub - Premium Content Platform ❄️',
  description: 'Connect with your favorite creators and access exclusive content',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
