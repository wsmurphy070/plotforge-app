import { useEffect } from 'react'
import { Link } from 'react-router-dom'

export default function Success() {
  useEffect(() => {
    localStorage.setItem('plotforge_paid', '1')
  }, [])
  return (
    <div className="max-w-xl mx-auto p-8 text-center">
      <h1 className="text-2xl font-bold mb-2">Payment Successful</h1>
      <p className="text-[#e2e8f0]/80 mb-4">Your access to PlotForge Premium is now active.</p>
      <Link to="/" className="pf-btn-primary">Back to PlotForge</Link>
    </div>
  )
}

