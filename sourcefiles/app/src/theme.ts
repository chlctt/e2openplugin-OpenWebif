// Apply the stored colour scheme before first paint (imported first in main.tsx would also work; kept tiny).
const m = localStorage.getItem('owif-mode');
if (m === 'light' || m === 'dark') document.documentElement.setAttribute('data-theme', m);
