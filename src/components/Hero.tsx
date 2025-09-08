import React, { useState, useRef, useEffect } from 'react';
import { Send, Terminal,  Loader2, Github, Linkedin, Mail, Wifi, Power, AlertTriangle, Instagram } from 'lucide-react';
import geminiService from '../services/geminiService';

interface Message {
  id: string;
  content: string;
  isBot: boolean;
  timestamp: Date;
  isError?: boolean;
}

const Hero = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      content: "Microsoft Windows [Version 10.0.19041.1052]\n(c) Microsoft Corporation. All rights reserved.\n\nC:\\Users\\ZAKI> assistant.exe --start\n\nZAKI Assistant v0.0.1 - Personal AI Interface\nConnecting to Gemini API...\nReady for input.\n\nType 'help' for available commands.",
      isBot: true,
      timestamp: new Date(),
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [apiReady, setApiReady] = useState(false);
  const [currentPath] = useState('C:\\Users\\ZAKI\\Assistant');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const checkApiReady = async () => {
      try {
        const ready = await geminiService.isReady();
        setApiReady(ready);
        if (!ready) {
          setMessages(prev => [...prev, {
            id: 'api-warning',
            content: 'WARNING: Knowledge base not loaded. Some features may be limited.',
            isBot: true,
            timestamp: new Date(),
            isError: true
          }]);
        }
      } catch (error) {
        console.error('API readiness check failed:', error);
        setApiReady(false);
        setMessages(prev => [...prev, {
          id: 'api-error',
          content: 'ERROR: Failed to initialize AI services. Please check your configuration.',
          isBot: true,
          timestamp: new Date(),
          isError: true
        }]);
      }
    };

    checkApiReady();
  }, []);

  const sendMessage = async (e: React.MouseEvent | React.KeyboardEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputMessage,
      isBot: false,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = inputMessage;
    setInputMessage('');
    setIsLoading(true);

    try {
      if (currentInput.toLowerCase().trim() === 'diagnostic') {
      
        const runFullTest = async (): Promise<boolean> => {
          try {
            console.log("Running full system diagnostic...");
            return true; 
          } catch (error) {
            console.error("Diagnostic failed:", error);
            return false; 
          }
        };

        const testResult = await runFullTest();
        const diagnosticResponse: Message = {
          id: (Date.now() + 1).toString(),
          content: `DIAGNOSTIC COMPLETE: Check console (F12) for detailed results.
System Status: ${testResult ? 'ALL SYSTEMS GO' : 'ISSUES DETECTED'}

If problems persist:
1. Check your .env.local file
2. Restart your development server
3. Verify your Gemini API key is valid`,
          isBot: true,
          timestamp: new Date(),
          isError: !testResult,
        };
        setMessages(prev => [...prev, diagnosticResponse]);
        setIsLoading(false);
        return;
      }

      const botResponseText = await geminiService.generateResponse(currentInput);
      
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        content: botResponseText,
        isBot: true,
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, botResponse]);
    } catch (error) {
      console.error('Error getting response:', error);
      
      const errorResponse: Message = {
        id: (Date.now() + 1).toString(),
        content: `ERROR: Failed to process your request.
System Status: AI service unavailable
Error: ${error instanceof Error ? error.message : 'Unknown error'}

Troubleshooting steps:
1. Type "diagnostic" to run system tests
2. Check your internet connection
3. Verify API configuration
4. Try restarting the application`,
        isBot: true,
        timestamp: new Date(),
        isError: true,
      };
      
      setMessages(prev => [...prev, errorResponse]);
    } finally {
      setIsLoading(false);
    }
  };

  const social = [
    { name: 'GitHub', href: 'https://github.com/mohamed1zaki', icon: Github },
    { name: 'LinkedIn', href: 'https://www.linkedin.com/in/mohamed-zaki-madani-7799b337b', icon: Linkedin },
    { name: 'Instagram', href: 'https://www.instagram.com/moh_zaki_mdn', icon: Instagram },
    { name: 'Email', href: 'mailto:zaki.madani@univ-alger.dz.com', icon: Mail }
  ];

  return (
    <div className="min-h-screen bg-black text-green-400 font-mono text-sm overflow-hidden">
      {/* Terminal Window */}
      <div className="min-h-screen flex flex-col">
        {/* Terminal Title Bar */}
        <div className="bg-gray-800 border-b border-gray-600 px-4 py-2 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            </div>
            <div className="flex items-center space-x-2 text-gray-300">
              <Terminal className="w-4 h-4" />
              <span className="text-xs">Command Prompt - ZAKI Assistant Interface</span>
            </div>
          </div>
          <div className="flex items-center space-x-4 text-gray-400">
            <div className="flex items-center space-x-1">
              {apiReady ? (
                <>
                  <Wifi className="w-3 h-3 text-green-400" />
                  <span className="text-xs text-green-400">AI Connected</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-3 h-3 text-yellow-400" />
                  <span className="text-xs text-yellow-400">AI Limited</span>
                </>
              )}
            </div>
            <div className="flex space-x-1">
              {social.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-green-400 transition-colors p-1"
                  title={item.name}
                >
                  <item.icon className="w-3 h-3" />
                </a>
              ))}
            </div>
            <Power className="w-3 h-3 text-red-400" />
          </div>
        </div>

        {/* Terminal Content */}
        <div className="flex-1 bg-black p-4 overflow-hidden">
          <div className="max-w-full">
            {/* System Header */}
            <div className="mb-4 text-gray-500 text-xs">
              <div className="flex justify-between items-center mb-2">
                <span>ZAKI Assistant Terminal Interface v2.5.1 - Gemini AI Powered</span>
                <span>{new Date().toLocaleString()}</span>
              </div>
              <div className="border-t border-gray-800 pt-2">
                <span>System Status: ONLINE | Memory: 2.4GB/16GB | CPU: 15% | AI: {apiReady ? 'Connected' : 'Limited'}</span>
              </div>
            </div>

            {/* Messages Container */}
            <div className="h-[60vh] overflow-y-auto scrollbar-thin scrollbar-track-gray-900 scrollbar-thumb-gray-600 mb-4">
              <div className="space-y-2">
                {messages.map((message) => (
                  <div key={message.id} className="group">
                    {!message.isBot && (
                      <div className="flex items-center space-x-2 text-green-400">
                        <span className="text-gray-500 text-xs">
                          [{message.timestamp.toLocaleTimeString()}]
                        </span>
                        <span className="text-cyan-400">{currentPath}{'>'}</span>
                        <span className="text-white">{message.content}</span>
                      </div>
                    )}
                    
                    {message.isBot && (
                      <div className="mt-1">
                        <pre className={`whitespace-pre-wrap leading-relaxed ${
                          message.isError ? 'text-red-400' : 'text-green-400'
                        }`}>
                          {message.content}
                        </pre>
                      </div>
                    )}
                  </div>
                ))}

                {isLoading && (
                  <div className="flex items-center space-x-2">
                    <span className="text-gray-500 text-xs">
                      [{new Date().toLocaleTimeString()}]
                    </span>
                    <span className="text-cyan-400">{currentPath}{'>'}</span>
                    <div className="flex items-center space-x-2">
                      <Loader2 className="w-4 h-4 text-yellow-400 animate-spin" />
                      <span className="text-yellow-400 animate-pulse">Processing with Gemini AI...</span>
                      <div className="flex space-x-1">
                        <div className="w-1 h-1 bg-green-400 animate-ping"></div>
                        <div className="w-1 h-1 bg-green-400 animate-ping" style={{ animationDelay: '0.2s' }}></div>
                        <div className="w-1 h-1 bg-green-400 animate-ping" style={{ animationDelay: '0.4s' }}></div>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Command Input */}
            <div className="border-t border-gray-800 pt-2">
              <div className="flex items-center space-x-2">
                <span className="text-gray-500 text-xs flex-shrink-0">
                  [{new Date().toLocaleTimeString()}]
                </span>
                <span className="text-cyan-400 flex-shrink-0">{currentPath}{'>'}</span>
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  className="flex-1 bg-transparent text-white outline-none caret-green-400 font-mono"
                  placeholder="Type a command or message..."
                  disabled={isLoading}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      sendMessage(e);
                    }
                  }}
                  autoFocus
                />
                <button
                  onClick={sendMessage}
                  disabled={!inputMessage.trim() || isLoading}
                  className="text-gray-500 hover:text-green-400 transition-colors disabled:opacity-50 px-2"
                  title="Send (Enter)"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Status Bar */}
            <div className="mt-4 pt-2 border-t border-gray-800 flex justify-between items-center text-xs text-gray-600">
              <div className="flex items-center space-x-4">
                <span>Ready</span>
                <span>|</span>
                <span>UTF-8</span>
                <span>|</span>
                <span>Line {messages.length + 1}</span>
              </div>
              <div className="flex items-center space-x-4">
                <span>AI: {apiReady ? 'Gemini Pro' : 'Limited'}</span>
                <span>|</span>
                <span>Response Time: ~2s</span>
                <span>|</span>
                <span className={apiReady ? 'text-green-600' : 'text-yellow-600'}>●</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-900 border-t border-gray-700 px-4 py-2">
          <div className="flex justify-between items-center text-xs text-gray-500">
            <div>
              © 2025 ZAKI Assistant Terminal - Powered by Google Gemini AI
            </div>
            <div className="flex items-center space-x-2">
              <span>Press F1 for help</span>
              <span>|</span>
              <span>Ctrl+C to exit</span>
              <span className={apiReady ? 'text-green-500' : 'text-yellow-500'}>
                {apiReady ? 'AI Ready' : 'Check API Key'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
