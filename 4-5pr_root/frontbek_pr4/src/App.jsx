import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import ProductsPage from './pages/ProductsPage/ProductsPage'

function App() {
  const [count, setCount] = useState(0)

  return (
    <div>
      <ProductsPage/>
    </div>
  )
}

export default App
