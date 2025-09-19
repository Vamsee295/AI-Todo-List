import { Configuration, OpenAIApi } from 'openai';

const configuration = new Configuration({
  apiKey: 'your-openai-api-key',
});

export const openai = new OpenAIApi(configuration); 