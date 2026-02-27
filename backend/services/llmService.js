// backend/services/llmService.js
const axios = require('axios');

const OLLAMA_API_URL = 'http://localhost:11434/api/generate';
const MODEL_NAME = 'llama3';

const generateText = async (prompt) => {
  try {
    const response = await axios.post(OLLAMA_API_URL, {
      model: MODEL_NAME,
      prompt: prompt,
      stream: false,
      options: {
        temperature: 0.7,
      },
    });
    return response.data.response;
  } catch (error) {
    console.error("Error calling Ollama API:", error.response?.data || error.message);
    throw new Error('Failed to connect to Ollama server.');
  }
};

exports.summarizeTextLLM = async (text) => {
  const prompt = `You are an expert summarizer. Summarize the following text: ${text}`;
  const rawOutput = await generateText(prompt);
  return rawOutput.replace(prompt, '').trim(); // Clean up the output
};

exports.generateQuestionsLLM = async (text) => {
  const prompt = `You are a teacher. Generate 5 questions with answers and explanations based on this text. Format as JSON: ${text}`;
  const rawOutput = await generateText(prompt);
  try {
    return JSON.parse(rawOutput);
  } catch (e) {
    console.error("Failed to parse JSON from Ollama:", rawOutput);
    throw new Error('LLM output was not valid JSON.');
  }
};
