require('dotenv').config();
const express = require('express');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;
const OFFICIAL_EMAIL = process.env.OFFICIAL_EMAIL || 'student@chitkara.edu.in';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

app.use(express.json());

// Utility Functions
function generateFibonacci(n) {
  if (!Number.isInteger(n) || n < 0) {
    throw new Error('Input must be a non-negative integer');
  }
  if (n === 0) return [];
  if (n === 1) return [0];
  
  const fib = [0, 1];
  for (let i = 2; i < n; i++) {
    fib.push(fib[i - 1] + fib[i - 2]);
  }
  return fib.slice(0, n);
}

function isPrime(num) {
  if (num < 2) return false;
  if (num === 2) return true;
  if (num % 2 === 0) return false;
  for (let i = 3; i <= Math.sqrt(num); i += 2) {
    if (num % i === 0) return false;
  }
  return true;
}

function filterPrimes(arr) {
  if (!Array.isArray(arr)) {
    throw new Error('Input must be an array');
  }
  if (arr.length === 0) {
    throw new Error('Array cannot be empty');
  }
  if (!arr.every(num => Number.isInteger(num))) {
    throw new Error('All elements must be integers');
  }
  return arr.filter(isPrime);
}

function calculateGCD(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    const temp = b;
    b = a % b;
    a = temp;
  }
  return a;
}

function calculateHCF(arr) {
  if (!Array.isArray(arr)) {
    throw new Error('Input must be an array');
  }
  if (arr.length === 0) {
    throw new Error('Array cannot be empty');
  }
  if (!arr.every(num => Number.isInteger(num) && num > 0)) {
    throw new Error('All elements must be positive integers');
  }
  return arr.reduce((acc, num) => calculateGCD(acc, num));
}

function calculateLCM(arr) {
  if (!Array.isArray(arr)) {
    throw new Error('Input must be an array');
  }
  if (arr.length === 0) {
    throw new Error('Array cannot be empty');
  }
  if (!arr.every(num => Number.isInteger(num) && num > 0)) {
    throw new Error('All elements must be positive integers');
  }
  
  const lcm = (a, b) => Math.abs(a * b) / calculateGCD(a, b);
  return arr.reduce((acc, num) => lcm(acc, num));
}

async function getAIResponse(question) {
  if (!question || typeof question !== 'string' || question.trim() === '') {
    throw new Error('Question must be a non-empty string');
  }
  
  if (!GEMINI_API_KEY) {
    throw new Error('AI API key not configured');
  }

  try {
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        contents: [{
          parts: [{
            text: `Answer the following question with a single word or very short phrase (maximum 2-3 words): ${question}`
          }]
        }]
      },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 10000
      }
    );

    const aiText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!aiText) {
      throw new Error('Invalid AI response');
    }
    
    // Extract single word or short phrase
    return aiText.trim().split(/\s+/).slice(0, 3).join(' ');
  } catch (error) {
    if (error.response?.status === 429) {
      throw new Error('AI service rate limit exceeded');
    }
    if (error.code === 'ECONNABORTED') {
      throw new Error('AI service timeout');
    }
    throw new Error('AI service unavailable');
  }
}

// POST /bfhl endpoint
app.post('/bfhl', async (req, res) => {
  try {
    const body = req.body;
    
    // Validate request body exists
    if (!body || Object.keys(body).length === 0) {
      return res.status(400).json({
        is_success: false,
        error: 'Request body is required'
      });
    }

    // Check for exactly one key
    const keys = Object.keys(body);
    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        error: 'Request must contain exactly one operation key'
      });
    }

    const operation = keys[0];
    const input = body[operation];
    let data;

    switch (operation) {
      case 'fibonacci':
        data = generateFibonacci(input);
        break;

      case 'prime':
        data = filterPrimes(input);
        break;

      case 'lcm':
        data = calculateLCM(input);
        break;

      case 'hcf':
        data = calculateHCF(input);
        break;

      case 'AI':
        data = await getAIResponse(input);
        break;

      default:
        return res.status(400).json({
          is_success: false,
          error: `Invalid operation: ${operation}. Allowed: fibonacci, prime, lcm, hcf, AI`
        });
    }

    res.status(200).json({
      is_success: true,
      official_email: OFFICIAL_EMAIL,
      data: data
    });

  } catch (error) {
    console.error('Error:', error.message);
    
    // Determine appropriate status code
    let statusCode = 500;
    if (error.message.includes('must be') || 
        error.message.includes('cannot be empty') ||
        error.message.includes('Invalid') ||
        error.message.includes('not configured')) {
      statusCode = 400;
    } else if (error.message.includes('unavailable') || 
               error.message.includes('timeout') ||
               error.message.includes('rate limit')) {
      statusCode = 503;
    }

    res.status(statusCode).json({
      is_success: false,
      error: error.message
    });
  }
});

// GET /health endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: OFFICIAL_EMAIL
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    is_success: false,
    error: 'Endpoint not found'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    is_success: false,
    error: 'Internal server error'
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Official Email: ${OFFICIAL_EMAIL}`);
  console.log(`Gemini API configured: ${!!GEMINI_API_KEY}`);
});
