'use client'

import {
  createContext,
  useContext,
  useRef,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from 'react'
import { api } from '@/lib/api'
import { useAuth } from './AuthContext' // We need this to check tier

interface Song {
  id: number
  title: string
  file_url: string
}

interface MusicContextType {
  song: Song | null
  songs: Song[]
  playing: boolean
  loading: boolean
  progress: number
  currentTime: number
  duration: number
  volume: number
  muted: boolean
  play: () => void
  pause: () => void
  next: () => void
  seek: (pct: number) => void
  setSong: (s: Song) => void
  setVolume: (v: number) => void
  toggleMute: () => void
  favorites: number[]
  toggleFavorite: (id: number) => void
  // NEW: Pagination for thousands of songs
  loadMoreSongs: () => Promise<void>
  hasMoreSongs: boolean
  loadingLibrary: boolean
}

const MusicContext = createContext<MusicContextType | null>(null)

const ART_GRADIENTS = [
  'linear-gradient(135deg, #667eea, #764ba2)',
  'linear-gradient(135deg, #f093fb, #f5576c)',
  'linear-gradient(135deg, #4facfe, #00f2fe)',
  'linear-gradient(135deg, #43e97b, #38f9d7)',
  'linear-gradient(135deg, #fa709a, #fee140)',
  'linear-gradient(135deg, #a18cd1, #fbc2eb)',
  'linear-gradient(135deg, #ffecd2, #fcb69f)',
  'linear-gradient(135deg, #ff9a9e, #fecfef)',
  'linear-gradient(135deg, #a1c4fd, #c2e9fb)',
  'linear-gradient(135deg, #fd7943, #f8af69)',
]

export function getSongGradient(title: string): string {
  if (!title) return ART_GRADIENTS[0]
  const hash = title.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
  return ART_GRADIENTS[hash % ART_GRADIENTS.length]
}

export function MusicProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const isPremium = user?.tier === 'premium' || user?.tier === 'admin'

  const audioRef = useRef<HTMLAudioElement | null>(null)
  
  // Track States
  const [song, setSong] = useState<Song | null>(null)
  const [playing, setPlaying] = useState(false)
  const [loading, setLoading] = useState(false) // For the current playing track
  const [progress, setProgress] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [favorites, setFavorites] = useState<number[]>([])

  // Library States (Optimized for thousands of songs)
  const [songs, setSongs] = useState<Song[]>([])
  const [songsPage, setSongsPage] = useState(1)
  const [hasMoreSongs, setHasMoreSongs] = useState(true)
  const [loadingLibrary, setLoadingLibrary] = useState(false)

  // Volume & Mute States
  const [volume, setVolume] = useState(() =>
    typeof window !== 'undefined' ? Number(localStorage.getItem('volume') ?? 1) : 1
  )
  const [muted, setMuted] = useState(false)

  // --- API CALLS ---

  const loadFavorites = useCallback(async () => {
    if (!isPremium) return
    const { data } = await api.get('/api/music/favorites/', true)
    if (Array.isArray(data)) setFavorites(data.map((s: Song) => s.id))
  }, [isPremium])

  const toggleFavorite = async (id: number) => {
    const { data } = await api.post<{saved: boolean}>(`/api/music/favorites/${id}/toggle/`, {}, true)
    if (data?.saved) setFavorites(f => [...f, id])
    else setFavorites(f => f.filter(x => x !== id))
  }

  const fetchRandom = useCallback(async () => {
    if (!isPremium) return
    setLoading(true) // Show spinner while fetching
    const { data } = await api.get<Song>(`/api/music/random/?last=${song?.id || ''}`, true)
    if (data) {
      setSong(data)
      setPlaying(true) // Intent to play
    } else {
      setLoading(false)
    }
  }, [isPremium, song?.id])

  // Supports pagination for large libraries!
  const fetchSongs = useCallback(async (page = 1) => {
    if (!isPremium) return
    setLoadingLibrary(true)
    
    // Pass page limit to backend. If your backend doesn't support pagination yet, 
    // this logic gracefully handles flat arrays anyway!
    const { data } = await api.get<any>(`/api/music/songs/?page=${page}&limit=50`, true)
    
    if (data) {
      let fetched = []
      if (Array.isArray(data)) {
        fetched = data
        setHasMoreSongs(false) // Backend returned a flat array, no more pages
      } else if (data.results) {
        fetched = data.results
        setHasMoreSongs(!!data.next) // Backend returned paginated object
      }

      setSongs(prev => page === 1 ? fetched : [...prev, ...fetched])
      setSongsPage(page)
    }
    setLoadingLibrary(false)
  }, [isPremium])

  const loadMoreSongs = async () => {
    if (!hasMoreSongs || loadingLibrary) return
    await fetchSongs(songsPage + 1)
  }

  // --- INITIALIZATION ---
  
  // Only fetch data if they are premium. If they log out, clear the music state.
  useEffect(() => {
    if (isPremium) {
      fetchRandom()
      fetchSongs(1)
      loadFavorites()
    } else {
      setSong(null)
      setSongs([])
      setFavorites([])
      setPlaying(false)
    }
  }, [isPremium, fetchRandom, fetchSongs, loadFavorites])


  // --- AUDIO CONTROLS ---

  function play() {
    if (audioRef.current && song?.file_url) {
      audioRef.current.play().catch(() => console.warn('Autoplay blocked'))
      setPlaying(true)
    }
  }

  function pause() {
    audioRef.current?.pause()
    setPlaying(false)
  }

  function next() {
    fetchRandom()
  }

  function seek(pct: number) {
    const audio = audioRef.current
    if (!audio || !audio.duration) return
    audio.currentTime = (pct / 100) * audio.duration
    setProgress(pct)
  }

  function changeSong(s: Song) {
    setLoading(true)
    setSong(s)
    setPlaying(true)
  }

  // FIXED: Added the toggleMute function that was missing!
  function toggleMute() {
    setMuted((prevMuted) => !prevMuted)
  }

  // Handle Volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = muted ? 0 : volume
      localStorage.setItem('volume', String(volume))
    }
  }, [volume, muted])

  // --- OPTIMIZED NATIVE AUDIO EVENTS ---
  
  // Instead of manual event listeners in a useEffect, we use native React props.
  const handleTimeUpdate = () => {
    const audio = audioRef.current
    if (audio && audio.duration) {
      setProgress((audio.currentTime / audio.duration) * 100)
      setCurrentTime(audio.currentTime)
      setDuration(audio.duration)
    }
  }

  const handleCanPlay = () => {
    setLoading(false) // The buffer is ready!
    if (playing) play() // Auto-play if we are in a playing state
  }

  return (
    <MusicContext.Provider value={{
      song, songs, playing, loading, progress, currentTime, duration,
      volume, muted, play, pause, next, seek,
      setSong: changeSong, setVolume, toggleMute,
      favorites, toggleFavorite,
      loadMoreSongs, hasMoreSongs, loadingLibrary
    }}>
      {/* PRELOAD="AUTO" is the secret to getting rid of the lag. 
        It downloads the audio stream in the background automatically.
      */}
      <audio 
        ref={audioRef} 
        src={song?.file_url} 
        preload="auto"
        onEnded={next}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleTimeUpdate}
        onCanPlay={handleCanPlay}
        onWaiting={() => setLoading(true)}
        onError={() => setLoading(false)}
      />
      {children}
    </MusicContext.Provider>
  )
}

export function useMusic() {
  const ctx = useContext(MusicContext)
  if (!ctx) throw new Error('useMusic must be used inside MusicProvider')
  return ctx
}