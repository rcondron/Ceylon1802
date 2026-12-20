import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';

/**
 * Thin provider layer: one text-or-JSON completion call for either Anthropic (Claude) or OpenAI.
 * API keys are passed in per call and are never logged or echoed back in errors.
 */

export type Provider = 'anthropic' | 'openai';
export type Effort = 'low' | 'medium' | 'high';

export interface AiRequest {
  provider: Provider;
  apiKey: string;
  /** OpenAI-compatible endpoint, e.g. https://api.mordiem.com/v1; empty for OpenAI itself. */
  baseUrl?: string;
  model: string;
  /** Stable instructions shared by every call of this kind (cached where the provider supports it). */
  system: string;
  /** Instructions specific to this call (an NPC's persona, the current state of the world). */
  context?: string;
  messages: { role: 'user' | 'assistant'; content: string }[];
  maxTokens: number;
  effort: Effort;
  /** When set, the reply must be JSON matching this schema. */
  schema?: Record<string, unknown>;
  schemaName?: string;
  timeoutMs?: number;
}

export interface AiResult {
  ok: boolean;
  text: string;
  /** The model declined to answer. */
  refused?: boolean;
  /** Short, safe description of what went wrong (never contains the key). */
  error?: string;
  inputTokens: number;
  outputTokens: number;
  /** The model that actually produced the reply. */
  model?: string;
}

export const DEFAULT_ANTHROPIC_MODEL = 'claude-opus-5-5';

const FALLBACK_BETA = 'server-side-fallback-2026-07-01';

/** Models whose safety classifiers can decline a request and which support server-side fallback. */
function supportsFallbacks(model: string): boolean {
  return /^claude-(fable-5|mythos-5|opus-5|sonnet-5-5)/.test(model);
}
/** Older models reject the effort parameter. */
function supportsEffort(model: string): boolean {
  return !/^claude-3|haiku-4-5|sonnet-4-5|opus-4-1|opus-4-0|sonnet-4-0/.test(model);
}

function fail(error: string): AiResult {
  return { ok: false, text: '', error, inputTokens: 0, outputTokens: 0 };
}

async function callAnthropic(req: AiRequest): Promise<AiResult> {
  const client = new Anthropic({ apiKey: req.apiKey, maxRetries: 1, timeout: req.timeoutMs ?? 60000 });
  const system: Anthropic.Beta.BetaTextBlockParam[] = [
    { type: 'text', text: req.system, cache_control: { type: 'ephemeral' } },
  ];
  if (req.context) system.push({ type: 'text', text: req.context });
  const outputConfig: Anthropic.Beta.BetaOutputConfig = {};
  if (supportsEffort(req.model)) outputConfig.effort = req.effort;
  if (req.schema) outputConfig.format = { type: 'json_schema', schema: req.schema };
  const useFallbacks = supportsFallbacks(req.model);
  try {
    // Thinking is left at the model's default (adaptive on current models); depth is set by effort.
    const response = await client.beta.messages.create({
      model: req.model,
      max_tokens: req.maxTokens,
      system,
      messages: req.messages,
      output_config: outputConfig,
      // If the model's safety classifiers decline a request, let the API retry it on the
      // recommended substitute model inside the same call rather than returning the refusal.
      ...(useFallbacks ? { betas: [FALLBACK_BETA], fallbacks: 'default' as const } : {}),
    });
    const usage = { inputTokens: response.usage.input_tokens + (response.usage.cache_read_input_tokens ?? 0) + (response.usage.cache_creation_input_tokens ?? 0), outputTokens: response.usage.output_tokens };
    if (response.stop_reason === 'refusal') return { ok: false, text: '', refused: true, error: 'The model declined this request.', ...usage, model: response.model };
    let text = '';
    for (const block of response.content) if (block.type === 'text') text += block.text;
    if (response.stop_reason === 'max_tokens') return { ok: false, text, error: 'The reply was cut off (token limit).', ...usage, model: response.model };
    if (!text.trim()) return { ok: false, text: '', error: 'The model returned no text.', ...usage, model: response.model };
    return { ok: true, text, ...usage, model: response.model };
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) return fail('The Anthropic API key was rejected. Check the key in the admin console.');
    if (error instanceof Anthropic.PermissionDeniedError) return fail('This Anthropic key is not permitted to use that model.');
    if (error instanceof Anthropic.NotFoundError) return fail(`Anthropic does not recognise the model "${req.model}".`);
    if (error instanceof Anthropic.RateLimitError) return fail('Anthropic rate limit reached. Try again shortly.');
    if (error instanceof Anthropic.BadRequestError) return fail(`Anthropic rejected the request: ${safeMessage(error.message, req.apiKey)}`);
    if (error instanceof Anthropic.APIConnectionError) return fail('Could not reach the Anthropic API.');
    if (error instanceof Anthropic.APIError) return fail(`Anthropic API error (${error.status ?? 'unknown'}).`);
    return fail('Unexpected error calling Anthropic.');
  }
}

async function callOpenAI(req: AiRequest): Promise<AiResult> {
  const client = new OpenAI({ apiKey: req.apiKey, baseURL: req.baseUrl?.trim() || undefined, maxRetries: 1, timeout: req.timeoutMs ?? 60000 });
  const system = req.context ? `${req.system}\n\n${req.context}` : req.system;
  try {
    const completion = await client.chat.completions.create({
      model: req.model,
      messages: [{ role: 'system', content: system }, ...req.messages],
      max_completion_tokens: req.maxTokens,
      ...(req.schema ? { response_format: { type: 'json_schema' as const, json_schema: { name: req.schemaName ?? 'reply', schema: req.schema, strict: true } } } : {}),
    });
    const choice = completion.choices[0];
    const usage = { inputTokens: completion.usage?.prompt_tokens ?? 0, outputTokens: completion.usage?.completion_tokens ?? 0 };
    if (!choice) return { ok: false, text: '', error: 'The model returned nothing.', ...usage };
    if (choice.message.refusal || choice.finish_reason === 'content_filter') return { ok: false, text: '', refused: true, error: 'The model declined this request.', ...usage, model: completion.model };
    const text = choice.message.content ?? '';
    if (choice.finish_reason === 'length') return { ok: false, text, error: 'The reply was cut off (token limit).', ...usage, model: completion.model };
    if (!text.trim()) return { ok: false, text: '', error: 'The model returned no text.', ...usage, model: completion.model };
    return { ok: true, text, ...usage, model: completion.model };
  } catch (error) {
    if (error instanceof OpenAI.AuthenticationError) return fail('The OpenAI API key was rejected. Check the key in the admin console.');
    if (error instanceof OpenAI.PermissionDeniedError) return fail('This OpenAI key is not permitted to use that model.');
    if (error instanceof OpenAI.NotFoundError) return fail(`OpenAI does not recognise the model "${req.model}".`);
    if (error instanceof OpenAI.RateLimitError) return fail('OpenAI rate limit or quota reached. Try again shortly.');
    if (error instanceof OpenAI.BadRequestError) {
      // Some OpenAI-compatible services do not know response_format json_schema; ask for plain JSON instead.
      if (req.schema && /response_format|json_schema/i.test(error.message)) return callOpenAIPlainJson(req);
      return fail(`OpenAI rejected the request: ${safeMessage(error.message, req.apiKey)}`);
    }
    if (error instanceof OpenAI.APIConnectionError) return fail('Could not reach the OpenAI API.');
    if (error instanceof OpenAI.APIError) return fail(`OpenAI API error (${error.status ?? 'unknown'}).`);
    return fail('Unexpected error calling OpenAI.');
  }
}

/** The same call with the schema folded into the instructions, for endpoints without structured output. */
async function callOpenAIPlainJson(req: AiRequest): Promise<AiResult> {
  const client = new OpenAI({ apiKey: req.apiKey, baseURL: req.baseUrl?.trim() || undefined, maxRetries: 1, timeout: req.timeoutMs ?? 60000 });
  const system = `${req.system}${req.context ? `\n\n${req.context}` : ''}\n\nReply with nothing but one JSON object matching this JSON schema:\n${JSON.stringify(req.schema)}`;
  try {
    const completion = await client.chat.completions.create({
      model: req.model,
      messages: [{ role: 'system', content: system }, ...req.messages],
      max_completion_tokens: req.maxTokens,
    });
    const choice = completion.choices[0];
    const usage = { inputTokens: completion.usage?.prompt_tokens ?? 0, outputTokens: completion.usage?.completion_tokens ?? 0 };
    const text = (choice?.message.content ?? '').replace(/^```(?:json)?\s*|\s*```$/g, '');
    if (!text.trim()) return { ok: false, text: '', error: 'The model returned no text.', ...usage, model: completion.model };
    return { ok: true, text, ...usage, model: completion.model };
  } catch (error) {
    if (error instanceof OpenAI.APIError) return fail(`The AI service rejected the request (${error.status ?? 'unknown'}).`);
    return fail('Unexpected error calling the AI service.');
  }
}

/** Trim a provider error message and make sure it cannot leak the key. */
function safeMessage(message: string, apiKey: string): string {
  return message.split(apiKey).join('[key]').replace(/\s+/g, ' ').slice(0, 240);
}

export function complete(req: AiRequest): Promise<AiResult> {
  return req.provider === 'anthropic' ? callAnthropic(req) : callOpenAI(req);
}

const NOT_CHAT = /embed|whisper|tts|audio|image|dall-e|moderation|realtime|transcri|sora|search|similarity|speech|davinci|babbage/i;

/** Model ids the key can use, for the admin console's model picker. */
export async function listModels(provider: Provider, apiKey: string, baseUrl?: string): Promise<{ models: string[]; error?: string }> {
  const models: string[] = [];
  try {
    if (provider === 'anthropic') {
      const client = new Anthropic({ apiKey, maxRetries: 1, timeout: 20000 });
      for await (const m of client.models.list()) { models.push(m.id); if (models.length >= 200) break; }
    } else {
      const client = new OpenAI({ apiKey, baseURL: baseUrl?.trim() || undefined, maxRetries: 1, timeout: 20000 });
      for await (const m of client.models.list()) { if (!NOT_CHAT.test(m.id)) models.push(m.id); if (models.length >= 400) break; }
      models.sort();
    }
    return { models };
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError || error instanceof OpenAI.AuthenticationError) return { models, error: 'The API key was rejected.' };
    if (error instanceof Anthropic.APIConnectionError || error instanceof OpenAI.APIConnectionError) return { models, error: 'Could not reach the provider.' };
    return { models, error: 'Could not list models for this key.' };
  }
}
