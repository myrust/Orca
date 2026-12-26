'use client';

import React from 'react';

const consoleLayoutBootstrapScript = `(()=>{const m='classic';const e=document.documentElement;e.classList.remove('console-layout-app-top');e.classList.add('console-layout-classic');e.dataset.consoleLayout=m;window.__BK_LITE_CONSOLE_LAYOUT__=m})();`;

declare global {
  interface Window {
    __BK_LITE_CONSOLE_LAYOUT__?: 'classic' | 'app-top';
  }
}

export const ConsoleLayoutBootstrap = () => (
  <script
    id="bklite-console-layout-bootstrap"
    dangerouslySetInnerHTML={{ __html: consoleLayoutBootstrapScript }}
  />
);
