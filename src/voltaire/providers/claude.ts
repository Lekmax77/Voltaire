/*---------------------------------------------------------------------------------------------
 *  Copyright (c) VoltAIre Contributors. All rights reserved.
 *  Licensed under the MIT License.
 *--------------------------------------------------------------------------------------------*/

import { IVoltaireProvider, Message, ChatOptions, StreamChunk, ProviderConfigurationError, ProviderNetworkError } from './base';

/**
 * Claude Provider - For personal use only
 * Uses official Anthropic API
 */
export class ClaudeProvider implements IVoltaireProvider {
	readonly name = 'claude';
	private readonly endpoint = 'https://api.anthropic.com/v1/messages';

	constructor(
		private readonly apiKey: string,
		private readonly defaultModel: string = 'claude-opus-4-5-20251101'
	) {
		if (!apiKey) {
			throw new ProviderConfigurationError('claude', 'API key is required');
		}
	}

	isConfigured(): boolean {
		return !!this.apiKey;
	}

	async chat(messages: Message[], options?: ChatOptions): Promise<string> {
		const model = options?.model || this.defaultModel;

		// Extract system message if present
		const systemMessage = messages.find(m => m.role === 'system');
		const chatMessages = messages.filter(m => m.role !== 'system');

		const body = {
			model,
			messages: chatMessages.map(m => ({ role: m.role, content: m.content })),
			max_tokens: options?.maxTokens ?? 4096,
			temperature: options?.temperature ?? 0.7,
			top_p: options?.topP ?? 1.0,
			stream: false,
			...(systemMessage && { system: systemMessage.content }),
		};

		try {
			const response = await fetch(this.endpoint, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'x-api-key': this.apiKey,
					'anthropic-version': '2023-06-01',
				},
				body: JSON.stringify(body),
				signal: options?.signal,
			});

			if (!response.ok) {
				const error = await response.text();
				throw new ProviderNetworkError(
					'claude',
					`Claude API error: ${response.statusText} - ${error}`,
					response.status
				);
			}

			const data = await response.json();
			return data.content[0]?.text || '';
		} catch (error: any) {
			if (error.name === 'AbortError') {
				throw new ProviderNetworkError('claude', 'Request cancelled');
			}
			if (error instanceof ProviderNetworkError) {
				throw error;
			}
			throw new ProviderNetworkError('claude', `Network error: ${error.message}`);
		}
	}

	async *chatStream(messages: Message[], options?: ChatOptions): AsyncIterable<StreamChunk> {
		const model = options?.model || this.defaultModel;

		// Extract system message if present
		const systemMessage = messages.find(m => m.role === 'system');
		const chatMessages = messages.filter(m => m.role !== 'system');

		const body = {
			model,
			messages: chatMessages.map(m => ({ role: m.role, content: m.content })),
			max_tokens: options?.maxTokens ?? 4096,
			temperature: options?.temperature ?? 0.7,
			top_p: options?.topP ?? 1.0,
			stream: true,
			...(systemMessage && { system: systemMessage.content }),
		};

		try {
			const response = await fetch(this.endpoint, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'x-api-key': this.apiKey,
					'anthropic-version': '2023-06-01',
				},
				body: JSON.stringify(body),
				signal: options?.signal,
			});

			if (!response.ok) {
				const error = await response.text();
				throw new ProviderNetworkError(
					'claude',
					`Claude API error: ${response.statusText} - ${error}`,
					response.status
				);
			}

			if (!response.body) {
				throw new ProviderNetworkError('claude', 'No response body');
			}

			const reader = response.body.getReader();
			const decoder = new TextDecoder();
			let buffer = '';

			while (true) {
				const { done, value } = await reader.read();

				if (done) {
					yield { content: '', done: true };
					break;
				}

				buffer += decoder.decode(value, { stream: true });
				const lines = buffer.split('\n');
				buffer = lines.pop() || '';

				for (const line of lines) {
					if (line.startsWith('data: ')) {
						const data = line.slice(6);

						try {
							const parsed = JSON.parse(data);

							// Handle different event types
							if (parsed.type === 'content_block_delta' && parsed.delta?.text) {
								yield { content: parsed.delta.text, done: false };
							} else if (parsed.type === 'message_stop') {
								yield { content: '', done: true };
								return;
							}
						} catch (e) {
							// Skip invalid JSON
						}
					}
				}
			}
		} catch (error: any) {
			if (error.name === 'AbortError') {
				throw new ProviderNetworkError('claude', 'Request cancelled');
			}
			if (error instanceof ProviderNetworkError) {
				throw error;
			}
			throw new ProviderNetworkError('claude', `Network error: ${error.message}`);
		}
	}
}
