import React, { useState, useRef, useEffect } from 'react';
import ChatMessage, { MessageType } from './ChatMessage';
import VoiceInput from './VoiceInput';
import { Send, Ship, MapPin, Cloud } from 'lucide-react';
import { 
  vesselTypes, 
  majorPorts, 
  calculateOptimalRoute, 
  getRandomResponse 
} from '@/lib/voyageData';

interface Message {
  id: string;
  type: MessageType;
  content: string;
  timestamp: Date;
}

interface ChatbotProps {
  onSelectRoute: (routeId: string | null) => void;
  onSelectVessel: (vesselId: string | null) => void;
  onSelectPort: (portId: string | null) => void;
  className?: string;
}

const Chatbot: React.FC<ChatbotProps> = ({
  onSelectRoute,
  onSelectVessel,
  onSelectPort,
  className = ""
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'bot',
      content: getRandomResponse('greeting'),
      timestamp: new Date()
    }
  ]);
  
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Auto scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
  
  const generateUniqueId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  };
  
  const addMessage = (type: MessageType, content: string) => {
    const newMessage: Message = {
      id: generateUniqueId(),
      type,
      content,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, newMessage]);
  };
  
  const handleSendMessage = () => {
    if (!input.trim()) return;
    
    // Add user message
    addMessage('user', input);
    
    // Process the message
    processUserInput(input);
    
    // Clear input
    setInput('');
  };
  
  const processUserInput = async (userInput: string) => {
    setIsProcessing(true);
    
    // Simulating processing delay for a more realistic feel
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const input = userInput.toLowerCase();
    
    // Enhanced NLP to understand user intent

    // Check for general voyage-related queries
    if (input.includes('voyage') || input.includes('travel')) {
        if (input.includes('optimize') || input.includes('efficient')) {
            addMessage('bot', "I can help optimize your voyage by considering fuel efficiency, weather conditions, safety, and voyage time. Please provide details such as origin, destination, vessel type, and any specific requirements you have.");
        } else if (input.includes('duration') || input.includes('time')) {
            addMessage('bot', "To estimate voyage duration, I need to know the origin and destination ports, as well as the type of vessel you're using.");
        } else {
            addMessage('bot', "How can I assist you with your voyage planning? Do you want to find an optimal route, check weather conditions, or get vessel information?");
        }
    }

    // Check for map-related queries
    else if (input.includes('map') || input.includes('location')) {
        if (input.includes('show') || input.includes('display')) {
            addMessage('bot', "To display a specific location on the map, please provide the port name or coordinates you're interested in.");
        } else {
            addMessage('bot', "What information are you looking for on the map? Are you interested in a specific port, route, or weather conditions?");
        }
    }

    // Check for weather-related queries
    else if (input.includes('weather') || input.includes('forecast') || input.includes('storm')) {
        if (input.includes('current') || input.includes('now')) {
            addMessage('bot', "To provide the current weather forecast, please specify the location or route you're interested in.");
        } else if (input.includes('along') && input.includes('route')) {
            addMessage('bot', "I can fetch weather forecasts along your specified route to identify potential hazards or delays.  Please provide the route details.");
        } else {
            addMessage('bot', "What kind of weather information are you seeking? Do you need a forecast for a specific location or along a planned route?");
        }
    }

    // Check for route-related queries
    else if (input.includes('route') || input.includes('path') || input.includes('journey')) {
        if (input.includes('optimal') || input.includes('best')) {
            addMessage('bot', "To calculate the optimal route, I need the origin and destination ports, as well as the vessel type.  I'll consider factors like distance, weather, and fuel consumption.");
        } else if (input.includes('alternative') || input.includes('different')) {
            addMessage('bot', "I can suggest alternative routes based on your preferences, such as minimizing fuel consumption or avoiding certain weather conditions. Please provide your origin and destination ports.");
        } else {
            addMessage('bot', "What can I help you with regarding routes?  Are you looking for an optimal route between two ports, or do you want to explore alternative routes?");
        }
    }

    // Check for general information queries
    else if (input.includes('information') || input.includes('about') || input.includes('tell me')) {
        addMessage('bot', "What specific information are you looking for? I can provide details about ports, vessels, weather patterns, and route optimization strategies.");
    }

     // Basic NLP to understand user intent
    else if (input.includes('hello') || input.includes('hi') || input.includes('hey')) {
      addMessage('bot', getRandomResponse('greeting'));
    }
    else if ((input.includes('from') || input.includes('between')) && 
             (input.includes('to') || input.includes('and'))) {
      
      // Try to identify ports
      const foundOrigin = majorPorts.find(port => 
        input.toLowerCase().includes(port.name.toLowerCase())
      );
      
      let foundDestination = null;
      if (foundOrigin) {
        // Look for another port after finding the origin
        const inputAfterOrigin = input.toLowerCase().split(foundOrigin.name.toLowerCase())[1];
        foundDestination = majorPorts.find(port => 
          inputAfterOrigin && inputAfterOrigin.includes(port.name.toLowerCase())
        );
      }
      
      if (foundOrigin && foundDestination) {
        // Find or calculate a route between these ports
        const route = calculateOptimalRoute(foundOrigin.id, foundDestination.id, 'container-panamax');
        
        if (route) {
          addMessage('bot', `I've found an optimal route from ${foundOrigin.name} to ${foundDestination.name}. This journey is approximately ${route.distance} nautical miles and will take about ${Math.round(route.estimatedDuration/24)} days for a standard vessel. I'm displaying the route on the map.`);
          
          // Update the app with this route
          onSelectRoute(route.id);
          
          // Also suggest selecting a vessel
          setTimeout(() => {
            addMessage('bot', 'Would you like to select a specific vessel type to get more accurate estimations?');
          }, 1000);
        } else {
          addMessage('bot', `I don't have a pre-calculated route between ${foundOrigin.name} and ${foundDestination.name}. In a real application, I would calculate one for you, considering factors like weather, vessel capabilities, and real-time oceanic conditions. The system would continuously monitor these factors and adjust the route dynamically to ensure optimal fuel efficiency, safety, and voyage time.`);
        }
      } else {
        addMessage('bot', 'I need both an origin and destination port to plan a route. Could you specify which ports you\'re interested in?');
      }
    }
    // Handle vessel selection
    else if (input.includes('vessel') || input.includes('ship') || input.includes('tanker') || 
             input.includes('container') || input.includes('bulk carrier')) {
      
      // Try to identify vessel type
      const foundVessel = vesselTypes.find(vessel => 
        input.toLowerCase().includes(vessel.name.toLowerCase()) ||
        input.toLowerCase().includes(vessel.category.toLowerCase())
      );
      
      if (foundVessel) {
        addMessage('bot', `I'll set your vessel type to ${foundVessel.name}. This vessel has a maximum speed of ${foundVessel.maxSpeed} knots and consumes approximately ${foundVessel.fuelConsumption} tonnes of fuel per day at maximum speed. I'll use this information to optimize your routes.`);
        
        // Update the app with this vessel
        onSelectVessel(foundVessel.id);
      } else {
        let response = 'What type of vessel would you like to use? We support: ';
        response += vesselTypes.map(v => v.name).join(', ');
        addMessage('bot', response);
      }
    }
    // Handle port information requests
    else if (input.includes('port')) {
      const foundPort = majorPorts.find(port => 
        input.toLowerCase().includes(port.name.toLowerCase())
      );
      
      if (foundPort) {
        addMessage('bot', `${foundPort.name} is a major port located in ${foundPort.country}, ${foundPort.region}. I'm centering the map on this location. This port is also an important factor in route planning, considering its facilities, traffic, and potential delays.`);
        
        // Update the app to focus on this port
        onSelectPort(foundPort.id);
      } else {
        let response = 'Which port would you like information about? We have data on: ';
        response += majorPorts.map(p => p.name).join(', ');
        addMessage('bot', response);
      }
    }
    else if (input.includes("fuel efficiency")) {
        addMessage('bot', "I can help you with fuel efficiency by optimizing your route based on current weather conditions, vessel speed, and load. Please provide details about your voyage.");
    }

    else if (input.includes("safety")) {
        addMessage('bot', "Safety is paramount. I consider factors like weather hazards, sea traffic, and piracy risks when planning your route.  Tell me more about your planned voyage, and I can provide specific safety recommendations.");
    }

    // Handle general lack of information
    else {
        addMessage('bot', "I don't have enough information to answer that. Could you provide more details about your voyage requirements, such as origin, destination, vessel type, and any specific concerns you may have?  The more information you give me, the better I can assist you.");
    }
    
    setIsProcessing(false);
  };
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };
  
  const handleVoiceInput = (text: string) => {
    setInput(text);
    processUserInput(text);
  };
  
  return (
    <div className={`flex flex-col h-full rounded-xl glass-panel ${className}`}>
      <div className="p-4 border-b border-border/50">
        <h2 className="text-lg font-semibold">Ship Navigator</h2>
        <p className="text-xs text-muted-foreground">
          Ask about routes, weather, vessels, and more
        </p>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4">
        {messages.map(message => (
          <ChatMessage
            key={message.id}
            type={message.type}
            content={message.content}
            timestamp={message.timestamp}
            className="animate-slide-up"
          />
        ))}
        {isProcessing && (
          <div className="flex justify-start mb-4">
            <div className="glass-card ml-10 rounded-2xl px-4 py-2">
              <div className="flex space-x-1 h-4 items-center">
                <div className="w-2 h-2 rounded-full bg-primary animate-wave"></div>
                <div className="w-2 h-2 rounded-full bg-primary animate-wave animation-delay-100"></div>
                <div className="w-2 h-2 rounded-full bg-primary animate-wave animation-delay-200"></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      
      <div className="p-4 border-t border-border/50">
        <div className="flex items-center gap-2">
          <div className="flex-grow glass-card p-2 flex rounded-xl">
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your message..."
              className="flex-grow bg-transparent resize-none outline-none text-sm min-h-[40px] max-h-[120px] py-1 px-2"
              disabled={isProcessing}
            />
            <button
              onClick={handleSendMessage}
              disabled={!input.trim() || isProcessing}
              className="w-8 h-8 rounded-full flex items-center justify-center text-primary hover:bg-primary/10 transition-colors"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
          
          <VoiceInput
            onSpeechResult={handleVoiceInput}
            isListening={isListening}
            setIsListening={setIsListening}
          />
        </div>
        
        <div className="flex justify-center mt-3 gap-2">
          <button 
            className="glass-button text-xs flex items-center gap-1 py-1"
            onClick={() => addMessage('user', 'Show me routes from New York to Rotterdam')}
          >
            <MapPin className="h-3 w-3" />
            <span>Routes</span>
          </button>
          <button 
            className="glass-button text-xs flex items-center gap-1 py-1"
            onClick={() => addMessage('user', 'What vessels do you support?')}
          >
            <Ship className="h-3 w-3" />
            <span>Vessels</span>
          </button>
          <button 
            className="glass-button text-xs flex items-center gap-1 py-1"
            onClick={() => addMessage('user', 'Show me the weather forecast')}
          >
            <Cloud className="h-3 w-3" />
            <span>Weather</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;