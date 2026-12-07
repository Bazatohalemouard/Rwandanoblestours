import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

// import { initializeAnalytics } from "./utils/analytics";
import { Analytics } from "@vercel/analytics/react";

// ... muri component yawe ya App imbere ya return:
function App() {
  return (
    <>
      {/* Ibintu bisanzwe byo muri App yawe biguma hano */}
      <Analytics />
    </>
  );
}

export default App;
initializeAnalytics();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)