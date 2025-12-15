/*---------------------------------------------------------------------------------------------
 *  Copyright (c) VoltAIre Contributors. All rights reserved.
 *  Licensed under the MIT License.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';

export type SecurityMode = 'standard' | 'government';

/**
 * NetworkGuard - Ensures no unauthorized network requests
 * Critical for government/confidential deployments
 */
export class NetworkGuard {
	private allowedHosts: Set<string> = new Set();
	private securityMode: SecurityMode = 'standard';
	private isEnabled: boolean = false;

	/**
	 * Blocked domains - never allowed
	 */
	private readonly BLOCKED_DOMAINS = [
		'github.com',
		'api.github.com',
		'githubusercontent.com',
		'copilot-proxy.githubusercontent.com',
		'microsoft.com',
		'visualstudio.com',
		'vscode-cdn.net',
		'vscode.dev',
		'azure.com',
		'azurewebsites.net',
	];

	constructor() {
		this.loadConfiguration();
	}

	/**
	 * Load configuration from settings
	 */
	private loadConfiguration(): void {
		const config = vscode.workspace.getConfiguration('voltaire');

		this.securityMode = config.get<SecurityMode>('securityMode', 'standard');
		this.isEnabled = config.get<boolean>('networkGuard.enabled', false);

		// In government mode, network guard is always enabled
		if (this.securityMode === 'government') {
			this.isEnabled = true;
		}

		// Build allowed hosts list
		this.allowedHosts.clear();

		// Add vLLM endpoint
		const vllmEndpoint = config.get<string>('vllm.endpoint');
		if (vllmEndpoint) {
			try {
				const url = new URL(vllmEndpoint);
				this.allowedHosts.add(url.hostname);
			} catch (error) {
				console.error('Invalid vLLM endpoint URL:', error);
			}
		}

		// In standard mode, allow Claude if configured
		if (this.securityMode === 'standard') {
			const provider = config.get<string>('provider');
			if (provider === 'claude') {
				this.allowedHosts.add('api.anthropic.com');
			}
		}

		// Add GitHub API if enabled (standard mode only)
		if (this.securityMode === 'standard' && config.get<boolean>('github.enabled', false)) {
			this.allowedHosts.add('api.github.com');
			console.log('[NetworkGuard] GitHub integration enabled');
		}

		// Add GitLab endpoint if enabled
		if (config.get<boolean>('gitlab.enabled', false)) {
			const gitlabEndpoint = config.get<string>('gitlab.endpoint', 'https://gitlab.com');
			try {
				const url = new URL(gitlabEndpoint);
				this.allowedHosts.add(url.hostname);
				console.log('[NetworkGuard] GitLab integration enabled:', url.hostname);
			} catch (error) {
				console.error('Invalid GitLab endpoint URL:', error);
			}
		}

		// Add custom allowed hosts
		const customHosts = config.get<string[]>('networkGuard.allowedHosts', []);
		customHosts.forEach(host => this.allowedHosts.add(host));

		console.log('[NetworkGuard] Configuration loaded:', {
			mode: this.securityMode,
			enabled: this.isEnabled,
			allowedHosts: Array.from(this.allowedHosts),
		});
	}

	/**
	 * Reload configuration
	 */
	reload(): void {
		this.loadConfiguration();
	}

	/**
	 * Validate a network request
	 * @throws Error if request is not allowed
	 */
	validateRequest(url: string): void {
		if (!this.isEnabled) {
			return; // Guard disabled
		}

		let hostname: string;
		try {
			const parsedUrl = new URL(url);
			hostname = parsedUrl.hostname.toLowerCase();
		} catch (error) {
			throw new Error(`Invalid URL: ${url}`);
		}

		// Check blocked domains first
		for (const blocked of this.BLOCKED_DOMAINS) {
			if (hostname === blocked || hostname.endsWith(`.${blocked}`)) {
				throw new Error(
					`🚫 NetworkGuard: Blocked unauthorized request to ${hostname}\n` +
					`This domain is permanently blocked for security reasons.\n` +
					`Security Mode: ${this.securityMode}`
				);
			}
		}

		// In government mode, explicitly allow only whitelisted hosts
		if (this.securityMode === 'government') {
			if (!this.allowedHosts.has(hostname)) {
				throw new Error(
					`🚫 NetworkGuard (Government Mode): Blocked request to ${hostname}\n` +
					`Only whitelisted internal endpoints are allowed.\n` +
					`Allowed hosts: ${Array.from(this.allowedHosts).join(', ')}`
				);
			}
		}

		// In standard mode, warn but allow if not explicitly blocked
		if (this.securityMode === 'standard' && !this.allowedHosts.has(hostname)) {
			console.warn(
				`⚠️ NetworkGuard: Request to non-whitelisted host: ${hostname}`
			);
		}
	}

	/**
	 * Check if a URL is allowed
	 */
	isAllowed(url: string): boolean {
		try {
			this.validateRequest(url);
			return true;
		} catch {
			return false;
		}
	}

	/**
	 * Get current security mode
	 */
	getSecurityMode(): SecurityMode {
		return this.securityMode;
	}

	/**
	 * Get allowed hosts
	 */
	getAllowedHosts(): string[] {
		return Array.from(this.allowedHosts);
	}

	/**
	 * Enable/disable network guard
	 */
	setEnabled(enabled: boolean): void {
		// In government mode, guard cannot be disabled
		if (this.securityMode === 'government' && !enabled) {
			throw new Error('NetworkGuard cannot be disabled in government mode');
		}
		this.isEnabled = enabled;
	}
}

// Singleton instance
let _guardInstance: NetworkGuard | undefined;

export function getNetworkGuard(): NetworkGuard {
	if (!_guardInstance) {
		_guardInstance = new NetworkGuard();
	}
	return _guardInstance;
}

export function resetNetworkGuard(): void {
	_guardInstance = undefined;
}

/**
 * Intercept fetch globally (optional, use with caution)
 */
export function installGlobalFetchGuard(): void {
	const guard = getNetworkGuard();
	const originalFetch = globalThis.fetch;

	(globalThis as any).fetch = async function (input: RequestInfo | URL, init?: RequestInit) {
		const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;

		try {
			guard.validateRequest(url);
		} catch (error: any) {
			console.error('[NetworkGuard] Blocked request:', error.message);
			throw error;
		}

		return originalFetch(input, init);
	};

	console.log('[NetworkGuard] Global fetch interceptor installed');
}
