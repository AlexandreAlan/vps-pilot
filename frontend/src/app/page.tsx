'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function Home() {
  const router = useRouter()
  useEffect(() => {
    const loggedIn = localStorage.getItem('admin_logged_in')
    router.replace(loggedIn ? '/dashboard' : '/login')
  }, [router])
  return null
}
