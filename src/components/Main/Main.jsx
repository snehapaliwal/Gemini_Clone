import React, { useCallback, useContext, useMemo, useState } from 'react'
import './Main.css'
import { assets } from '../../assets/assets'
import { AppContext } from '../../context/context'

const Main = () => {
  const { chats, currentChatId, loading, sendMessage } = useContext(AppContext)
  const [prompt, setPrompt] = useState('')

  const currentChat = useMemo(() => chats.find(c => c.id === currentChatId), [chats, currentChatId])
  const hasMessages = currentChat && currentChat.messages.length > 0

  const runPrompt = useCallback(async () => {
    if (!prompt.trim() || loading) return
    await sendMessage(prompt)
    setPrompt('')
  }, [prompt, loading, sendMessage])

  const onKeyDown = useCallback((e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      runPrompt()
    }
  }, [runPrompt])

  return (
    <div className='main'>
        <div className='nav'>
            <p>Gemini</p>
            <img src={assets.user_icon} alt=""/>
        </div>
        <div className="main-container">
            {!hasMessages && (
              <>
                <div className="greet">
                    <p><span>Hello,Sneha.</span></p>
                    <p>How can i help you today</p>
                </div>
                <div className="cards">
                    <div className="card" onClick={() => sendMessage('Suggest beautiful places to see on an upcoming road trip')}>
                        <p>Suggest beautiful places to see on an upcoming road trip </p>
                        <img src={assets.compass_icon} alt=""/>
                    </div>
                    <div className="card" onClick={() => sendMessage('Briefly summarize this concept: urban planning')}>
                        <p>Briefly summarize this concept:urban planning</p>
                        <img src={assets.bulb_icon} alt=""/>
                    </div>
                    <div className="card" onClick={() => sendMessage('Brainstorm team bonding activities for our work retreat')}>
                        <p>Brainstrom team bonding activities for our work retreat </p>
                        <img src={assets.message_icon} alt=""/>
                    </div>
                    <div className="card" onClick={() => sendMessage('Improve the readability of the following code:')}>
                        <p>Improve the readability of the following code </p>
                        <img src={assets.code_icon} alt=""/>
                    </div>
                </div>
              </>
            )}
            <div className="main-bottom">
                <div className="search-box">
                    <input type="text" placeholder='Enter a prompt here' value={prompt} onChange={(e) => setPrompt(e.target.value)} onKeyDown={onKeyDown}/>
                    <div>
                        <img src={assets.gallery_icon} alt=""/>
                        <img src={assets.mic_icon} alt=""/>
                        <img src={assets.send_icon} alt="" onClick={runPrompt} style={{ cursor: 'pointer', opacity: loading ? 0.6 : 1 }} title={loading ? 'Generating...' : 'Send'}/>
                    </div>
                </div>
                {loading && <p style={{ marginTop: 12 }}>Generating...</p>}
                {!loading && hasMessages && (
                  <div className="chat-thread">
                    {currentChat.messages.map((m, i) => (
                      <div key={`${m.role}-${i}-${currentChatId}`} className={`msg ${m.role}`}>
                        <div className="avatar">
                          <img src={m.role === 'user' ? assets.user_icon : assets.gemini_icon} alt=""/>
                        </div>
                        <div className="bubble">{m.content}</div>
                      </div>
                    ))}
                  </div>
                )}
                <p className="bottom-info">
                    Gemini may display inaccuarate info  including about people so double check its responses.Your privacy and Gemini App.
                </p>
            </div>
        </div>
      
    </div>
  )
}

export default Main
