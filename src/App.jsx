import SunsetAvatar from './components/SunsetAvatar'

function App() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-slate-950 p-8">
      <SunsetAvatar size={160} />
      <div className="flex items-end gap-4">
        <SunsetAvatar size={40} />
        <SunsetAvatar size={64} />
        <SunsetAvatar size={96} />
      </div>
    </div>
  )
}

export default App
