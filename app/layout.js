import './globals.css';

export const metadata = {
  title: 'Circle: find your people',
  description: 'Meet people who share your interests and organise events in your city.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
