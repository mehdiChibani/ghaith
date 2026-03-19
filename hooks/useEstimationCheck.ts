import { useMemo } from 'react';

const MAX_CONSECUTIVE_ESTIMATIONS = 3;

/**
 * Checks if estimation is blocked for a given compteur/equipment.
 * Rule: If the last 3 consecutive relevés for a compteur were estimated,
 * the user must provide a real value (estimation is blocked).
 * 
 * @param releves - All relevés (across periods)
 * @param equipmentIdField - The field name that identifies the compteur/equipment
 * @param selectedEquipmentId - The currently selected compteur/equipment ID
 * @param isEstimated - Function to determine if a relevé was estimated
 * @param getPeriodeId - Function to get the periodeId for sorting
 */
export function useEstimationBlocked<T>(
  releves: T[],
  equipmentIdField: keyof T,
  selectedEquipmentId: string | number | undefined,
  isEstimated: (releve: T) => boolean = (r) => !!(r as any).estimation,
  getPeriodeId: (releve: T) => number = (r) => (r as any).periodeId,
): { blocked: boolean; consecutiveCount: number } {
  return useMemo(() => {
    if (!selectedEquipmentId) return { blocked: false, consecutiveCount: 0 };

    const equipmentReleves = releves
      .filter(r => String(r[equipmentIdField]) === String(selectedEquipmentId))
      .sort((a, b) => getPeriodeId(b) - getPeriodeId(a));

    let consecutiveCount = 0;
    for (const releve of equipmentReleves) {
      if (isEstimated(releve)) {
        consecutiveCount++;
      } else {
        break;
      }
    }

    return {
      blocked: consecutiveCount >= MAX_CONSECUTIVE_ESTIMATIONS,
      consecutiveCount,
    };
  }, [releves, equipmentIdField, selectedEquipmentId, isEstimated, getPeriodeId]);
}
