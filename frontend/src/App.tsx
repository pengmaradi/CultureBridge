import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import LoginPage from '@/pages/LoginPage'
import Contact from "@/pages/Contact"
import About from "@/pages/About"
import Home from "@/pages/Home"
import Header from '@/components/Header'
import Footer from '@/components/Footer'

import People from '@/pages/People'
import PersonDetail from '@/pages/PersonDetail'
import Planets from '@/pages/Planets'
import PlanetDetail from '@/pages/PlanetDetail'
import Films from '@/pages/Films'
import FilmDetail from '@/pages/FilmDetail'

const PrivateRoute = ({ children }: { children: React.ReactNode })=> {
  const token = useAuthStore(s => s.token)
  return token ? <>{children}</> : <Navigate to="/login" replace />
}

const App = ()  => {

    return (
       <BrowserRouter>
           <header className="header">
               <Header />
           </header>
           <main className="main">
               <Routes>
                   {/* 不受保护的路由 */}
                   <Route path="/" element={<Home />}/>
                   <Route path="/people" element={<People />} />
                    <Route path="/people/:id" element={<PersonDetail />} />
                    <Route path="/planets" element={<Planets />} />
                    <Route path="/planets/:id" element={<PlanetDetail />} />
                    <Route path="/films" element={<Films />} />
                    <Route path="/films/:id" element={<FilmDetail />} />
                   <Route path="/login" element={<LoginPage />} />
                   <Route path="/about" element={<About />} />

                   {/* 受保护的路由 */}
                   <Route path="/profile" element={
                      <PrivateRoute><Contact /></PrivateRoute>
                    }/>

                   {/* 404 重定向 */}
                   <Route path="*" element={<Navigate to="/" replace />} />
               </Routes>
           </main>
           <footer className="footer">
               <Footer />
           </footer>
       </BrowserRouter>
    )
}

export default App
