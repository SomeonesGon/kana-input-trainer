import { Html, Head, Main, NextScript } from 'next/document';

/**
 * Custom Next.js Document component.
 * Configures the top-level HTML document structure, language attribute,
 * and prepares connections for Google Fonts. Font stylesheets are loaded
 * on demand by ThemeProvider for the active font only.
 */
export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
