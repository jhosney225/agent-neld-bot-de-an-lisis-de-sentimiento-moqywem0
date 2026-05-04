```javascript
// Sentiment Analysis Bot - index.js
// Bot para análisis de sentimiento de texto usando Node.js

const readline = require('readline');

// Diccionario de palabras positivas y negativas
const sentimentDictionary = {
  positive: [
    'excelente', 'maravilloso', 'fantástico', 'increíble', 'hermoso', 'bueno',
    'genial', 'perfecto', 'amor', 'feliz', 'alegre', 'brillante', 'asombroso',
    'magnífico', 'espléndido', 'adorable', 'lindo', 'positivo', 'buen', 'bien',
    'awesome', 'great', 'wonderful', 'perfect', 'amazing', 'beautiful', 'excellent',
    'fantastic', 'happy', 'glad', 'love', 'super', 'brilliant', 'wonderful'
  ],
  negative: [
    'terrible', 'horrible', 'malo', 'horribile', 'peor', 'odio', 'triste',
    'deprimido', 'furioso', 'enojado', 'desagradable', 'desastroso', 'patético',
    'ridículo', 'vergonzoso', 'asqueroso', 'repugnante', 'abominable', 'detestable',
    'awful', 'bad', 'terrible', 'horrible', 'hate', 'sad', 'angry', 'disgusting',
    'ugly', 'worst', 'pathetic', 'poor', 'disappointing', 'boring', 'stupid'
  ],
  intensifiers: {
    'muy': 1.5,
    'extremadamente': 2.0,
    'súper': 1.5,
    'realmente': 1.3,
    'absolutamente': 1.8,
    'completamente': 1.5,
    'terriblemente': 1.5,
    'incredibly': 1.8,
    'extremely': 1.5,
    'really': 1.3,
    'very': 1.3
  },
  negators: ['no', 'nunca', 'jamás', 'ni', 'neither', 'not', 'never']
};

// Función para preprocesar el texto
function preprocessText(text) {
  return text.toLowerCase().trim();
}

// Función para tokenizar el texto
function tokenizeText(text) {
  return text.split(/\s+/);
}

// Función para calcular el sentimiento
function calculateSentiment(text) {
  const processedText = preprocessText(text);
  const tokens = tokenizeText(processedText);
  
  let sentimentScore = 0;
  let wordCount = 0;
  let foundWords = [];
  let intensifierMultiplier = 1;
  let previousWasNegator = false;

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i].replace(/[.,!?;:]/g, '');
    
    // Verificar si es un intensificador
    if (sentimentDictionary.intensifiers[token]) {
      intensifierMultiplier = sentimentDictionary.intensifiers[token];
      continue;
    }
    
    // Verificar si es un negador
    if (sentimentDictionary.negators.includes(token)) {
      previousWasNegator = true;
      continue;
    }
    
    // Verificar palabras positivas
    if (sentimentDictionary.positive.includes(token)) {
      let score = 1.0;
      if (previousWasNegator) {
        score = -0.5;
        previousWasNegator = false;
      } else {
        score = score * intensifierMultiplier;
      }
      sentimentScore += score;
      foundWords.push({ word: token, score: score, type: 'positive' });
      wordCount++;
      intensifierMultiplier = 1;
      continue;
    }
    
    // Verificar palabras negativas
    if (sentimentDictionary.negative.includes(token)) {
      let score = -1.0;
      if (previousWasNegator) {
        score = 0.5;
        previousWasNegator = false;
      } else {
        score = score * intensifierMultiplier;
      }
      sentimentScore += score;
      foundWords.push({ word: token, score: score, type: 'negative' });
      wordCount++;
      intensifierMultiplier = 1;
      continue;
    }
    
    previousWasNegator = false;
    intensifierMultiplier = 1;
  }
  
  return {
    score: wordCount > 0 ? sentimentScore / wordCount : 0,
    normalizedScore: wordCount > 0 ? Math.max(-1, Math.min(1, sentimentScore / wordCount)) : 0,
    wordCount: wordCount,
    foundWords: foundWords,
    totalTokens: tokens.length
  };
}

// Función para clasificar el sentimiento
function classifySentiment(score) {
  if (score >= 0.5) {
    return 'POSITIVO 😊';
  } else if (score >= 0.1) {
    return 'LIGERAMENTE POSITIVO 🙂';
  } else if (score > -0.1) {
    return 'NEUTRAL 😐';
  } else if (score >= -0.5) {
    return 'LIGERAMENTE NEGATIVO 😕';
  } else {
    return 'NEGATIVO 😞';
  }
}

// Función para visualizar el resultado
function displayResult(text, analysis) {
  console.log('\n' + '='.repeat(60));
  console.log('📊 ANÁLISIS DE SENTIMIENTO');
  console.