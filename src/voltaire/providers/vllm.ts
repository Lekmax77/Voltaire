/*---------------------------------------------------------------------------------------------
 *  Copyright (c) VoltAIre Contributors. All rights reserved.
 *  Licensed under the MIT License.
 *--------------------------------------------------------------------------------------------*/

import { IVoltaireProvider, Message, ChatOptions, StreamChunk, ProviderConfigurationError, ProviderNetworkError } from './base';

/**
 * vLLM Provider - For internal/government deployment
 * Compatible with OpenAI API format
 */
export class VllmProvider implements IVoltaireProvider {
	readonly name = 'vllm';

	constructor(
		private readonly endpoint: string,
		private readonly apiKey?: string,
		private readonly defaultModel: string = 'mistral-small-24b'
	) {
		if (!endpoint) {
			throw new ProviderConfigurationError('vllm', 'Endpoint URL is required');
		}
	}

	isConfigured(): boolean {
		return !!this.endpoint;
	}

	async chat(messages: Message[], options?: ChatOptions): Promise<string> {
		const model = options?.model || this.defaultModel;
		const endpoint = `${this.endpoint}/v1/chat/completions`;

		const headers: Record<string, string> = {
			'Content-Type': 'application/json',
		};

		if (this.apiKey) {
			headers['Authorization'] = `Bearer ${this.apiKey}`;
		}

		const body = {
			model,
			messages: messages.map(m => ({ role: m.role, content: m.content })),
			temperature: options?.temperature ?? 0.7,
			max_tokens: options?.maxTokens ?? 4096,
			top_p: options?.topP ?? 1.0,
			stream: false,
		};

		try {
			const response = await fetch(endpoint, {
				method: 'POST',
				headers,
				body: JSON.stringify(body),
				signal: options?.signal,
			});

			if (!response.ok) {
				const error = await response.text();
				throw new ProviderNetworkError(
					'vllm',
					`vLLM API error: ${response.statusText} - ${error}`,
					response.status
				);
			}

			const data = await response.json();
			return data.choices[0]?.message?.content || '';
		} catch (error: any) {
			if (error.name === 'AbortError') {
				throw new ProviderNetworkError('vllm', 'Request cancelled');
			}
			if (error instanceof ProviderNetworkError) {
				throw error;
			}
			throw new ProviderNetworkError('vllm', `Network error: ${error.message}`);
		}
	}

	async *chatStream(messages: Message[], options?: ChatOptions): AsyncIterable<StreamChunk> {
		const model = options?.model || this.defaultModel;
		const endpoint = `${this.endpoint}/v1/chat/completions`;

		const headers: Record<string, string> = {
			'Content-Type': 'application/json',
		};

		if (this.apiKey) {
			headers['Authorization'] = `Bearer ${this.apiKey}`;
		}

		const body = {
			model,
			messages: messages.map(m => ({ role: m.role, content: m.content })),
			temperature: options?.temperature ?? 0.7,
			max_tokens: options?.maxTokens ?? 4096,
			top_p: options?.topP ?? 1.0,
			stream: true,
		};

		try {
			const response = await fetch(endpoint, {
				method: 'POST',
				headers,
				body: JSON.stringify(body),
				signal: options?.signal,
			});

			if (!response.ok) {
				const error = await response.text();
				throw new ProviderNetworkError(
					'vllm',
					`vLLM API error: ${response.statusText} - ${error}`,
					response.status
				);
			}

			if (!response.body) {
				throw new ProviderNetworkError('vllm', 'No response body');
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
						if (data === '[DONE]') {
							yield { content: '', done: true };
							return;
						}

						try {
							const parsed = JSON.parse(data);
							const content = parsed.choices[0]?.delta?.content || '';
							if (content) {
								yield { content, done: false };
							}
						} catch (e) {
							// Skip invalid JSON
						}
					}
				}
			}
		} catch (error: any) {
			if (error.name === 'AbortError') {
				throw new ProviderNetworkError('vllm', 'Request cancelled');
			}
			if (error instanceof ProviderNetworkError) {
				throw error;
			}
			throw new ProviderNetworkError('vllm', `Network error: ${error.message}`);
		}
	}
}
