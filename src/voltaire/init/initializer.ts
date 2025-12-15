/*---------------------------------------------------------------------------------------------
 *  Copyright (c) VoltAIre Contributors. All rights reserved.
 *  Licensed under the MIT License.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { getProviderManager, resetProviderManager } from '../providers/manager';
import { getNetworkGuard, installGlobalFetchGuard, resetNetworkGuard } from '../security/networkGuard';

/**
 * VoltAIre Extension Initializer
 * Sets up providers, security, and configuration watchers
 */
export class VoltaireInitializer {
	private static instance: VoltaireInitializer | undefined;
	private disposables: vscode.Disposable[] = [];

	private constructor(private context: vscode.ExtensionContext) {
		this.initialize();
	}

	static init(context: vscode.ExtensionContext): VoltaireInitializer {
		if (!VoltaireInitializer.instance) {
			VoltaireInitializer.instance = new VoltaireInitializer(context);
		}
		return VoltaireInitializer.instance;
	}

	private initialize(): void {
		console.log('[VoltAIre] Initializing...');

		// Initialize provider manager
		const providerManager = getProviderManager();
		console.log('[VoltAIre] Provider Manager initialized');

		// Initialize network guard
		const networkGuard = getNetworkGuard();
		const config = vscode.workspace.getConfiguration('voltaire');
		const securityMode = config.get<string>('securityMode', 'standard');

		console.log(`[VoltAIre] Security Mode: ${securityMode}`);

		// Install global fetch guard if network guard is enabled
		const networkGuardEnabled = config.get<boolean>('networkGuard.enabled', false);
		if (networkGuardEnabled || securityMode === 'government') {
			try {
				installGlobalFetchGuard();
				console.log('[VoltAIre] Global fetch guard installed');
			} catch (error) {
				console.error('[VoltAIre] Failed to install fetch guard:', error);
			}
		}

		// Display status in status bar
		this.createStatusBarItem();

		// Watch for configuration changes
		this.disposables.push(
			vscode.workspace.onDidChangeConfiguration(e => {
				if (
					e.affectsConfiguration('voltaire.provider') ||
					e.affectsConfiguration('voltaire.vllm') ||
					e.affectsConfiguration('voltaire.claude') ||
					e.affectsConfiguration('voltaire.securityMode')
				) {
					console.log('[VoltAIre] Configuration changed, reloading...');
					this.reload();
				}
			})
		);

		// Register commands
		this.registerCommands();

		console.log('[VoltAIre] Initialization complete');
	}

	private createStatusBarItem(): void {
		const statusBar = vscode.window.createStatusBarItem(
			vscode.StatusBarAlignment.Right,
			100
		);

		const updateStatusBar = () => {
			const config = vscode.workspace.getConfiguration('voltaire');
			const provider = config.get<string>('provider', 'vllm');
			const securityMode = config.get<string>('securityMode', 'standard');

			const icon = securityMode === 'government' ? '🔒' : '⚡';
			statusBar.text = `${icon} VoltAIre (${provider})`;
			statusBar.tooltip = `Provider: ${provider}\nSecurity: ${securityMode}`;
			statusBar.command = 'voltaire.showStatus';
			statusBar.show();
		};

		updateStatusBar();
		this.disposables.push(statusBar);

		// Update on config change
		this.disposables.push(
			vscode.workspace.onDidChangeConfiguration(e => {
				if (e.affectsConfiguration('voltaire')) {
					updateStatusBar();
				}
			})
		);
	}

	private registerCommands(): void {
		// Show status command
		this.disposables.push(
			vscode.commands.registerCommand('voltaire.showStatus', async () => {
				const config = vscode.workspace.getConfiguration('voltaire');
				const provider = config.get<string>('provider', 'vllm');
				const securityMode = config.get<string>('securityMode', 'standard');

				let endpoint = '';
				if (provider === 'vllm') {
					endpoint = config.get<string>('vllm.endpoint', 'not configured');
				} else if (provider === 'claude') {
					endpoint = 'https://api.anthropic.com';
				}

				const message = `VoltAIre Status:\n\nProvider: ${provider}\nEndpoint: ${endpoint}\nSecurity Mode: ${securityMode}`;
				vscode.window.showInformationMessage(message);
			})
		);

		// Switch provider command
		this.disposables.push(
			vscode.commands.registerCommand('voltaire.switchProvider', async () => {
				const providerManager = getProviderManager();
				const available = providerManager.getAvailableProviders();

				if (available.length === 0) {
					vscode.window.showErrorMessage('No providers configured. Please check your settings.');
					return;
				}

				const selected = await vscode.window.showQuickPick(available, {
					placeHolder: 'Select AI Provider',
				});

				if (selected) {
					await providerManager.switchProvider(selected);
					vscode.window.showInformationMessage(`Switched to ${selected} provider`);
				}
			})
		);

		// Reload configuration command
		this.disposables.push(
			vscode.commands.registerCommand('voltaire.reload', () => {
				this.reload();
				vscode.window.showInformationMessage('VoltAIre configuration reloaded');
			})
		);
	}

	private reload(): void {
		// Reload provider manager
		const providerManager = getProviderManager();
		providerManager.reload();

		// Reload network guard
		const networkGuard = getNetworkGuard();
		networkGuard.reload();

		console.log('[VoltAIre] Configuration reloaded');
	}

	dispose(): void {
		this.disposables.forEach(d => d.dispose());
		resetProviderManager();
		resetNetworkGuard();
		VoltaireInitializer.instance = undefined;
	}
}

/**
 * Initialize VoltAIre on extension activation
 */
export function initializeVoltaire(context: vscode.ExtensionContext): VoltaireInitializer {
	return VoltaireInitializer.init(context);
}
