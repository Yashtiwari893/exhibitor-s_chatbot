import Chatbot from "./components/Chatbot"

export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
      <div className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        {/* You can add a header/navbar here if needed */}
      </div>
      <div className="max-w-4xl mx-auto px-6 py-4">
        <Chatbot />
      </div>
    </div>
  )
}
