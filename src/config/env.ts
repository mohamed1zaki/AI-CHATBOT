// Configuration des variables d'environnement
export const config = {
  geminiApiKey: import.meta.env.VITE_GEMINI_API_KEY,
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
};

// Fonction pour vérifier la configuration
export const validateConfig = () => {
  console.log('=== Configuration Check ===');
  console.log('Environment:', config.isDevelopment ? 'Development' : 'Production');
  console.log('Gemini API Key exists:', !!config.geminiApiKey);
  console.log('Gemini API Key length:', config.geminiApiKey?.length || 0);
  console.log('All env vars:', Object.keys(import.meta.env));
  
  if (!config.geminiApiKey) {
    console.error('❌ VITE_GEMINI_API_KEY is missing!');
    console.log('Make sure you have a .env.local file in your project root with:');
    console.log('VITE_GEMINI_API_KEY=your_api_key_here');
    return false;
  }
  
  if (config.geminiApiKey.length < 30) {
    console.warn('⚠️  API Key seems too short, please verify');
    return false;
  }
  
  console.log('✅ Configuration looks good!');
  return true;
};

export default config;