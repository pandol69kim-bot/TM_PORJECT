import OpenAI from 'openai';
import { config } from './index';

export const openai = new OpenAI({
  apiKey: config.openai.apiKey,
});

export const DEFAULT_MODEL = config.openai.model;
export const MAX_COMPLETION_TOKENS = config.openai.maxCompletionTokens;
