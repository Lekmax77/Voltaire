/*---------------------------------------------------------------------------------------------
 *  Copyright (c) VoltAIre Contributors. All rights reserved.
 *  Licensed under the MIT License.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { IVoltaireProvider, ProviderConfigurationError } from './base';
import { VllmProvider } from './vllm';
import { ClaudeProvider } from './claude';

export type ProviderType = 'vllm' | 'claude';

export interface ProviderConfig {
	provider: ProviderType;
	vllm?: {
		endpoint: string;
		apiKey?: string;
		model?: string;
	};
	claude?: {
		apiKey: string;
		model?: string;
	};
}

/**
 * Manages AI providers for VoltAIre
 * Handles configuration, initialization, and provider selection
 */
export class ProviderManager {
	private providers = new Map<ProviderType, IVoltaireProvider>();
	private currentProvider: ProviderType = 'vllm';

	constructor() {
		this.loadConfiguration();
	}

	/**
	 * Load provider configuration from VS Code settings
	 */
	private loadConfiguration(): void {
		const config = vscode.workspace.getConfiguration('voltaire');

		// Get current provider
		this.currentProvider = config.get<ProviderType>('provider', 'vllm');

		// Initialize vLLM provider
		const vllmEndpoint = config.get<string>('vllm.endpoint', 'http://localhost:8080');
		const vllmApiKey = config.get<string>('vllm.apiKey');
		const vllmModel = config.get<string>('vllm.model', 'mistral-small-24b');

		if (vllmEndpoint) {
			try {
				const vllmProvider = new VllmProvider(vllmEndpoint, vllmApiKey, vllmModel);
				this.providers.set('vllm', vllmProvider);
			} catch (error) {
				console.error('Failed to initialize vLLM provider:', error);
			}
		}

		// Initialize Claude provider
		const claudeApiKey = config.get<string>('claude.apiKey');
		const claudeModel = config.get<string>('claude.model', 'claude-opus-4-5-20251101');

		if (claudeApiKey) {
			try {
				const claudeProvider = new ClaudeProvider(claudeApiKey, claudeModel);
				this.providers.set('claude', claudeProvider);
			} catch (error) {
				console.error('Failed to initialize Claude provider:', error);
			}
		}
	}

	/**
	 * Reload configuration (call when settings change)
	 */
	reload(): void {
		this.providers.clear();
		this.loadConfiguration();
	}

	/**
	 * Get the currently active provider
	 */
	getCurrentProvider(): IVoltaireProvider {
		const provider = this.providers.get(this.currentProvider);

		if (!provider) {
			throw new ProviderConfigurationError(
				this.currentProvider,
				`Provider '${this.currentProvider}' is not configured. Please check your settings.`
			);
		}

		if (!provider.isConfigured()) {
			throw new ProviderConfigurationError(
				this.currentProvider,
				`Provider '${this.currentProvider}' is not properly configured.`
			);
		}

		return provider;
	}

	/**
	 * Get a specific provider by name
	 */
	getProvider(name: ProviderType): IVoltaireProvider | undefined {
		return this.providers.get(name);
	}

	/**
	 * Check if a provider is available
	 */
	hasProvider(name: ProviderType): boolean {
		const provider = this.providers.get(name);
		return provider !== undefined && provider.isConfigured();
	}

	/**
	 * Get list of available providers
	 */
	getAvailableProviders(): ProviderType[] {
		return Array.from(this.providers.keys()).filter(name =>
			this.providers.get(name)?.isConfigured() ?? false
		);
	}

	/**
	 * Switch to a different provider
	 */
	async switchProvider(provider: ProviderType): Promise<void> {
		if (!this.hasProvider(provider)) {
			throw new ProviderConfigurationError(
				provider,
				`Provider '${provider}' is not available or not configured.`
			);
		}

		this.currentProvider = provider;

		// Update configuration
		const config = vscode.workspace.getConfiguration('voltaire');
		await config.update('provider', provider, vscode.ConfigurationTarget.Global);
	}

	/**
	 * Get current provider name
	 */
	getCurrentProviderName(): ProviderType {
		return this.currentProvider;
	}
}

// Singleton instance
let _instance: ProviderManager | undefined;

export function getProviderManager(): ProviderManager {
	if (!_instance) {
		_instance = new ProviderManager();
	}
	return _instance;
}

export function resetProviderManager(): void {
	_instance = undefined;
}
