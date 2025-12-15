/*---------------------------------------------------------------------------------------------
 *  Copyright (c) VoltAIre Contributors. All rights reserved.
 *  Licensed under the MIT License.
 *--------------------------------------------------------------------------------------------*/

import { ITelemetryService, TelemetryEventMeasurements, TelemetryEventProperties } from '../../platform/telemetry/common/telemetry';

/**
 * Null Telemetry Service for VoltAIre
 * Replaces all telemetry with no-op implementations
 * Ensures ZERO data is sent to external services
 */
export class VoltaireNullTelemetryService implements ITelemetryService {
	readonly _serviceBrand: undefined;

	readonly telemetryDestination = { github: false, microsoft: false };

	/**
	 * No-op: Log event
	 */
	publicLog(eventName: string, data?: TelemetryEventProperties | undefined): void {
		// VoltAIre: Telemetry disabled
	}

	/**
	 * No-op: Log event with measurements
	 */
	publicLog2<E extends string>(
		eventName: E,
		data?: TelemetryEventProperties,
		measurements?: TelemetryEventMeasurements
	): void {
		// VoltAIre: Telemetry disabled
	}

	/**
	 * No-op: Log error
	 */
	publicLogError(errorEventName: string, data?: TelemetryEventProperties): void {
		// VoltAIre: Telemetry disabled
	}

	/**
	 * No-op: Log error with measurements
	 */
	publicLogError2<E extends string>(
		eventName: E,
		data?: TelemetryEventProperties
	): void {
		// VoltAIre: Telemetry disabled
	}

	/**
	 * No-op: Set telemetry level
	 */
	setTelemetryLevel(level: any): void {
		// VoltAIre: Telemetry disabled
	}

	/**
	 * No-op: Set experiments
	 */
	setExperiments(experiments: any): void {
		// VoltAIre: Telemetry disabled
	}

	/**
	 * No-op: Flush telemetry
	 */
	flush(): Promise<void> {
		return Promise.resolve();
	}

	/**
	 * No-op: Get telemetry info
	 */
	getTelemetryInfo(): Promise<any> {
		return Promise.resolve({
			sessionId: 'voltaire-no-telemetry',
			machineId: 'voltaire-no-telemetry',
			firstSessionDate: new Date().toISOString(),
			instanceId: 'voltaire-no-telemetry',
		});
	}
}

/**
 * Create a null telemetry service instance
 */
export function createNullTelemetryService(): ITelemetryService {
	return new VoltaireNullTelemetryService();
}
