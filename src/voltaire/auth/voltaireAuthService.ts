/*---------------------------------------------------------------------------------------------
 *  Copyright (c) VoltAIre Contributors. All rights reserved.
 *  Licensed under the MIT License.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { Event, Emitter } from '../../util/vs/base/common/event';
import { Disposable } from '../../util/vs/base/common/lifecycle';

/**
 * VoltAIre Authentication Service
 * Replaces GitHub OAuth with local configuration-based authentication
 * No external authentication required - uses API keys from settings
 */
export class VoltaireAuthService extends Disposable {
	private readonly _onDidAuthenticationChange = this._register(new Emitter<void>());
	readonly onDidAuthenticationChange: Event<void> = this._onDidAuthenticationChange.event;

	private readonly _onDidAccessTokenChange = this._register(new Emitter<void>());
	readonly onDidAccessTokenChange: Event<void> = this._onDidAccessTokenChange.event;

	readonly isMinimalMode: boolean = false;

	constructor() {
		super();

		// Listen for configuration changes
		this._register(
			vscode.workspace.onDidChangeConfiguration(e => {
				if (
					e.affectsConfiguration('voltaire.provider') ||
					e.affectsConfiguration('voltaire.vllm.apiKey') ||
					e.affectsConfiguration('voltaire.claude.apiKey')
				) {
					this._onDidAuthenticationChange.fire();
					this._onDidAccessTokenChange.fire();
				}
			})
		);
	}

	/**
	 * Check if there is currently any session available
	 * For VoltAIre, this checks if the selected provider is configured
	 */
	get anyGitHubSession(): vscode.AuthenticationSession | undefined {
		return this.createMockSession();
	}

	/**
	 * Returns a mock session for compatibility
	 * VoltAIre doesn't use GitHub sessions
	 */
	async getAnyGitHubSession(
		options?: vscode.AuthenticationGetSessionOptions
	): Promise<vscode.AuthenticationSession | undefined> {
		return this.createMockSession();
	}

	/**
	 * Permissive session (not used in VoltAIre)
	 */
	get permissiveGitHubSession(): vscode.AuthenticationSession | undefined {
		return this.createMockSession();
	}

	/**
	 * Get permissive GitHub session (not used in VoltAIre)
	 */
	async getPermissiveGitHubSession(
		options: vscode.AuthenticationGetSessionOptions
	): Promise<vscode.AuthenticationSession | undefined> {
		return this.createMockSession();
	}

	/**
	 * Get current access token for the selected provider
	 */
	getCurrentAccessToken(): string | undefined {
		const config = vscode.workspace.getConfiguration('voltaire');
		const provider = config.get<string>('provider', 'vllm');

		if (provider === 'vllm') {
			return config.get<string>('vllm.apiKey') || 'vllm-local';
		} else if (provider === 'claude') {
			return config.get<string>('claude.apiKey');
		}

		return undefined;
	}

	/**
	 * Check if the current provider is properly configured
	 */
	isAuthenticated(): boolean {
		const config = vscode.workspace.getConfiguration('voltaire');
		const provider = config.get<string>('provider', 'vllm');

		if (provider === 'vllm') {
			const endpoint = config.get<string>('vllm.endpoint');
			return !!endpoint;
		} else if (provider === 'claude') {
			const apiKey = config.get<string>('claude.apiKey');
			return !!apiKey;
		}

		return false;
	}

	/**
	 * Create a mock authentication session for compatibility with Copilot code
	 */
	private createMockSession(): vscode.AuthenticationSession | undefined {
		if (!this.isAuthenticated()) {
			return undefined;
		}

		const config = vscode.workspace.getConfiguration('voltaire');
		const provider = config.get<string>('provider', 'vllm');
		const token = this.getCurrentAccessToken() || '';

		return {
			id: 'voltaire-session',
			accessToken: token,
			account: {
				id: 'voltaire-user',
				label: `VoltAIre (${provider})`,
			},
			scopes: ['voltaire'],
		};
	}

	/**
	 * Get provider information
	 */
	getProviderInfo(): { provider: string; endpoint?: string; configured: boolean } {
		const config = vscode.workspace.getConfiguration('voltaire');
		const provider = config.get<string>('provider', 'vllm');

		if (provider === 'vllm') {
			const endpoint = config.get<string>('vllm.endpoint');
			return {
				provider: 'vllm',
				endpoint,
				configured: !!endpoint,
			};
		} else if (provider === 'claude') {
			const apiKey = config.get<string>('claude.apiKey');
			return {
				provider: 'claude',
				endpoint: 'https://api.anthropic.com',
				configured: !!apiKey,
			};
		}

		return {
			provider: 'unknown',
			configured: false,
		};
	}

	/**
	 * Sign out (clears configuration)
	 */
	async signOut(): Promise<void> {
		const config = vscode.workspace.getConfiguration('voltaire');
		const provider = config.get<string>('provider', 'vllm');

		if (provider === 'vllm') {
			await config.update('vllm.apiKey', undefined, vscode.ConfigurationTarget.Global);
		} else if (provider === 'claude') {
			await config.update('claude.apiKey', undefined, vscode.ConfigurationTarget.Global);
		}

		this._onDidAuthenticationChange.fire();
	}
}
