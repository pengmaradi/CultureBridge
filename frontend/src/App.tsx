import { BrowserRouter as Router, Route, Routes } from 'react-router';

import Header from './partials/Header';
import Footer from './partials/Footer';
import DelayRouter from './partials/DelayRouter';

import Home from './pages/HomePage/Home';
import NotFound from './pages/NotFoundPage/NotFound';


function App() {

  return (
    <>
      <Router>
        <header className="header">
          <Header />
        </header>
        <main className="main">
          <DelayRouter delay={500}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="*" element={<NotFound />} />
              <Route />
            </Routes>
          </DelayRouter>
        </main>
        <footer className="footer">
          <Footer />
        </footer>
      </Router>
    </>
  )
}

export default App
