/*---------------------------------------------------------------------------------------------
 *  Copyright (c) VoltAIre Contributors. All rights reserved.
 *  Licensed under the MIT License.
 *--------------------------------------------------------------------------------------------*/

export interface Message {
	role: 'user' | 'assistant' | 'system';
	content: string;
}

export interface StreamChunk {
	content: string;
	done: boolean;
}

/**
 * Base interface for all AI providers in VoltAIre
 * Supports vLLM (internal/government), Claude (personal), and future providers
 */
export interface IVoltaireProvider {
	/**
	 * Provider name (e.g., 'vllm', 'claude', 'openai')
	 */
	readonly name: string;

	/**
	 * Check if the provider is properly configured
	 */
	isConfigured(): boolean;

	/**
	 * Send a chat request (non-streaming)
	 */
	chat(messages: Message[], options?: ChatOptions): Promise<string>;

	/**
	 * Send a chat request with streaming response
	 */
	chatStream(messages: Message[], options?: ChatOptions): AsyncIterable<StreamChunk>;
}

export interface ChatOptions {
	model?: string;
	temperature?: number;
	maxTokens?: number;
	topP?: number;
	stream?: boolean;
	signal?: AbortSignal;
}

export class ProviderError extends Error {
	constructor(
		message: string,
		public readonly provider: string,
		public readonly code?: string,
		public readonly statusCode?: number
	) {
		super(message);
		this.name = 'ProviderError';
	}
}

export class ProviderConfigurationError extends ProviderError {
	constructor(provider: string, message: string) {
		super(message, provider, 'CONFIGURATION_ERROR');
		this.name = 'ProviderConfigurationError';
	}
}

export class ProviderNetworkError extends ProviderError {
	constructor(provider: string, message: string, statusCode?: number) {
		super(message, provider, 'NETWORK_ERROR', statusCode);
		this.name = 'ProviderNetworkError';
	}
}
