import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { customerAuthUtils } from '../../api/customerAuth';
import { HomeIcon, CogIcon, ShoppingCartIcon, ChatBubbleLeftRightIcon } from '@heroicons/react/24/outline';

const CustomerChats = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedChat, setSelectedChat] = useState(null);
  const [message, setMessage] = useState('');
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [chats, setChats] = useState([
    {
      id: 1,
      name: '3022 Café Support',
      lastMessage: 'Thank you for your order! Your coffee will be ready in 5 minutes.',
      time: '2:30 PM',
      unread: 2,
      avatar: '☕'
    },
    {
      id: 2,
      name: 'Delivery Team',
      lastMessage: 'Your order is on the way! Estimated arrival: 10 minutes.',
      time: '2:15 PM',
      unread: 0,
      avatar: '🚚'
    },
    {
      id: 3,
      name: 'Customer Service',
      lastMessage: 'Is there anything else we can help you with?',
      time: '1:45 PM',
      unread: 1,
      avatar: '💬'
    }
  ]);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'support',
      message: 'Welcome to 3022 Café! How can we help you today?',
      time: '2:00 PM'
    },
    {
      id: 2,
      sender: 'user',
      message: 'I would like to order a latte and a croissant',
      time: '2:05 PM'
    },
    {
      id: 3,
      sender: 'support',
      message: 'Perfect! That\'s one latte and one croissant. Will that be for here or to go?',
      time: '2:10 PM'
    },
    {
      id: 4,
      sender: 'user',
      message: 'To go please',
      time: '2:15 PM'
    },
    {
      id: 5,
      sender: 'support',
      message: 'Great! Your order is being prepared. Total is $8.50. Thank you for your order! Your coffee will be ready in 5 minutes.',
      time: '2:30 PM'
    }
  ]);

  useEffect(() => {
    if (!customerAuthUtils.isAuthenticated()) {
      navigate('/customer/login');
      return;
    }

    const currentUser = customerAuthUtils.getUser();
    setUser(currentUser);
    setLoading(false);

    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [navigate]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (message.trim()) {
      const newMessage = {
        id: messages.length + 1,
        sender: 'user',
        message: message,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages([...messages, newMessage]);
      setMessage('');
      
      // Simulate support response
      setTimeout(() => {
        const responseMessage = {
          id: messages.length + 2,
          sender: 'support',
          message: 'Thank you for your message! We\'ll get back to you shortly.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, responseMessage]);
      }, 1000);
    }
  };

  const handleChatSelect = (chat) => {
    setSelectedChat(chat);
    // Mark as read
    setChats(chats.map(c => 
      c.id === chat.id ? { ...c, unread: 0 } : c
    ));
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#f5f5f5', padding: '20px' }}>
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <div style={{ fontSize: '16px', color: '#666' }}>Loading chats...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
      {/* Icon Buttons */}
      <div style={{ 
        display: 'flex', 
        gap: '12px', 
        marginBottom: '20px',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '20px 20px 0 20px'
      }}>
        {/* Home Button - Left */}
        <button
          onClick={() => navigate('/customer/dashboard')}
          style={{
            padding: '10px',
            backgroundColor: 'transparent',
            color: '#333333',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '40px',
            height: '40px'
          }}
        >
          <HomeIcon className="h-5 w-5" />
        </button>
        
        {/* Other Icons - Right */}
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={() => navigate('/customer/cart')}
            style={{
              padding: '10px',
              backgroundColor: 'transparent',
              color: '#333333',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '40px',
              height: '40px'
            }}
          >
            <ShoppingCartIcon className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div style={{ 
        padding: '10px', 
        maxWidth: '100%', 
        margin: '0 auto', 
        overflowX: 'hidden',
        height: 'calc(100vh - 80px)',
        display: 'flex',
        flexDirection: 'column'
      }}>
        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          overflow: 'hidden',
          flex: 1,
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row'
        }}>
          {/* Chat List */}
          <div style={{
            width: isMobile ? '100%' : '300px',
            maxWidth: isMobile ? '100%' : '35vw',
            borderRight: isMobile ? 'none' : '1px solid #e9ecef',
            borderBottom: isMobile ? '1px solid #e9ecef' : 'none',
            backgroundColor: '#f8f9fa',
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{
              padding: '20px',
              borderBottom: '1px solid #e9ecef',
              backgroundColor: '#6c757d'
            }}>
              <h3 style={{ margin: '0', color: 'white', fontSize: '18px' }}>Messages</h3>
            </div>
            
            <div style={{ 
              overflowY: 'auto', 
              flex: 1 
            }}>
              {chats.map(chat => (
                <div
                  key={chat.id}
                  onClick={() => handleChatSelect(chat)}
                  style={{
                    padding: '15px 20px',
                    borderBottom: '1px solid #e9ecef',
                    cursor: 'pointer',
                    backgroundColor: selectedChat?.id === chat.id ? '#e3f2fd' : 'transparent',
                    transition: 'background-color 0.3s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      backgroundColor: '#6c757d',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '18px'
                    }}>
                      {chat.avatar}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h4 style={{ margin: '0', color: '#333', fontSize: '14px', fontWeight: '600' }}>
                          {chat.name}
                        </h4>
                        <span style={{ fontSize: '12px', color: '#666', flexShrink: 0 }}>{chat.time}</span>
                      </div>
                      <p style={{
                        margin: '4px 0 0',
                        color: '#666',
                        fontSize: '12px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {chat.lastMessage}
                      </p>
                    </div>
                    {chat.unread > 0 && (
                      <div style={{
                        backgroundColor: '#495057',
                        color: 'white',
                        borderRadius: '50%',
                        width: '20px',
                        height: '20px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '11px',
                        fontWeight: 'bold'
                      }}>
                        {chat.unread}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Chat Window */}
          <div style={{ 
            flex: 1, 
            display: 'flex', 
            flexDirection: 'column'
          }}>
            {selectedChat ? (
              <>
                {/* Chat Header */}
                <div style={{
                  padding: '20px',
                  borderBottom: '1px solid #e9ecef',
                  backgroundColor: '#6c757d',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    backgroundColor: '#495057',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '18px'
                  }}>
                    {selectedChat.avatar}
                  </div>
                  <div>
                    <h4 style={{ margin: '0', color: 'white', fontSize: '16px', fontWeight: '600' }}>
                      {selectedChat.name}
                    </h4>
                    <p style={{ margin: '0', color: '#e9ecef', fontSize: '12px' }}>Active now</p>
                  </div>
                </div>

                {/* Messages */}
                <div style={{
                  flex: 1,
                  padding: '20px',
                  overflowY: 'auto',
                  backgroundColor: '#f5f5f5'
                }}>
                  {messages.map(msg => (
                    <div key={msg.id} style={{
                      display: 'flex',
                      justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                      marginBottom: '15px'
                    }}>
                      <div style={{
                        width: '70%',
                        padding: '10px 15px',
                        borderRadius: '18px',
                        backgroundColor: msg.sender === 'user' ? '#6c757d' : 'white',
                        color: msg.sender === 'user' ? 'white' : '#333',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                        minHeight: '40px'
                      }}>
                        <p style={{ margin: '0', fontSize: '14px' }}>{msg.message}</p>
                        <p style={{
                          margin: '5px 0 0',
                          fontSize: '11px',
                          opacity: 0.7,
                          textAlign: msg.sender === 'user' ? 'right' : 'left'
                        }}>
                          {msg.time}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Message Input */}
                <form onSubmit={handleSendMessage} style={{
                  padding: '20px',
                  borderTop: '1px solid #e9ecef',
                  backgroundColor: 'white'
                }}>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <input
                      type="text"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Type a message..."
                      style={{
                        flex: 1,
                        padding: '10px 15px',
                        border: '1px solid #ddd',
                        borderRadius: '25px',
                        fontSize: '14px',
                        outline: 'none'
                      }}
                    />
                    <button
                      type="submit"
                      style={{
                        padding: '10px 20px',
                        backgroundColor: '#6c757d',
                        color: 'white',
                        border: 'none',
                        borderRadius: '25px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: '500'
                      }}
                    >
                      Send
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#f5f5f5'
              }}>
                <div style={{ textAlign: 'center' }}>
                  <ChatBubbleLeftRightIcon className="h-16 w-16" style={{ color: '#ccc', margin: '0 auto 20px' }} />
                  <h3 style={{ margin: '0', color: '#666', fontSize: '18px' }}>Select a chat to start messaging</h3>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerChats;
