/*---------------------------------------------------------------------------------------------
 *  Copyright (c) VoltAIre Contributors. All rights reserved.
 *  Licensed under the MIT License.
 *--------------------------------------------------------------------------------------------*/

import type { CancellationToken } from 'vscode';
import { IChatMLFetcher, IFetchMLOptions } from '../../platform/chat/common/chatMLFetcher';
import { ChatResponse, ChatResponses, ChatFetchResponseType } from '../../platform/chat/common/commonTypes';
import { getProviderManager } from '../providers/manager';
import { Message } from '../providers/base';
import { getNetworkGuard } from '../security/networkGuard';
import { Emitter } from '../../util/vs/base/common/event';

/**
 * VoltAIre ChatML Fetcher
 * Replaces GitHub Copilot API calls with configurable provider calls
 * Routes requests through vLLM or Claude based on configuration
 */
export class VoltaireChatMLFetcher implements IChatMLFetcher {
	readonly _serviceBrand: undefined;

	private readonly providerManager = getProviderManager();
	private readonly networkGuard = getNetworkGuard();

	private readonly _onDidMakeChatMLRequest = new Emitter<{ readonly model: string; readonly source?: any; readonly tokenCount?: number }>();
	readonly onDidMakeChatMLRequest = this._onDidMakeChatMLRequest.event;

	/**
	 * Fetch single chat completion from configured provider
	 */
	async fetchOne(options: IFetchMLOptions, token: CancellationToken): Promise<ChatResponse> {
		try {
			// Get current provider
			const provider = this.providerManager.getCurrentProvider();

			// Convert request format
			const messages: Message[] = this.convertMessages(options.body.messages || []);

			// Validate network request (in government mode)
			const endpoint = this.getProviderEndpoint(provider.name);
			if (endpoint) {
				this.networkGuard.validateRequest(endpoint);
			}

			// Emit request event
			this._onDidMakeChatMLRequest.fire({
				model: options.body.model || 'unknown',
				tokenCount: this.estimateTokenCount(messages),
			});

			// Create abort signal from cancellation token
			const abortController = new AbortController();
			if (token) {
				token.onCancellationRequested(() => abortController.abort());
			}

			// Non-streaming response
			const response = await provider.chat(messages, {
				model: options.body.model,
				temperature: options.body.temperature,
				maxTokens: options.body.max_tokens,
				signal: abortController.signal,
			});

			// Return success response
			return {
				type: ChatFetchResponseType.Success,
				value: response,
				requestId: this.generateRequestId(),
				serverRequestId: undefined,
				usage: undefined,
				resolvedModel: options.body.model || 'unknown',
			};
		} catch (error: any) {
			console.error('[VoltaireChatMLFetcher] Error:', error);

			// Return error response
			return {
				type: ChatFetchResponseType.Failed,
				error: error.message || 'Unknown error',
				reason: error.name || 'ProviderError',
				requestId: this.generateRequestId(),
				serverRequestId: undefined,
			};
		}
	}

	/**
	 * Fetch multiple chat completions (not implemented for VoltAIre)
	 */
	async fetchMany(options: IFetchMLOptions, token: CancellationToken): Promise<ChatResponses> {
		// VoltAIre doesn't support multiple completions in single request
		// Fall back to single fetch
		const result = await this.fetchOne(options, token);

		if (result.type === ChatFetchResponseType.Success) {
			return {
				type: ChatFetchResponseType.Success,
				value: [result.value],
				requestId: result.requestId,
				serverRequestId: result.serverRequestId,
				usage: result.usage,
				resolvedModel: result.resolvedModel,
			};
		}

		return result as any;
	}

	/**Get provider endpoint for validation
	 */
	private getProviderEndpoint(providerName: string): string | undefined {
		if (providerName === 'vllm') {
			const config = (global as any).voltaireConfig;
			return config?.vllm?.endpoint;
		} else if (providerName === 'claude') {
			return 'https://api.anthropic.com/v1/messages';
		}
		return undefined;
	}

	/**
	 * Estimate token count for messages
	 */
	private estimateTokenCount(messages: Message[]): number {
		// Simple estimation: ~4 characters per token
		const totalChars = messages.reduce((sum, msg) => sum + msg.content.length, 0);
		return Math.ceil(totalChars / 4);
	}

	/**
	 * Generate unique request ID
	 */
	private generateRequestId(): string {
		return `voltaire-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
		});
}

	/**
	 * Convert request messages to provider format
	 */
	private convertMessages(requestMessages: any[]): Message[] {
	return requestMessages.map((msg: any) => ({
		role: msg.role as 'user' | 'assistant' | 'system',
		content: typeof msg.content === 'string' ? msg.content : JSON.stringify(msg.content),
	}));
}

	/**
	 * Get available models (mock for compatibility)
	 */
	async getModels(): Promise < any[] > {
	const provider = this.providerManager.getCurrentProviderName();

	if(provider === 'vllm') {
	return [
		{
			id: 'mistral-small-24b',
			name: 'Mistral Small 24B',
			provider: 'vllm',
		},
	];
} else if (provider === 'claude') {
	return [
		{
			if(!requestMessages || !Array.isArray(requestMessages)) {
			return [];
		}

		return requestMessages.map((msg: any) => ({
			role: msg.role as 'user' | 'assistant' | 'system',
			content: typeof msg.content === 'string' ? msg.content : JSON.stringify(msg.content),
		}))