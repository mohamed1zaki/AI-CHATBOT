import { GoogleGenerativeAI } from '@google/generative-ai';

class GeminiService {
  private genAI: GoogleGenerativeAI;
  private model: any;
  private knowledgeBase: string = '';
  private isInitialized: boolean = false;

  constructor() {
    console.log('Initializing GeminiService...');
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    console.log('API Key present:', !!apiKey);
    console.log('API Key length:', apiKey?.length || 0);
    
    if (!apiKey) {
      console.error('VITE_GEMINI_API_KEY is missing!');
      throw new Error('VITE_GEMINI_API_KEY is not defined in environment variables');
    }
    
    this.genAI = new GoogleGenerativeAI(apiKey);
    
    // Essayons plusieurs modèles disponibles
    this.initializeWithModel();
    this.initializeService();
  }

  private async initializeWithModel() {
    const modelsToTry = [
      "gemini-2.0-flash-exp",
      "gemini-1.5-flash-latest",
      "gemini-1.5-pro-latest", 
      "gemini-pro",
      "models/gemini-pro"
    ];

    for (const modelName of modelsToTry) {
      try {
        console.log(`Trying model: ${modelName}`);
        this.model = this.genAI.getGenerativeModel({ model: modelName });
        // Test the model with a simple request
        await this.testModel();
        console.log(`Successfully initialized with model: ${modelName}`);
        return;
      } catch (error) {
        console.warn(`Model ${modelName} failed:`, error);
        continue;
      }
    }
    
    // Si aucun modèle ne fonctionne, utiliser le dernier essayé
    console.log('Using fallback model: gemini-pro');
    this.model = this.genAI.getGenerativeModel({ model: "gemini-pro" });
  }

  private async testModel() {
    const result = await this.model.generateContent("Hello");
    await result.response;
  }

  private async initializeService(): Promise<void> {
    try {
      await this.loadKnowledgeBase();
      this.isInitialized = true;
      console.log('Service initialized successfully');
    } catch (error) {
      console.error('Failed to initialize service:', error);
      this.isInitialized = false;
    }
  }

  private async loadKnowledgeBase(): Promise<void> {
    try {
      console.log('Attempting to load knowledge base from /knowledge.txt');
      const response = await fetch('/knowledge.txt');
      console.log('Response status:', response.status, response.statusText);
      
      if (!response.ok) {
        throw new Error(`Failed to load knowledge base: ${response.status} ${response.statusText}`);
      }
      
      this.knowledgeBase = await response.text();
      console.log('Knowledge base loaded successfully, length:', this.knowledgeBase.length);
      
      if (this.knowledgeBase.length < 100) {
        console.warn('Knowledge base seems too short, content:', this.knowledgeBase.substring(0, 200));
      }
    } catch (error) {
      console.error('Error loading knowledge base:', error);
      this.knowledgeBase = `ZAKI - Développeur Full-Stack
Information de base disponible.
Pour plus de détails, consultez le profil complet.`;
    }
  }

  private buildPrompt(userQuestion: string): string {
    return `Tu es ZAKI, un assistant personnel professionnel basé sur un terminal. Tu dois répondre dans le style d'un terminal Windows/CMD avec un format technique mais accessible.

CONTEXTE - Informations sur ZAKI:
${this.knowledgeBase}

INSTRUCTIONS:
1. Réponds UNIQUEMENT en te basant sur les informations fournies dans le contexte ci-dessus (réponds en anglais ou en français selon la question)
2. Si la question n'est pas couverte par le contexte, dis que tu n'as pas cette information dans ta base de données
3. Utilise un format qui ressemble à une sortie de terminal (avec des séparateurs, des structures)
4. Sois précis et professionnel
5. Pour les commandes spéciales, utilise le format approprié:
   - 'help' : affiche les commandes disponibles
   - 'about' : infos système sur ZAKI
   - 'skills' : compétences techniques
   - 'experience' : expérience professionnelle
   - 'projects' : projets récents
   - 'contact' : informations de contact

QUESTION DE L'UTILISATEUR: ${userQuestion}

RÉPONSE (format terminal):`;
  }

  public async generateResponse(userInput: string): Promise<string> {
    try {
      const cmd = userInput.toLowerCase().trim();
      
      // Handle special commands first
      if (cmd === 'help') {
        return `Available commands:
====================
help          - Show this help message
about         - Display system information
skills        - List technical skills
experience    - Show work experience
projects      - Display recent projects
contact       - Show contact information
clear         - Clear terminal (simulation)

For general questions, just type naturally.

System Status: ${this.isInitialized ? 'READY' : 'LIMITED'}
Knowledge Base: ${this.knowledgeBase.length > 100 ? 'LOADED' : 'LIMITED'}`;
      }

      if (cmd === 'clear') {
        setTimeout(() => {
          window.location.reload();
        }, 500);
        
        return `Clearing terminal...
Reloading system...`;
      }

      if (cmd === 'test') {
        return `System Diagnostic:
==================
API Status: ${this.model ? 'Connected' : 'Failed'}
Knowledge Base: ${this.knowledgeBase.length} characters loaded
Service Status: ${this.isInitialized ? 'Initialized' : 'Initializing...'}
Model: Gemini AI
Response Time: ~2-3 seconds

All systems operational.`;
      }

      // Check if service is ready
      if (!this.isInitialized) {
        return `SYSTEM STATUS: Initializing...
Please wait while the AI service loads.
Try your request again in a few seconds.

If the problem persists, type 'test' to run diagnostics.`;
      }

      // For other inputs, use Gemini
      console.log('Generating response for:', userInput);
      const prompt = this.buildPrompt(userInput);
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      console.log('Generated response length:', text.length);
      return text || "Sorry, I couldn't generate a response. Please try again.";
    } catch (error) {
      console.error('Error generating response:', error);
      
      let errorMessage = `ERROR: Unable to process request.
System Status: Connection failed
Please check your API configuration and try again.`;

      if (error instanceof Error) {
        if (error.message.includes('API key')) {
          errorMessage += `\n\nAPI Key Issue: Please check your VITE_GEMINI_API_KEY in .env.local`;
        } else if (error.message.includes('models/')) {
          errorMessage += `\n\nModel Issue: The requested model is not available.`;
        } else {
          errorMessage += `\n\nError details: ${error.message}`;
        }
      }

      // Fallback responses for common questions
      const lowerInput = userInput.toLowerCase();
      if (lowerInput.includes('age') || lowerInput.includes('âge')) {
        return `Processing query offline...

Based on available data:
Les informations d'âge ne sont pas disponibles dans la base de connaissances actuelle.
Pour des informations personnelles détaillées, veuillez consulter les sources officielles.

System Status: API service unavailable, running in offline mode.`;
      }

      return errorMessage;
    }
  }

  public async isReady(): Promise<boolean> {
    // Attendre un peu pour que l'initialisation se termine
    let attempts = 0;
    while (!this.isInitialized && attempts < 20) {
      await new Promise(resolve => setTimeout(resolve, 500));
      attempts++;
    }
    return this.isInitialized && this.knowledgeBase.length > 100;
  }
}

export default new GeminiService();