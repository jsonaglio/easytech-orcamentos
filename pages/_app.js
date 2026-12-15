import { Montserrat } from 'next/font/google'
import Layout from '../components/Layout'
import '../styles/globals.css'

// Carregada uma vez, no build, e servida pelo próprio domínio.
const montserrat = Montserrat({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], display: 'swap' })

export default function App({ Component, pageProps }) {
  return (
    <>
      <style jsx global>{`html { font-family: ${montserrat.style.fontFamily}, system-ui, sans-serif; }`}</style>
      <Layout><Component {...pageProps} /></Layout>
    </>
  )
}
