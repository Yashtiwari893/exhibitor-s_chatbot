import { useState, useRef, useEffect } from "react"

const BOT_WELCOME =
  "👋 Welcome to the Exhibition Chatbot! Tell me your requirement (e.g., Website, App, Textile). I will fetch top exhibitors for you."

const quickReplies = [
  { text: "Website", icon: () => <span>🌐</span> },
  { text: "App", icon: () => <span>📱</span> },
  { text: "Textile", icon: () => <span>🧵</span> }
]

type Exhibitor = {
  companyName: string
  contact: string
  website: string
  Services: string[]
}

type Message =
  | { role: "user"; text: string }
  | { role: "bot"; text: string }
  | { role: "bot"; exhibitors: Exhibitor[] }

export function Chatbot() {
  const [messages, setMessages] = useState<Message[]>(
    [{ role: "bot", text: BOT_WELCOME }]
  )
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" })
  }, [messages])

  const handleSend = async (msg?: string) => {
    const trimmed = (msg ?? input).trim()
    if (!trimmed) return
    setMessages(msgs => [...msgs, { role: "user", text: trimmed }])
    setInput("")
    setLoading(true)

    try {
      const res = await fetch(`http://localhost:5000/api/exhibitors?query=${encodeURIComponent(trimmed)}`)
      const data = await res.json()
      if (Array.isArray(data) && data.length > 0) {
        setMessages(msgs => [...msgs, { role: "bot", exhibitors: data }])
      } else if (data && data.message) {
        setMessages(msgs => [...msgs, { role: "bot", text: data.message }])
      } else {
        setMessages(msgs => [...msgs, { role: "bot", text: "⚠️ Server error" }])
      }
    } catch (e) {
      setMessages(msgs => [...msgs, { role: "bot", text: "⚠️ Server error" }])
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background flex flex-col">
      <div className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary rounded-lg">
              <span className="text-primary-foreground text-xl font-bold">🤖</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Exhibition Chatbot</h1>
              <p className="text-sm text-muted-foreground">Find top exhibitors instantly</p>
            </div>
          </div>
        </div>
      </div>
      <div className="flex-1 flex flex-col h-[calc(100vh-120px)]">
        <div
          ref={listRef}
          className="flex-1 overflow-y-auto px-6 py-8 space-y-6 max-w-2xl w-full mx-auto"
        >
          {messages.map((m, idx) =>
            m.role === "bot" && "exhibitors" in m ? (
              <BotExhibitorBubble key={idx} exhibitors={m.exhibitors} />
            ) : (
              <Bubble key={idx} role={m.role} text={(m as any).text} />
            )
          )}
          {loading && (
            <div className="flex items-center gap-3 text-muted-foreground">
              <span className="text-sm">Searching exhibitors...</span>
            </div>
          )}
        </div>
        <div className="border-t bg-card/80 backdrop-blur-sm">
          <div className="max-w-2xl mx-auto p-6">
            {/* Quick reply buttons */}
            {messages.length === 1 && (
              <div className="mb-4">
                <p className="text-sm text-muted-foreground mb-3">Try these:</p>
                <div className="flex flex-wrap gap-2">
                  {quickReplies.map((reply, idx) => {
                    const Icon = reply.icon
                    return (
                      <button
                        key={idx}
                        onClick={() => handleSend(reply.text)}
                        className="flex items-center gap-2 px-4 py-2 bg-accent/10 hover:bg-accent/20 text-accent-foreground border border-accent/20 rounded-full text-sm transition-all duration-200 hover:scale-105"
                      >
                        <Icon />
                        {reply.text}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
            <div className="flex gap-3">
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && !e.shiftKey && handleSend()}
                placeholder="Type your requirement..."
                className="flex-1 bg-input border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all duration-200"
              />
              <button
                onClick={() => handleSend()}
                disabled={!input.trim() || loading}
                className="bg-primary hover:bg-primary/90 disabled:bg-primary/50 text-primary-foreground px-6 py-3 rounded-xl transition-all duration-200 hover:scale-105 disabled:scale-100 flex items-center gap-2 font-medium"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Bubble({ role, text }: { role: string; text: string }) {
  const isUser = role === "user"
  // Allow <br/> in bot messages for exhibitor formatting
  const formatText = (txt: string) => txt

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} group`}>
      <div className={`max-w-[85%] ${isUser ? "order-2" : "order-1"}`}>
        {!isUser && (
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
              <span className="text-primary-foreground text-lg">🤖</span>
            </div>
            <span className="text-sm font-medium text-muted-foreground">Bot</span>
          </div>
        )}
        <div
          className={`${
            isUser
              ? "bg-primary text-primary-foreground ml-4"
              : "bg-card text-card-foreground border border-border/50"
          } px-6 py-4 rounded-2xl shadow-sm transition-all duration-200 hover:shadow-md`}
          dangerouslySetInnerHTML={{ __html: formatText(text) }}
        />
      </div>
    </div>
  )
}

function BotExhibitorBubble({ exhibitors }: { exhibitors: Exhibitor[] }) {
  return (
    <div className="flex justify-start group">
      <div className="max-w-[85%] order-1">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
            <span className="text-primary-foreground text-lg">🤖</span>
          </div>
          <span className="text-sm font-medium text-muted-foreground">Bot</span>
        </div>
        <div className="bg-card text-card-foreground border border-border/50 px-6 py-4 rounded-2xl shadow-sm transition-all duration-200 hover:shadow-md space-y-4">
          {exhibitors.map((ex, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-muted/30 border border-muted flex flex-col gap-1">
              <div className="font-bold text-lg text-foreground">{ex.companyName}</div>
              <div className="text-sm text-muted-foreground">
                <span className="font-semibold">Contact:</span> {ex.contact}
              </div>
              <div className="text-sm text-muted-foreground">
                <span className="font-semibold">Website:</span>{" "}
                <a
                  href={ex.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 underline break-all"
                >
                  {ex.website}
                </a>
              </div>
              <div className="text-sm text-muted-foreground">
                <span className="font-semibold">services:</span> {ex.services && ex.services.length > 0 ? ex.services.join(", ") : "N/A"}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Chatbot
